import { useCallback, useEffect, useState } from 'react'
import EventDetails from './components/EventDetails.jsx'
import Modal from './components/Modal.jsx'
import Navbar from './components/Navbar.jsx'
import Toast from './components/Toast.jsx'
import {
  CURRENT_USER_ID,
  campusEvents,
  getDefaultSettings,
  notificationOptions,
  privacyOptions,
  users,
} from './data/mockData.js'
import useActivities from './hooks/useActivities.js'
import useConversations from './hooks/useConversations.js'
import { getSpots, groupMyActivities } from './utils/helpers.js'
import ActivityDetails from './views/ActivityDetails.jsx'
import CreateActivity from './views/CreateActivity.jsx'
import EditActivity from './views/EditActivity.jsx'
import EditProfile from './views/EditProfile.jsx'
import Explore from './views/Explore.jsx'
import Home from './views/Home.jsx'
import Messages from './views/Messages.jsx'
import MyActivities from './views/MyActivities.jsx'
import NotificationSettings from './views/NotificationSettings.jsx'
import PrivacySettings from './views/PrivacySettings.jsx'
import Profile from './views/Profile.jsx'

const usersById = Object.fromEntries(users.map((user) => [user.id, user]))
const otherStudents = users.filter((user) => user.id !== CURRENT_USER_ID)

