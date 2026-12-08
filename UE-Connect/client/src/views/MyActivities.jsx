import ActivityCard from '../components/ActivityCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import LoadStatus from '../components/LoadStatus.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Tabs from '../components/Tabs.jsx'
import { groupMyActivities, isEvent } from '../utils/helpers.js'

// My activities: Hosting, Joined, and Past (finished or canceled).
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
  onCancelActivity,
  onLeaveActivity,
  onBack,
}) {
  const { hosting, joined, past } = groupMyActivities(activities, currentUserId)

  const tabs = [
    { id: 'hosting', label: 'Hosting', count: hosting.length },
    { id: 'joined', label: 'Joined', count: joined.length },
    { id: 'past', label: 'Past', count: past.length },
  ]

  function hostActions(activity) {
    const busy = pendingId === activity.id
    return (
      <div className="button-row">
        <button type="button" className="button button-small button-outline" onClick={() => onOpenActivity(activity.id)}>
          Manage
        </button>
        <button
          type="button"
          className="button button-small button-danger"
          onClick={() => onCancelActivity(activity)}
          disabled={busy}
        >
          {busy ? 'Canceling...' : 'Cancel activity'}
        </button>
      </div>
    )
  }

  function joinedActions(activity) {
    const busy = pendingId === activity.id
    return (
      <button
        type="button"
        className="button button-small button-text-danger"
        onClick={() => onLeaveActivity(activity)}
        disabled={busy}
      >
        {busy ? 'Saving...' : isEvent(activity) ? 'Not interested' : 'Leave activity'}
      </button>
    )
  }

  const lists = {
    hosting: { items: hosting, empty: "You aren't hosting anything right now. Tap Create to post an activity.", actions: hostActions },
    joined: { items: joined, empty: "You haven't joined any upcoming activities yet.", actions: joinedActions },
    past: { items: past, empty: 'Finished and canceled activities will show up here.', actions: () => null },
  }
  const current = lists[activeTab]

  return (
    <div className="view view-narrow">
      <PageHeader title="My activities" onBack={onBack} />
      <Tabs tabs={tabs} activeTab={activeTab} onChange={onTabChange} />

      <LoadStatus status={loadStatus} error={loadError} onRetry={onRetry}>
        {current.items.length === 0 ? (
          <EmptyState title="Nothing here yet" message={current.empty} />
        ) : (
          <div className="card-list">
            {current.items.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                currentUserId={currentUserId}
                getUser={getUser}
                onOpen={onOpenActivity}
              >
                {current.actions(activity)}
              </ActivityCard>
            ))}
          </div>
        )}
      </LoadStatus>
    </div>
  )
}

export default MyActivities
