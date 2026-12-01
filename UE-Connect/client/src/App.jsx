import { useCallback, useEffect, useState } from 'react'
import AppHeader from './components/AppHeader.jsx'
import BottomNav from './components/BottomNav.jsx'
import ConfirmSheet from './components/ConfirmSheet.jsx'
import DataModeBanner from './components/DataModeBanner.jsx'
import EventDetails from './components/EventDetails.jsx'
import Modal from './components/Modal.jsx'
import Toast from './components/Toast.jsx'
import { ConnectionsContext } from './context/ConnectionsContext.js'
import {
  CURRENT_USER_ID,
  campusEvents,
  getDefaultSettings,
  notificationOptions,
  privacyOptions,
  users,
} from './data/mockData.js'
import useActivities from './hooks/useActivities.js'
import useConnections from './hooks/useConnections.js'
import useConversations from './hooks/useConversations.js'
import { formatWhen, groupMyActivities, isPast, shortName } from './utils/helpers.js'
import ActivityDetails from './views/ActivityDetails.jsx'
import ActivityPosted from './views/ActivityPosted.jsx'
import ChatPage from './views/ChatPage.jsx'
import CreateActivity from './views/CreateActivity.jsx'
import EditActivity from './views/EditActivity.jsx'
import EditProfile from './views/EditProfile.jsx'
import Explore from './views/Explore.jsx'
import ManageActivity from './views/ManageActivity.jsx'
import Messages from './views/Messages.jsx'
import MyActivities from './views/MyActivities.jsx'
import NotificationSettings from './views/NotificationSettings.jsx'
import Notifications from './views/Notifications.jsx'
import PrivacySettings from './views/PrivacySettings.jsx'
import Profile from './views/Profile.jsx'
import StudentProfile from './views/StudentProfile.jsx'

const usersById = Object.fromEntries(users.map((user) => [user.id, user]))

