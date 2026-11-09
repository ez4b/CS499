import { formatDate, formatTime, getSpots, shortName } from '../utils/helpers.js'

// Card that summarizes one activity. Clicking it opens Activity Details.
// Extra buttons (Edit, Cancel, Leave, ...) can be passed in as children.
function ActivityCard({ activity, host, currentUserId, highlight, onOpen, children }) {
  const { going, max, left } = getSpots(activity)
  const isHost = activity.hostId === currentUserId
  const isJoined = activity.participantIds.includes(currentUserId)
  const isCanceled = activity.status === 'canceled'

  let statusBadge = null
  if (isCanceled) statusBadge = <span className="badge badge-danger">Canceled</span>
  else if (isHost) statusBadge = <span className="badge badge-solid">Hosting</span>
  else if (isJoined) statusBadge = <span className="badge badge-solid">Joined</span>
  else if (highlight) statusBadge = <span className="badge">For you</span>

  return (
    <article className={`card activity-card${isCanceled ? ' is-canceled' : ''}`}>
      <button type="button" className="card-main" onClick={() => onOpen(activity.id)}>
        <div className="card-top">
          <span className={`category-tag category-${activity.category.toLowerCase()}`}>
            {activity.category}
          </span>
          {statusBadge}
        </div>
        <h3 className="card-title">{activity.title}</h3>
        <p className="card-meta">
          {formatDate(activity.date)} • {formatTime(activity.time)} • {activity.location}
        </p>
        <div className="card-bottom">
          <span className="muted">Hosted by {host ? shortName(host.name) : 'Unknown'}</span>
          <span className={`spots${left === 0 ? ' spots-full' : ''}`}>
            {going}/{max} going{left === 0 ? ' • Full' : ` • ${left} left`}
          </span>
        </div>
      </button>
      {children && <div className="card-actions">{children}</div>}
    </article>
  )
}

export default ActivityCard
