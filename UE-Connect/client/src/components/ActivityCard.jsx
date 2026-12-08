import { formatWhen, getSpots, goingLabel, interestedLabel, isEvent, spotsLabel } from '../utils/helpers.js'
import CategoryTile from './CategoryTile.jsx'
import Icon from './Icon.jsx'
import PersonRow from './PersonRow.jsx'
import SpotsPill from './SpotsPill.jsx'

// Rounded activity row from the Figma Explore screen: category tile, title,
// location, date/time, and a spots pill. Tapping the row opens the activity.
// When `expandable`, the chevron opens an inline preview with who's going and a Join button.
// Campus events show "N interested" and an "I'm interested" button instead of spots and Join.
// Extra buttons (Leave, Manage, ...) can be passed as children.
function ActivityCard({
  activity,
  currentUserId,
  getUser,
  onOpen,
  expandable = false,
  expanded = false,
  onToggle,
  onJoin,
  isBusy = false,
  reason,
  showJoin = false,
  children,
}) {
  const { going, left } = getSpots(activity)
  const isHost = activity.hostId === currentUserId
  const isJoined = activity.participantIds.includes(currentUserId)
  const isCanceled = activity.status === 'canceled'
  const isMine = isHost || isJoined
  const event = isEvent(activity)

  let note = null
  if (isCanceled) note = <span className="row-note danger">Canceled</span>
  else if (isHost) note = <span className="row-note">{event ? 'You posted this event' : 'You\'re hosting'}</span>
  else if (isJoined) note = <span className="row-note">{event ? 'You\'re interested' : 'You\'re going'}</span>
  else if (reason) note = <span className="row-note">{reason}</span>

  return (
    <article className={`activity-row${expanded ? ' expanded' : ''}${isCanceled ? ' is-canceled' : ''}`}>
      <div className="row-main">
        <button type="button" className="row-open" onClick={() => onOpen(activity.id)}>
          <CategoryTile category={activity.category} />
          <span className="row-text">
            <span className="row-title">{activity.title}</span>
            <span className="row-meta">
              <Icon name="mapPin" size={14} />
              {activity.location}
            </span>
            <span className="row-meta">
              <Icon name="calendar" size={14} />
              {formatWhen(activity)}
            </span>
            {note}
          </span>
        </button>

        <div className="row-side">
          {event ? (
            !isCanceled && <span className="pill pill-purple">{interestedLabel(activity)}</span>
          ) : isMine && !isCanceled ? (
            <span className="pill pill-purple">{goingLabel(activity)}</span>
          ) : (
            !isCanceled && <SpotsPill left={left} />
          )}
          {expandable && !event && (
            <button
              type="button"
              className="icon-button"
              onClick={() => onToggle(activity.id)}
              aria-expanded={expanded}
              aria-label={expanded ? `Hide details for ${activity.title}` : `Show who's going to ${activity.title}`}
            >
              <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={20} />
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="row-expanded">
          <p className="row-description">{activity.description}</p>
          <p className="list-label">Who&apos;s going ({going})</p>
          <PersonRow person={getUser(activity.hostId)} badge="HOST" />
          {activity.participantIds.map((id) => (
            <PersonRow key={id} person={getUser(id)} />
          ))}
          {!isMine && (
            <button
              type="button"
              className="button full-width"
              disabled={left === 0 || isBusy}
              onClick={() => onJoin(activity)}
            >
              {isBusy ? 'Joining...' : left === 0 ? 'Activity full' : `Join · ${spotsLabel(left)}`}
            </button>
          )}
        </div>
      )}

      {showJoin && !isMine && !isCanceled && left > 0 && !expanded && (
        <div className="row-actions">
          <button type="button" className="button button-small full-width" onClick={() => onJoin(activity)} disabled={isBusy}>
            {isBusy ? 'Saving...' : event ? 'I\'m interested' : `Join · ${spotsLabel(left)}`}
          </button>
        </div>
      )}
      {children && <div className="row-actions">{children}</div>}
    </article>
  )
}

export default ActivityCard
