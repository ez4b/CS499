import CapacityBar from '../components/CapacityBar.jsx'
import CategoryTile from '../components/CategoryTile.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import PersonRow from '../components/PersonRow.jsx'
import { formatWhen, getSpots, isEvent, isPast, timeAgo } from '../utils/helpers.js'

// The host's view of their activity (Figma: "Manage activity").
// Shows who joined and when, the group chat, and Edit / Cancel activity.
function ManageActivity({ activity, currentUser, getUser, isBusy, onBack, onEdit, onCancel, onOpenChat }) {
  if (!activity) {
    return (
      <div className="view view-narrow">
        <PageHeader title="Manage activity" onBack={onBack} />
        <EmptyState title="This activity could not be found." />
      </div>
    )
  }

  const participants = activity.participantIds.map(getUser)
  const { left, unlimited } = getSpots(activity)
  const event = isEvent(activity)
  const isCanceled = activity.status === 'canceled'
  const isOver = isPast(activity)

  return (
    <div className="view view-narrow">
      <PageHeader title="Manage activity" onBack={onBack} />

      {isCanceled && (
        <p className="banner banner-danger">
          <Icon name="alert" size={18} />
          You canceled this activity.
        </p>
      )}

      <section className="card detail-card">
        <div className="detail-top">
          <CategoryTile category={activity.category} size="lg" />
          <div>
            <h2 className="detail-title">{activity.title}</h2>
            <p className="row-meta">
              <Icon name="mapPin" size={14} />
              {activity.location}
              <span className="meta-gap" />
              <Icon name="calendar" size={14} />
              {formatWhen(activity)}
            </p>
          </div>
        </div>
        {event ? (
          <p className="interest-count">
            <Icon name="users" size={16} />
            {participants.length} {participants.length === 1 ? 'student is' : 'students are'} interested
          </p>
        ) : (
          <CapacityBar activity={activity} />
        )}
      </section>

      <section className="card detail-card">
        <h3 className="list-label">{event ? 'Who\'s interested' : 'Who\'s going'}</h3>
        {!event && <PersonRow person={currentUser} meta="Host" showConnect={false} />}
        {event && participants.length === 0 && <p className="muted small">No one has marked interest yet.</p>}
        {participants.map((person) => (
          <PersonRow
            key={person.id}
            person={person}
            meta={activity.joinedAt?.[person.id] ? `Joined ${timeAgo(activity.joinedAt[person.id])}` : undefined}
          />
        ))}
        {!isCanceled && !unlimited && left > 0 && (
          <p className="muted small waiting">Waiting for {left} more…</p>
        )}
      </section>

      {!event && (
      <button type="button" className="card group-chat-row" onClick={() => onOpenChat(activity)}>
        <Icon name="message" size={18} />
        <span>Group chat</span>
        <span className="muted small">
          {participants.length === 0 ? 'No one yet' : `${participants.length} ${participants.length === 1 ? 'person' : 'people'}`}
        </span>
        <Icon name="chevronRight" size={18} />
      </button>
      )}

      {!isCanceled && !isOver && (
        <div className="button-row">
          <button type="button" className="button button-outline" onClick={() => onEdit(activity.id)} disabled={isBusy}>
            <Icon name="edit" size={16} />
            Edit
          </button>
          <button type="button" className="button button-danger" onClick={() => onCancel(activity)} disabled={isBusy}>
            {isBusy ? 'Canceling...' : 'Cancel activity'}
          </button>
        </div>
      )}
    </div>
  )
}

export default ManageActivity
