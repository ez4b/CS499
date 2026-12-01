import { useState } from 'react'
import ActivityCard from '../components/ActivityCard.jsx'
import Avatar from '../components/Avatar.jsx'
import EmptyState from '../components/EmptyState.jsx'
import LoadStatus from '../components/LoadStatus.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Tabs from '../components/Tabs.jsx'
import { groupMyActivities, shortName } from '../utils/helpers.js'

// My Activities: activities the user is hosting, has joined, or that are already over.
function MyActivities({
  activeTab,
  onTabChange,
  activities,
  loadStatus,
  loadError,
  onRetry,
  pendingId,
  currentUserId,
  getUser,
  onOpenActivity,
  onEditActivity,
  onCancelActivity,
  onLeaveActivity,
  onBack,
}) {
  // Which hosted activity has its participant list expanded.
  const [openParticipantsId, setOpenParticipantsId] = useState(null)

  const { hosting, joined, past } = groupMyActivities(activities, currentUserId)

  const tabs = [
    { id: 'hosting', label: 'Hosting', count: hosting.length },
    { id: 'joined', label: 'Joined', count: joined.length },
    { id: 'past', label: 'Past', count: past.length },
  ]

  function renderCard(activity, actions) {
    return (
      <ActivityCard
        key={activity.id}
        activity={activity}
        host={getUser(activity.hostId)}
        currentUserId={currentUserId}
        onOpen={onOpenActivity}
      >
        {actions}
      </ActivityCard>
    )
  }

  function hostActions(activity) {
    const showingParticipants = openParticipantsId === activity.id
    const busy = pendingId === activity.id
    return (
      <>
        <div className="button-row">
          <button
            type="button"
            className="button button-small button-outline"
            onClick={() => setOpenParticipantsId(showingParticipants ? null : activity.id)}
          >
            {showingParticipants ? 'Hide Participants' : `View Participants (${activity.participantIds.length})`}
          </button>
          <button type="button" className="button button-small" onClick={() => onEditActivity(activity.id)} disabled={busy}>
            Edit
          </button>
          <button
            type="button"
            className="button button-small button-danger"
            onClick={() => onCancelActivity(activity)}
            disabled={busy}
          >
            {busy ? 'Canceling...' : 'Cancel'}
          </button>
        </div>
        {showingParticipants && (
          <ul className="participant-list">
            {activity.participantIds.length === 0 && <li className="muted">No one has joined yet.</li>}
            {activity.participantIds.map((id) => {
              const person = getUser(id)
              return (
                <li key={id}>
                  <Avatar name={person.name} size="sm" />
                  <span>{shortName(person.name)}</span>
                  <span className="muted small">{person.classYear}</span>
                </li>
              )
            })}
          </ul>
        )}
      </>
    )
  }

  function joinedActions(activity) {
    return (
      <button
        type="button"
        className="button button-small button-outline"
        onClick={() => onLeaveActivity(activity)}
        disabled={pendingId === activity.id}
      >
        {pendingId === activity.id ? 'Leaving...' : 'Leave Activity'}
      </button>
    )
  }

  const lists = {
    hosting: {
      items: hosting,
      empty: "You aren't hosting anything right now. Use Create to post an activity.",
      actions: hostActions,
    },
    joined: { items: joined, empty: "You haven't joined any upcoming activities yet.", actions: joinedActions },
    past: { items: past, empty: 'Past and canceled activities will show up here.', actions: () => null },
  }
  const current = lists[activeTab]

  return (
    <div className="view">
      <PageHeader title="My Activities" subtitle="Hosting • Joined • Past" onBack={onBack} />
      <Tabs tabs={tabs} activeTab={activeTab} onChange={onTabChange} />

      <LoadStatus status={loadStatus} error={loadError} onRetry={onRetry}>
        {current.items.length === 0 ? (
          <EmptyState title="Nothing here yet" message={current.empty} />
        ) : (
          <div className="card-grid">
            {current.items.map((activity) => renderCard(activity, current.actions(activity)))}
          </div>
        )}
      </LoadStatus>
    </div>
  )
}

export default MyActivities
