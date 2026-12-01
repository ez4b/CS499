import { formatWhen } from '../utils/helpers.js'
import CategoryTile from './CategoryTile.jsx'
import Icon from './Icon.jsx'

// Campus event row, styled like the activity rows. Opens the event dialog.
function EventCard({ event, isInterested, onOpen }) {
  return (
    <article className="activity-row">
      <div className="row-main">
        <button type="button" className="row-open" onClick={() => onOpen(event.id)}>
          <CategoryTile category="Event" />
          <span className="row-text">
            <span className="row-title">{event.title}</span>
            <span className="row-meta">
              <Icon name="mapPin" size={14} />
              {event.location}
            </span>
            <span className="row-meta">
              <Icon name="calendar" size={14} />
              {formatWhen(event)}
            </span>
            {isInterested && <span className="row-note">You&apos;re interested</span>}
          </span>
        </button>
        <div className="row-side">
          <span className="pill pill-purple">Campus event</span>
        </div>
      </div>
    </article>
  )
}

export default EventCard
