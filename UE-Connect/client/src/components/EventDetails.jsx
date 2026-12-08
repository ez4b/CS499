import { formatDate, formatTime } from '../utils/helpers.js'

// Contents of the event dialog: details plus an "Interested" toggle button.
function EventDetails({ event, isInterested, onToggleInterested }) {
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
      <p className="muted small">Sample event for the prototype. Not an official UE listing.</p>
      <button
        type="button"
        className={isInterested ? 'button button-outline full-width' : 'button full-width'}
        onClick={() => onToggleInterested(event.id)}
      >
        {isInterested ? '✓ Interested' : "I'm Interested"}
      </button>
    </div>
  )
}

export default EventDetails