// App owns the shared state and decides which screen to show.
// Activities are saved through the Express/SQLite API (or mock data in demo mode).
// Connections, messages, notifications, and profile edits are prototype-only (React state).
function App() {
  // ---------- Navigation ----------
  // `rootTab` is the main section (Explore, Create, Profile, or a header icon).
  // `history` remembers the screens to go "Back" to inside that section.
  const [rootTab, setRootTab] = useState('explore')
  const [view, setView] = useState('explore')
  const [history, setHistory] = useState([])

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

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view])

  // ---------- Shared state ----------
  const [profile, setProfile] = useState(usersById[CURRENT_USER_ID])
  const [privacy, setPrivacy] = useState(() => getDefaultSettings(privacyOptions))
  const [notificationSettings, setNotificationSettings] = useState(() => getDefaultSettings(notificationOptions))
  const [myActivitiesTab, setMyActivitiesTab] = useState('hosting')
  const [selectedActivityId, setSelectedActivityId] = useState(null)
  const [selectedConversationId, setSelectedConversationId] = useState(null)
  const [selectedStudentId, setSelectedStudentId] = useState(null)
  const [selectedEventId, setSelectedEventId] = useState(null)
  const [interestedEventIds, setInterestedEventIds] = useState([])
  const [notice, setNotice] = useState(null) // snackbar
  const [confirm, setConfirm] = useState(null) // confirmation sheet

  function showNotice(text, { type = 'success', action } = {}) {
    setNotice({ id: Date.now(), text, type, action })
  }
  const hideNotice = useCallback(() => setNotice(null), [])
  const closeConfirm = useCallback(() => setConfirm(null), [])
  const closeEvent = useCallback(() => setSelectedEventId(null), [])

  const {
    activities,
    people,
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
  } = useActivities(CURRENT_USER_ID)
  const { conversations, sendMessage, openDirectConversation, openGroupConversation } =
    useConversations(CURRENT_USER_ID)
  const connections = useConnections({
    onAccepted: (user) => showNotice(`${shortName(user.name)} accepted. You're connected!`),
  })

  // Student info: profile edits for the current user, then API data, then mock data
  // (the mock data adds interests, which are not in the database yet).
  function getUser(id) {
    if (id === CURRENT_USER_ID) return profile
    const fallback = { id, name: 'UE Student', classYear: '', major: '', bio: '', interests: [] }
    return { ...fallback, ...usersById[id], ...people[id] }
  }
  const otherStudents = users.filter((user) => user.id !== CURRENT_USER_ID).map((user) => getUser(user.id))

  // ---------- Activities ----------
  function openActivity(activityId) {
    const activity = activities.find((item) => item.id === activityId)
    setSelectedActivityId(activityId)
    goTo(activity?.hostId === CURRENT_USER_ID ? 'manageActivity' : 'activityDetails')
    refreshActivity(activityId) // get the latest copy from the server
  }

  async function handleJoin(activity) {
    const result = await joinActivity(activity.id)
    if (!result.ok) return showNotice(result.error, { type: 'error' })
    showNotice(`You joined ${activity.title}`)
    connections.addNotification({
      type: 'activity',
      activityId: activity.id,
      text: `You're going to ${activity.title} · ${formatWhen(activity)}.`,
    })
  }

  async function handleLeave(activity) {
    const result = await leaveActivity(activity.id)
    if (!result.ok) return showNotice(result.error, { type: 'error' })
    if (view === 'activityDetails') goBack()
    showNotice(`You left ${activity.title}`, { action: { label: 'Undo', onClick: () => handleJoin(activity) } })
  }

  // Returns the result so the form can show server errors.
  async function handleCreate(formValues) {
    const result = await createActivity(formValues)
    if (!result.ok) {
      showNotice(result.error, { type: 'error' })
      return result
    }
    setSelectedActivityId(result.activity.id)
    setHistory([])
    setView('activityPosted')
    connections.addNotification({
      type: 'activity',
      activityId: result.activity.id,
      text: `Your activity ${result.activity.title} is live on Explore.`,
    })
    return result
  }

  function startEditing(activityId) {
    setSelectedActivityId(activityId)
    goTo('editActivity')
  }

  async function handleSaveEdit(activityId, formValues) {
    const result = await editActivity(activityId, formValues)
    if (!result.ok) {
      showNotice(result.error, { type: 'error' })
      return result
    }
    showNotice('Activity updated')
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
        if (!result.ok) return showNotice(result.error, { type: 'error' })
        showNotice(`${activity.title} was canceled`)
        connections.addNotification({
          type: 'activity',
          activityId: activity.id,
          text: `You canceled ${activity.title}. Everyone who joined was notified.`,
        })
      },
    })
  }

  // ---------- Messages ----------
  function openChat(activity) {
    setSelectedConversationId(openGroupConversation(activity))
    goTo('chat')
  }

  function messageStudent(student) {
    setSelectedConversationId(openDirectConversation(student))
    goTo('chat')
  }

  function openConversation(conversationId) {
    setSelectedConversationId(conversationId)
    goTo('chat')
  }

  // Show group chats only for activities you are hosting or going to.
  const isMine = (activity) =>
    activity && (activity.hostId === CURRENT_USER_ID || activity.participantIds.includes(CURRENT_USER_ID))
  const visibleConversations = conversations.filter(
    (conversation) =>
      conversation.type === 'direct' || isMine(activities.find((a) => a.id === conversation.activityId)),
  )

  // ---------- Connections (simulated) ----------
  function openProfile(userId) {
    if (userId === CURRENT_USER_ID) return switchTab('profile')
    setSelectedStudentId(userId)
    goTo('studentProfile')
  }

  const connectionActions = {
    currentUserId: CURRENT_USER_ID,
    statusOf: connections.statusOf,
    onOpenProfile: openProfile,
    onConnect: (user) => {
      connections.sendRequest(user)
      showNotice(`Connect request sent to ${shortName(user.name)}`, {
        action: { label: 'Undo', onClick: () => connections.cancelRequest(user) },
      })
    },
    onCancelRequest: (user) => {
      const first = user.name.split(' ')[0]
      setConfirm({
        title: `Cancel your request to ${shortName(user.name)}?`,
        message: `${first} won't be able to accept it. You can send a new one later.`,
        confirmLabel: 'Cancel request',
        cancelLabel: 'Keep request',
        onConfirm: () => {
          setConfirm(null)
          connections.cancelRequest(user)
          showNotice('Request canceled')
        },
      })
    },
    onAccept: (user) => {
      connections.acceptRequest(user)
      showNotice(`You're now connected with ${shortName(user.name)}`)
    },
    onDecline: (user) => {
      connections.declineRequest(user)
      showNotice('Request declined')
    },
    onRemove: (user) => {
      const first = user.name.split(' ')[0]
      setConfirm({
        title: `Remove ${shortName(user.name)} from your connections?`,
        message: `You'll still be in the same activities. ${first} won't be notified.`,
        confirmLabel: 'Remove connection',
        cancelLabel: 'Keep connection',
        onConfirm: () => {
          setConfirm(null)
          connections.removeConnection(user)
          showNotice(`Removed ${shortName(user.name)} from your connections`)
        },
      })
    },
  }

  const idsWithStatus = (status) =>
    Object.entries(connections.connections)
      .filter(([, value]) => value === status)
      .map(([id]) => getUser(Number(id)))

  function openNotifications() {
    switchTab('notifications')
    connections.markAllRead()
  }

  // ---------- Profile and settings ----------
  function handleSaveProfile(changes) {
    setProfile({ ...profile, ...changes })
    showNotice('Profile updated')
    goBack()
  }

  function profileNavigate(nextView, tab) {
    if (tab) setMyActivitiesTab(tab)
    goTo(nextView)
  }

  function toggleInterested(eventId) {
    setInterestedEventIds((current) =>
      current.includes(eventId) ? current.filter((id) => id !== eventId) : [...current, eventId],
    )
  }

  // ---------- Pick the screen ----------
  const selectedActivity = activities.find((activity) => activity.id === selectedActivityId)
  const selectedEvent = campusEvents.find((event) => event.id === selectedEventId)
  const myGroups = groupMyActivities(activities, CURRENT_USER_ID)
  const loadProps = { loadStatus: activitiesStatus, loadError: activitiesError, onRetry: reloadActivities }

  function renderView() {
    switch (view) {
      case 'create':
        return <CreateActivity onCreate={handleCreate} onBack={() => switchTab('explore')} />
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
            currentUserId={CURRENT_USER_ID}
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
            currentUserId={CURRENT_USER_ID}
            students={otherStudents}
            onBack={() => switchTab('explore')}
            onOpenConversation={openConversation}
            onStartConversation={messageStudent}
          />
        )
      case 'chat':
        return (
          <ChatPage
            conversation={conversations.find((c) => c.id === selectedConversationId)}
            currentUserId={CURRENT_USER_ID}
            getUser={getUser}
            onSend={sendMessage}
            onBack={goBack}
          />
        )
      case 'notifications':
        return (
          <Notifications
            notifications={connections.notifications}
            getUser={getUser}
            onBack={() => switchTab('explore')}
            onClearAll={connections.clearNotifications}
            onAccept={connectionActions.onAccept}
            onDecline={connectionActions.onDecline}
            onOpenProfile={openProfile}
            onOpenActivity={openActivity}
          />
        )
      case 'studentProfile':
        return (
          <StudentProfile
            person={selectedStudentId ? getUser(selectedStudentId) : null}
            activities={activities}
            currentUserId={CURRENT_USER_ID}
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
            privacy={privacy}
            connectedPeople={idsWithStatus('connected')}
            incomingPeople={idsWithStatus('incoming')}
            activityCounts={{
              hosting: myGroups.hosting.length,
              joined: myGroups.joined.length,
              past: myGroups.past.length,
            }}
            onNavigate={profileNavigate}
            onDecline={connectionActions.onDecline}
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
            currentUserId={CURRENT_USER_ID}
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
        return (
          <PrivacySettings
            values={privacy}
            onToggle={(key) => setPrivacy({ ...privacy, [key]: !privacy[key] })}
            onBack={goBack}
          />
        )
      case 'notificationSettings':
        return (
          <NotificationSettings
            values={notificationSettings}
            onToggle={(key) => setNotificationSettings({ ...notificationSettings, [key]: !notificationSettings[key] })}
            onBack={goBack}
          />
        )
      case 'explore':
      default:
        return (
          <Explore
            {...loadProps}
            activities={activities}
            events={campusEvents.filter((event) => !isPast(event))}
            students={otherStudents}
            currentUser={profile}
            getUser={getUser}
            interestedEventIds={interestedEventIds}
            pendingId={pendingId}
            onOpenActivity={openActivity}
            onOpenEvent={setSelectedEventId}
            onJoin={handleJoin}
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
          unreadCount={connections.unreadCount}
          onOpenNotifications={openNotifications}
          onOpenMessages={() => switchTab('messages')}
        />
        <main className="main">
          {view === 'explore' && <DataModeBanner />}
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
          <Toast
            key={notice.id}
            message={notice.text}
            type={notice.type}
            action={notice.action}
            onClose={hideNotice}
          />
        )}
      </div>
    </ConnectionsContext.Provider>
  )
}

export default App
