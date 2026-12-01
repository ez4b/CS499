import Avatar from '../components/Avatar.jsx'
import EmptyState from '../components/EmptyState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { formatDate, formatTime, getSpots, isPast, shortName } from '../utils/helpers.js'

// Full information about one activity, with Join / Leave / Message Host buttons.
// If the current user is the host, Edit and Cancel are shown instead.
function ActivityDetails({
  activity,
  isLoading,
  isBusy,
  currentUserId,
  getUser,
  onBack,
  onJoin,
  onLeave,
  onMessageHost,
  onEdit,
  onCancel,
}) {
  if (!activity && isLoading) {
    return (
      <div className="view view-narrow">
        <PageHeader title="Activity Details" onBack={onBack} />
        <div className="load-status" role="status">
          <span className="spinner" aria-hidden="true" />
          <p className="muted">Loading activity...</p>
        </div>
      </div>
    )
  }

  if (!activity) {
    return (
      <div className="view">
        <PageHeader title="Activity not found" onBack={onBack} />
        <EmptyState title="This activity is no longer available." />
      </div>
    )
  }

  const host = getUser(activity.hostId)
  const attendees = activity.participantIds.map(getUser)
  const { going, max, left } = getSpots(activity)

  const isHost = activity.hostId === currentUserId
  const isJoined = activity.participantIds.includes(currentUserId)
  const isCanceled = activity.status === 'canceled'
  const isOver = isPast(activity)
  const progress = Math.round((going / max) * 100)

  // Pick the main action button based on the user's relationship to the activity.
  let mainAction
  if (isCanceled || isOver) {
    mainAction = (
      <button type="button" className="button full-width" disabled>
        {isCanceled ? 'Activity Canceled' : 'Activity Ended'}
      </button>
    )
  } else if (isHost) {
    mainAction = (
      <div className="button-row">
        <button type="button" className="button" onClick={() => onEdit(activity.id)} disabled={isBusy}>
          Edit Activity
        </button>
        <button type="button" className="button button-danger" onClick={() => onCancel(activity)} disabled={isBusy}>
          {isBusy ? 'Canceling...' : 'Cancel Activity'}
        </button>
      </div>
    )
  } else if (isJoined) {
    mainAction = (
      <button type="button" className="button button-outline full-width" onClick={() => onLeave(activity)} disabled={isBusy}>
        {isBusy ? 'Leaving...' : 'Leave Activity'}
      </button>
    )
  } else if (left === 0) {
    mainAction = (
      <button type="button" className="button full-width" disabled>
        Activity Full
      </button>
    )
  } else {
    mainAction = (
      <button type="button" className="button full-width" onClick={() => onJoin(activity)} disabled={isBusy}>
        {isBusy ? 'Joining...' : 'Join Activity'}
      </button>
    )
  }

  return (
    <div className="view view-narrow">
      <PageHeader title="Activity Details" onBack={onBack} />

      <article className="card details-card">
        {isCanceled && <p className="alert alert-danger">The host canceled this activity.</p>}

        <span className={`category-tag category-${activity.category.toLowerCase()}`}>
          {activity.category}
        </span>
        <h2 className="details-title">{activity.title}</h2>

        <div className="details-facts">
          <p>
            <span className="fact-label">When</span>
            {formatDate(activity.date)}, {formatTime(activity.time)}
          </p>
          <p>
            <span className="fact-label">Where</span>
            {activity.location}
          </p>
          <p>
            <span className="fact-label">Spots</span>
            {going}/{max} going • {left === 0 ? 'Full' : `${left} ${left === 1 ? 'spot' : 'spots'} left`}
          </p>
        </div>
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>

        <h3 className="section-title">Host</h3>
        <div className="person-row">
          <Avatar name={host.name} />
          <div>
            <p className="person-name">
              {isHost ? 'You' : shortName(host.name)}
            </p>
            <p className="muted small">{host.classYear}</p>
          </div>
        </div>

        <h3 className="section-title">Attending ({attendees.length})</h3>
        {attendees.length === 0 ? (
          <p className="muted">No one has joined yet. Be the first!</p>
        ) : (
          <ul className="attendee-list">
            {attendees.map((person) => (
              <li key={person.id} className="attendee">
                <Avatar name={person.name} />
                <span>{person.id === currentUserId ? 'You' : shortName(person.name).split(' ')[0]}</span>
              </li>
            ))}
          </ul>
        )}

        <h3 className="section-title">About</h3>
        <p>{activity.description}</p>

        <div className="details-actions">
          {mainAction}
          {!isHost && (
            <button type="button" className="button button-outline full-width" onClick={() => onMessageHost(host)}>
              Message Host
            </button>
          )}
        </div>
      </article>
    </div>
  )
}

export default ActivityDetails
