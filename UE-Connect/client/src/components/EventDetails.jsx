import { formatDate, formatTime } from '../utils/helpers.js'

// Contents of the event dialog: details plus an "Interested" toggle button.
function EventDetails({ event, onToggleInterested }) {
  const others = event.interestedCount - (event.interested ? 1 : 0)
  return (
    <div className="event-details">
      <p className="detail-line">
        <strong>When:</strong> {formatDate(event.date)} at {formatTime(event.time)}
      </p>
      <p className="detail-line">
        <strong>Where:</strong> {event.location}
      </p>
      <p className="detail-line">
        <strong>Hosted by:</strong> {event.organizer}
      </p>
      <p>{event.description}</p>
      <p className="muted small">
        {event.interestedCount === 0
          ? 'No one has marked this yet.'
          : event.interested
            ? `You${others > 0 ? ` and ${others} other ${others === 1 ? 'student' : 'students'}` : ''} are interested.`
            : `${event.interestedCount} ${event.interestedCount === 1 ? 'student is' : 'students are'} interested.`}
      </p>
      <button
        type="button"
        className={event.interested ? 'button button-outline full-width' : 'button full-width'}
        onClick={() => onToggleInterested(event)}
        aria-pressed={event.interested}
      >
        {event.interested ? '✓ Interested' : "I'm interested"}
      </button>
    </div>
  )
}

export default EventDetails