// App owns the shared state (activities, messages, profile, settings) and
// decides which view to show. Each view lives in its own file in /views.
function App() {
  // ---------- Navigation ----------
  // `view` is the screen being shown. `history` remembers where "Back" should go.
  // The first entry in history is always the main tab the user started from.
  const [view, setView] = useState('home')
  const [history, setHistory] = useState([])
  const activeTab = history.length > 0 ? history[0] : view

  function switchTab(tab) {
    setHistory([])
    setView(tab)
  }

  function goTo(nextView) {
    setHistory([...history, view])
    setView(nextView)
  }

  function goBack() {
    setView(history[history.length - 1] || 'home')
    setHistory(history.slice(0, -1))
  }

  // Start each new screen at the top of the page.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view])

  // ---------- Shared state ----------
  const [profile, setProfile] = useState(usersById[CURRENT_USER_ID])
  const [privacy, setPrivacy] = useState(() => getDefaultSettings(privacyOptions))
  const [notifications, setNotifications] = useState(() => getDefaultSettings(notificationOptions))
  const [exploreTab, setExploreTab] = useState('activities')
  const [myActivitiesTab, setMyActivitiesTab] = useState('hosting')
  const [selectedActivityId, setSelectedActivityId] = useState(null)
  const [selectedConversationId, setSelectedConversationId] = useState(null)
  const [selectedEventId, setSelectedEventId] = useState(null)
  const [interestedEventIds, setInterestedEventIds] = useState([])
  const [notice, setNotice] = useState(null)

  const { activities, joinActivity, leaveActivity, createActivity, editActivity, cancelActivity } =
    useActivities(CURRENT_USER_ID)
  const { conversations, sendMessage, openDirectConversation } = useConversations(CURRENT_USER_ID)

  // The current user's info comes from `profile` so edits show up everywhere.
  function getUser(id) {
    return id === CURRENT_USER_ID ? profile : usersById[id]
  }

  function showNotice(text) {
    setNotice({ id: Date.now(), text })
  }
  const hideNotice = useCallback(() => setNotice(null), [])
  const closeEvent = useCallback(() => setSelectedEventId(null), [])

  // ---------- Activity actions ----------
  function openActivity(activityId) {
    setSelectedActivityId(activityId)
    goTo('activityDetails')
  }

  function handleJoin(activity) {
    if (getSpots(activity).left === 0) return
    joinActivity(activity.id)
    showNotice(`You joined ${activity.title}`)
  }

  function handleLeave(activity) {
    leaveActivity(activity.id)
    showNotice(`You left ${activity.title}`)
  }

  function handleCreate(formValues) {
    const newActivity = createActivity(formValues)
    showNotice(`${newActivity.title} was posted`)
    return newActivity
  }

  function startEditing(activityId) {
    setSelectedActivityId(activityId)
    goTo('editActivity')
  }

  function handleSaveEdit(activityId, formValues) {
    editActivity(activityId, formValues)
    showNotice('Activity updated')
    goBack()
  }

  function handleCancelActivity(activity) {
    const confirmed = window.confirm(
      `Cancel "${activity.title}"? Everyone who joined will see it as canceled.`,
    )
    if (!confirmed) return
    cancelActivity(activity.id)
    showNotice(`${activity.title} was canceled`)
  }

  // ---------- Messaging ----------
  function messageStudent(student) {
    const conversationId = openDirectConversation(student)
    setSelectedConversationId(conversationId)
    switchTab('messages')
  }

  // ---------- Profile and settings ----------
  function handleSaveProfile(changes) {
    setProfile({ ...profile, ...changes })
    showNotice('Profile updated')
    goBack()
  }

  function togglePrivacy(key) {
    setPrivacy({ ...privacy, [key]: !privacy[key] })
  }

  function toggleNotification(key) {
    setNotifications({ ...notifications, [key]: !notifications[key] })
  }

  function toggleInterested(eventId) {
    setInterestedEventIds((current) =>
      current.includes(eventId) ? current.filter((id) => id !== eventId) : [...current, eventId],
    )
  }

  // ---------- Pick the view to render ----------
  const selectedActivity = activities.find((activity) => activity.id === selectedActivityId)
  const selectedEvent = campusEvents.find((event) => event.id === selectedEventId)
  const myGroups = groupMyActivities(activities, CURRENT_USER_ID)

  // Props shared by the views that show activity and event cards.
  const feedProps = {
    activities,
    events: campusEvents,
    currentUser: profile,
    getUser,
    interestedEventIds,
    onOpenActivity: openActivity,
    onOpenEvent: setSelectedEventId,
  }

  function renderView() {
    switch (view) {
      case 'home':
        return <Home {...feedProps} />
      case 'explore':
        return <Explore {...feedProps} activeTab={exploreTab} onTabChange={setExploreTab} />
      case 'create':
        return <CreateActivity onCreate={handleCreate} onOpenActivity={openActivity} />
      case 'activityDetails':
        return (
          <ActivityDetails
            activity={selectedActivity}
            currentUserId={CURRENT_USER_ID}
            getUser={getUser}
            onBack={goBack}
            onJoin={handleJoin}
            onLeave={handleLeave}
            onMessageHost={messageStudent}
            onEdit={startEditing}
            onCancel={handleCancelActivity}
          />
        )
      case 'editActivity':
        return <EditActivity activity={selectedActivity} onSave={handleSaveEdit} onBack={goBack} />
      case 'messages':
        return (
          <Messages
            conversations={conversations}
            selectedId={selectedConversationId}
            onSelect={setSelectedConversationId}
            currentUserId={CURRENT_USER_ID}
            getUser={getUser}
            students={otherStudents}
            onSend={sendMessage}
            onStartConversation={messageStudent}
          />
        )
      case 'profile':
        return (
          <Profile
            profile={profile}
            privacy={privacy}
            activityCounts={{
              hosting: myGroups.hosting.length,
              joined: myGroups.joined.length,
              past: myGroups.past.length,
            }}
            onNavigate={goTo}
          />
        )
      case 'myActivities':
        return (
          <MyActivities
            activeTab={myActivitiesTab}
            onTabChange={setMyActivitiesTab}
            activities={activities}
            currentUserId={CURRENT_USER_ID}
            getUser={getUser}
            onOpenActivity={openActivity}
            onEditActivity={startEditing}
            onCancelActivity={handleCancelActivity}
            onLeaveActivity={handleLeave}
            onBack={goBack}
          />
        )
      case 'editProfile':
        return <EditProfile profile={profile} onSave={handleSaveProfile} onBack={goBack} />
      case 'privacy':
        return <PrivacySettings values={privacy} onToggle={togglePrivacy} onBack={goBack} />
      case 'notifications':
        return (
          <NotificationSettings values={notifications} onToggle={toggleNotification} onBack={goBack} />
        )
      default:
        return <Home {...feedProps} />
    }
  }

  return (
    <div className="app">
      <Navbar activeTab={activeTab} onNavigate={switchTab} />
      <main className="main">{renderView()}</main>

      {selectedEvent && (
        <Modal title={selectedEvent.title} onClose={closeEvent}>
          <EventDetails
            event={selectedEvent}
            isInterested={interestedEventIds.includes(selectedEvent.id)}
            onToggleInterested={toggleInterested}
          />
        </Modal>
      )}

      {notice && <Toast key={notice.id} message={notice.text} onClose={hideNotice} />}
    </div>
  )
}

export default App
