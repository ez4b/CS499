import { formatDate, formatTime } from '../utils/helpers.js'

// Card for a campus event. Clicking it opens the event details dialog.
function EventCard({ event, isInterested, onOpen }) {
  return (
    <article className="card event-card">
      <button type="button" className="card-main" onClick={() => onOpen(event.id)}>
        <div className="card-top">
          <span className="category-tag category-event">Campus Event</span>
          {isInterested && <span className="badge badge-solid">Interested</span>}
        </div>
        <h3 className="card-title">{event.title}</h3>
        <p className="card-meta">
          {formatDate(event.date)} • {formatTime(event.time)} • {event.location}
        </p>
        <div className="card-bottom">
          <span className="muted">{event.organizer}</span>
          <span className="link-text">View details ›</span>
        </div>
      </button>
    </article>
  )
}

export default EventCard
