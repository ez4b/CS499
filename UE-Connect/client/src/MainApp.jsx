import { useCallback, useEffect, useState } from 'react'
import { isApiEnabled } from './api/client.js'
import AppHeader from './components/AppHeader.jsx'
import BottomNav from './components/BottomNav.jsx'
import ConfirmSheet from './components/ConfirmSheet.jsx'
import DataModeBanner from './components/DataModeBanner.jsx'
import EventDetails from './components/EventDetails.jsx'
import Modal from './components/Modal.jsx'
import Toast from './components/Toast.jsx'
import { ConnectionsContext } from './context/ConnectionsContext.js'
import { campusEvents, notificationOptions, privacyOptions, users as mockUsers } from './data/mockData.js'
import useAccount from './hooks/useAccount.js'
import useActivities from './hooks/useActivities.js'
import useConnections from './hooks/useConnections.js'
import useConversations from './hooks/useConversations.js'
import useNotifications from './hooks/useNotifications.js'
import usePeople from './hooks/usePeople.js'
import { formatWhen, groupMyActivities, isPast, shortName } from './utils/helpers.js'
import ActivityDetails from './views/ActivityDetails.jsx'
import ActivityPosted from './views/ActivityPosted.jsx'
import ChatPage from './views/ChatPage.jsx'
import CreateActivity from './views/CreateActivity.jsx'
import EditActivity from './views/EditActivity.jsx'
import EditProfile from './views/EditProfile.jsx'
import Explore from './views/Explore.jsx'
import Home from './views/Home.jsx'
import ManageActivity from './views/ManageActivity.jsx'
import Messages from './views/Messages.jsx'
import MyActivities from './views/MyActivities.jsx'
import NotificationSettings from './views/NotificationSettings.jsx'
import Notifications from './views/Notifications.jsx'
import PrivacySettings from './views/PrivacySettings.jsx'
import Profile from './views/Profile.jsx'
import StudentProfile from './views/StudentProfile.jsx'

const mockUsersById = Object.fromEntries(mockUsers.map((user) => [user.id, user]))
const ROOT_TABS = ['home', 'explore', 'create', 'messages', 'profile', 'notifications']
const upcomingEvents = () => campusEvents.filter((event) => !isPast(event))

// The signed-in app. App.jsx renders this with key={user id}, so signing in as a
// different student starts with fresh state.
//
// API mode (VITE_API_URL set): activities, participation, accounts, profiles,
// settings, connections, messages, and notifications are stored in SQLite.
// Demo mode (GitHub Pages): the same screens run on mock data in React state.
function MainApp({ session, onSignOut, onSessionChange }) {
  const currentUserId = session.user.id

  // ---------- Navigation ----------
  const [rootTab, setRootTab] = useState('home')
  const [view, setView] = useState('home')
  const [history, setHistory] = useState([])
  const [exploreTab, setExploreTab] = useState('activities')
  const [myActivitiesTab, setMyActivitiesTab] = useState('hosting')

  function switchTab(tab) {
    setRootTab(tab)
    setHistory([])
    setView(tab)
  }

  function goTo(nextView) {
    setHistory([...history, view])
    setView(nextView)
  }

  function goBack() {
    setView(history[history.length - 1] || rootTab)
    setHistory(history.slice(0, -1))
  }

  // Used by Home and Profile links: a main section, or a screen inside the current one.
  function navigate(target, tab) {
    if (target === 'explore' && tab) setExploreTab(tab)
    if (target === 'myActivities' && tab) setMyActivitiesTab(tab)
    if (ROOT_TABS.includes(target)) switchTab(target)
    else goTo(target)
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view])

  // ---------- Feedback ----------
  const [notice, setNotice] = useState(null) // snackbar
  const [confirm, setConfirm] = useState(null) // confirmation sheet
  function showNotice(text, { type = 'success', action } = {}) {
    setNotice({ id: Date.now(), text, type, action })
  }
  const showError = (message) => showNotice(message, { type: 'error' })
  const hideNotice = useCallback(() => setNotice(null), [])
  const closeConfirm = useCallback(() => setConfirm(null), [])

  // ---------- Data ----------
  const { profile, settings, saveProfile, toggleSetting } = useAccount(session, {
    onSessionChange,
    onInvalidSession: () => onSignOut('That account no longer exists. Please sign in again.'),
  })
  const {
    activities,
    people: activityPeople,
    status: activitiesStatus,
    error: activitiesError,
    pendingId,
    reloadActivities,
    refreshActivity,
    joinActivity,
    leaveActivity,
    createActivity,
    editActivity,
    cancelActivity,
  } = useActivities(currentUserId)
  const { directory, byId: directoryById } = usePeople()
  const notifications = useNotifications(currentUserId)
  const conversations = useConversations(currentUserId)
  const connections = useConnections(currentUserId, {
    onDemoAccepted: (user) => {
      showNotice(`${shortName(user.name)} accepted. You're connected!`)
      notifyLocal(
        { type: 'connection_accepted', actorId: user.id, message: `${shortName(user.name)} accepted your request. You're now connected.` },
        'connectRequests',
      )
    },
  })

  // Demo mode only (the server creates notifications in API mode). Respects notification settings.
  function notifyLocal(notification, preference) {
    if (preference && settings[preference] === false) return
    notifications.addLocal(notification)
  }

  // Student info: you (from your profile), then the directory and activity data.
  // Mock profiles fill in extra details only in demo mode.
  function getUser(id) {
    if (id === currentUserId) return profile
    const fallback = { id, name: 'UE Student', classYear: '', major: '', bio: '', interests: [] }
    return { ...fallback, ...(isApiEnabled ? {} : mockUsersById[id]), ...activityPeople[id], ...directoryById[id] }
  }
  const students = directory.filter((person) => person.id !== currentUserId).map((person) => getUser(person.id))

  // ---------- Activities ----------
  const [selectedActivityId, setSelectedActivityId] = useState(null)

  function openActivity(activityId) {
    const activity = activities.find((item) => item.id === activityId)
    setSelectedActivityId(activityId)
    goTo(activity?.hostId === currentUserId ? 'manageActivity' : 'activityDetails')
    refreshActivity(activityId)
  }

  async function handleJoin(activity) {
    const result = await joinActivity(activity.id)
    if (!result.ok) return showError(result.error)
    showNotice(`You joined ${activity.title}`)
    notifyLocal({ type: 'activity_joined', activityId: activity.id, message: `You're going to ${activity.title} · ${formatWhen(activity)}.` })
  }

  async function handleLeave(activity) {
    const result = await leaveActivity(activity.id)
    if (!result.ok) return showError(result.error)
    if (view === 'activityDetails') goBack()
    showNotice(`You left ${activity.title}`, { action: { label: 'Undo', onClick: () => handleJoin(activity) } })
  }

  async function handleCreate(formValues) {
    const result = await createActivity(formValues)
    if (!result.ok) {
      showError(result.error)
      return result
    }
    setSelectedActivityId(result.activity.id)
    setHistory([])
    setView('activityPosted')
    return result
  }

  function startEditing(activityId) {
    setSelectedActivityId(activityId)
    goTo('editActivity')
  }

  async function handleSaveEdit(activityId, formValues) {
    const result = await editActivity(activityId, formValues)
    if (!result.ok) {
      showError(result.error)
      return result
    }
    showNotice(
      result.activity.participantIds.length > 0 ? 'Activity updated. Everyone going was notified.' : 'Activity updated',
    )
    goBack()
    return result
  }

  function askToCancel(activity) {
    setConfirm({
      title: `Cancel ${activity.title}?`,
      message: "Everyone who joined gets a notification. This can't be undone.",
      confirmLabel: 'Cancel activity',
      cancelLabel: 'Keep activity',
      onConfirm: async () => {
        setConfirm(null)
        const result = await cancelActivity(activity.id)
        if (!result.ok) return showError(result.error)
        showNotice(`${activity.title} was canceled`)
      },
    })
  }

  // ---------- Messages ----------
  function openChat(activity) {
    conversations.openGroup(activity)
    goTo('chat')
  }

  function messageStudent(student) {
    conversations.openDirect(student)
    goTo('chat')
  }

  function openConversation(conversationId) {
    if (conversations.openExisting(conversationId)) goTo('chat')
  }

  function leaveChat() {
    conversations.close()
    goBack()
  }

  async function sendMessage(conversationId, text) {
    const result = await conversations.send(conversationId, text)
    if (!result.ok) showError(result.error)
    return result
  }

  // Group chats only for activities you host or joined (the server applies the same rule).
  const isMine = (activity) =>
    activity && (activity.hostId === currentUserId || activity.participantIds.includes(currentUserId))
  const visibleConversations = conversations.conversations.filter(
    (c) => c.type === 'direct' || isMine(activities.find((a) => a.id === c.activityId)),
  )

  // ---------- Connections ----------
  const [selectedStudentId, setSelectedStudentId] = useState(null)

  function openProfile(userId) {
    if (userId === currentUserId) return switchTab('profile')
    setSelectedStudentId(userId)
    goTo('studentProfile')
  }

  async function runConnection(action, user, success) {
    const result = await action(user)
    if (!result.ok) return showError(result.error)
    if (success) showNotice(...success)
  }

  const connectionActions = {
    currentUserId,
    statusOf: connections.statusOf,
    onOpenProfile: openProfile,
    onConnect: (user) =>
      runConnection(connections.sendRequest, user, [
        `Connect request sent to ${shortName(user.name)}`,
        { action: { label: 'Undo', onClick: () => connections.cancelRequest(user) } },
      ]),
    onCancelRequest: (user) =>
      setConfirm({
        title: `Cancel your request to ${shortName(user.name)}?`,
        message: `${user.name.split(' ')[0]} won't be able to accept it. You can send a new one later.`,
        confirmLabel: 'Cancel request',
        cancelLabel: 'Keep request',
        onConfirm: () => {
          setConfirm(null)
          runConnection(connections.cancelRequest, user, ['Request canceled'])
        },
      }),
    onAccept: (user) => runConnection(connections.acceptRequest, user, [`You're now connected with ${shortName(user.name)}`]),
    onDecline: (user) => runConnection(connections.declineRequest, user, ['Request declined']),
    onRemove: (user) =>
      setConfirm({
        title: `Remove ${shortName(user.name)} from your connections?`,
        message: `You'll still be in the same activities. ${user.name.split(' ')[0]} won't be notified.`,
        confirmLabel: 'Remove connection',
        cancelLabel: 'Keep connection',
        onConfirm: () => {
          setConfirm(null)
          runConnection(connections.removeConnection, user, [`Removed ${shortName(user.name)} from your connections`])
        },
      }),
  }

  // ---------- Notifications ----------
  // Tapping a notification marks it read and opens what it's about.
  function openNotification(notification) {
    if (!notification.read) notifications.markRead(notification.id)
    const { type, activityId, actorId } = notification
    if (type === 'message') {
      if (activityId) {
        const activity = activities.find((a) => a.id === activityId)
        if (activity) openChat(activity)
      } else if (actorId) {
        messageStudent(getUser(actorId))
      }
    } else if (activityId && activities.some((a) => a.id === activityId)) {
      openActivity(activityId)
    } else if (actorId) {
      openProfile(actorId)
    }
  }

  // ---------- Profile and settings ----------
  async function handleSaveProfile(changes) {
    const result = await saveProfile(changes)
    if (!result.ok) return result
    showNotice('Profile updated')
    goBack()
    return result
  }

  async function handleToggleSetting(key) {
    const result = await toggleSetting(key)
    if (!result.ok) showError(result.error)
  }

  function askToSignOut() {
    setConfirm({
      title: 'Sign out of UE Connect?',
      message: 'You can sign back in any time with your UE email.',
      confirmLabel: 'Sign out',
      cancelLabel: 'Stay signed in',
      onConfirm: () => {
        setConfirm(null)
        onSignOut()
      },
    })
  }

  // ---------- Campus events (prototype data) ----------
  const [selectedEventId, setSelectedEventId] = useState(null)
  const [interestedEventIds, setInterestedEventIds] = useState([])
  const closeEvent = useCallback(() => setSelectedEventId(null), [])
  function toggleInterested(eventId) {
    setInterestedEventIds((current) =>
      current.includes(eventId) ? current.filter((id) => id !== eventId) : [...current, eventId],
    )
  }

  // ---------- Pick the screen ----------
  const selectedActivity = activities.find((activity) => activity.id === selectedActivityId)
  const selectedEvent = campusEvents.find((event) => event.id === selectedEventId)
  const myGroups = groupMyActivities(activities, currentUserId)
  const loadProps = { loadStatus: activitiesStatus, loadError: activitiesError, onRetry: reloadActivities }
  const feedProps = {
    ...loadProps,
    activities,
    events: upcomingEvents(),
    students,
    getUser,
    connectionStatusOf: connections.statusOf,
    interestedEventIds,
    pendingId,
    onOpenActivity: openActivity,
    onOpenEvent: setSelectedEventId,
    onJoin: handleJoin,
  }

  function renderView() {
    switch (view) {
      case 'explore':
        return <Explore {...feedProps} currentUser={profile} activeTab={exploreTab} onTabChange={setExploreTab} />
      case 'create':
        return <CreateActivity onCreate={handleCreate} onBack={() => switchTab('home')} />
      case 'activityPosted':
        return (
          <ActivityPosted
            activity={selectedActivity}
            onManage={(id) => {
              setSelectedActivityId(id)
              goTo('manageActivity')
            }}
            onBackToExplore={() => switchTab('explore')}
          />
        )
      case 'activityDetails':
        return (
          <ActivityDetails
            activity={selectedActivity}
            isLoading={activitiesStatus === 'loading'}
            isBusy={pendingId === selectedActivityId}
            currentUserId={currentUserId}
            getUser={getUser}
            onBack={goBack}
            onJoin={handleJoin}
            onLeave={handleLeave}
            onOpenChat={openChat}
            onMessageHost={messageStudent}
          />
        )
      case 'manageActivity':
        return (
          <ManageActivity
            activity={selectedActivity}
            currentUser={profile}
            getUser={getUser}
            isBusy={pendingId === selectedActivityId}
            onBack={goBack}
            onEdit={startEditing}
            onCancel={askToCancel}
            onOpenChat={openChat}
          />
        )
      case 'editActivity':
        return <EditActivity activity={selectedActivity} onSave={handleSaveEdit} onBack={goBack} />
      case 'messages':
        return (
          <Messages
            conversations={visibleConversations}
            currentUserId={currentUserId}
            students={students.filter((s) => s.acceptsDirectMessages !== false)}
            onBack={() => switchTab('home')}
            onOpenConversation={openConversation}
            onStartConversation={messageStudent}
          />
        )
      case 'chat':
        return (
          <ChatPage
            conversation={conversations.activeConversation}
            status={conversations.threadStatus}
            error={conversations.threadError}
            currentUserId={currentUserId}
            getUser={getUser}
            onSend={sendMessage}
            onBack={leaveChat}
            onOpenProfile={openProfile}
          />
        )
      case 'notifications':
        return (
          <Notifications
            notifications={notifications.notifications}
            getUser={getUser}
            connectionStatusOf={connections.statusOf}
            onBack={() => switchTab('home')}
            onOpen={openNotification}
            onMarkAllRead={notifications.markAllRead}
            onClearAll={notifications.clearAll}
            onAccept={connectionActions.onAccept}
            onDecline={connectionActions.onDecline}
          />
        )
      case 'studentProfile':
        return (
          <StudentProfile
            person={selectedStudentId ? getUser(selectedStudentId) : null}
            activities={activities}
            currentUserId={currentUserId}
            getUser={getUser}
            onBack={goBack}
            onOpenActivity={openActivity}
            onMessage={messageStudent}
          />
        )
      case 'profile':
        return (
          <Profile
            profile={profile}
            privacy={settings}
            connectedPeople={connections.connectedIds.map(getUser)}
            incomingPeople={connections.incomingIds.map(getUser)}
            pendingPeople={connections.pendingIds.map(getUser)}
            activityCounts={{
              hosting: myGroups.hosting.length,
              joined: myGroups.joined.length,
              past: myGroups.past.length,
            }}
            isDatabaseBacked={isApiEnabled}
            onNavigate={navigate}
            onDecline={connectionActions.onDecline}
            onSignOut={askToSignOut}
          />
        )
      case 'myActivities':
        return (
          <MyActivities
            {...loadProps}
            activeTab={myActivitiesTab}
            onTabChange={setMyActivitiesTab}
            activities={activities}
            pendingId={pendingId}
            currentUserId={currentUserId}
            getUser={getUser}
            onOpenActivity={openActivity}
            onCancelActivity={askToCancel}
            onLeaveActivity={handleLeave}
            onBack={goBack}
          />
        )
      case 'editProfile':
        return <EditProfile profile={profile} onSave={handleSaveProfile} onBack={goBack} />
      case 'privacy':
        return <PrivacySettings options={privacyOptions} values={settings} onToggle={handleToggleSetting} onBack={goBack} />
      case 'notificationSettings':
        return (
          <NotificationSettings options={notificationOptions} values={settings} onToggle={handleToggleSetting} onBack={goBack} />
        )
      case 'home':
      default:
        return (
          <Home
            {...feedProps}
            profile={profile}
            connectedIds={connections.connectedIds}
            unreadCount={notifications.unreadCount}
            onNavigate={navigate}
          />
        )
    }
  }

  return (
    <ConnectionsContext.Provider value={connectionActions}>
      <div className="app">
        <AppHeader
          activeTab={rootTab}
          onNavigate={switchTab}
          unreadCount={notifications.unreadCount}
          onOpenNotifications={() => switchTab('notifications')}
          onOpenMessages={() => switchTab('messages')}
        />
        <main className="main">
          {(view === 'home' || view === 'explore') && <DataModeBanner />}
          {renderView()}
        </main>
        <BottomNav activeTab={rootTab} onNavigate={switchTab} />

        {selectedEvent && (
          <Modal title={selectedEvent.title} onClose={closeEvent}>
            <EventDetails
              event={selectedEvent}
              isInterested={interestedEventIds.includes(selectedEvent.id)}
              onToggleInterested={toggleInterested}
            />
          </Modal>
        )}

        {confirm && <ConfirmSheet {...confirm} onClose={closeConfirm} />}

        {notice && (
          <Toast key={notice.id} message={notice.text} type={notice.type} action={notice.action} onClose={hideNotice} />
        )}
      </div>
    </ConnectionsContext.Provider>
  )
}

export default MainApp
