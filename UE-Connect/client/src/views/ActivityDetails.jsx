import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import CapacityBar from '../components/CapacityBar.jsx'
import CategoryTile from '../components/CategoryTile.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import PersonRow from '../components/PersonRow.jsx'
import { formatWhen, getSpots, isEvent, isPast, spotsLabel } from '../utils/helpers.js'

// Activity page for students who are not the host (Figma: "Basketball Night").
// Join, Leave, Group chat, Message host, and the "Who's going" list with Connect buttons.
// Campus events have no host, spots, or group chat: just "I'm interested" and who else is.
function ActivityDetails({
  activity,
  isLoading,
  isBusy,
  currentUserId,
  getUser,
  onBack,
  onJoin,
  onLeave,
  onOpenChat,
  onMessageHost,
}) {
  const [showPeople, setShowPeople] = useState(true)

  if (!activity) {
    return (
      <div className="view view-narrow">
        <PageHeader title="Activity" onBack={onBack} />
        {isLoading ? (
          <div className="load-status" role="status">
            <span className="spinner" aria-hidden="true" />
            <p className="muted">Loading activity...</p>
          </div>
        ) : (
          <EmptyState title="This activity is no longer available." />
        )}
      </div>
    )
  }

  const host = getUser(activity.hostId)
  const participants = activity.participantIds.map(getUser)
  const { going, left } = getSpots(activity)
  const isJoined = activity.participantIds.includes(currentUserId)
  const isCanceled = activity.status === 'canceled'
  const isOver = isPast(activity)
  const canJoin = !isJoined && !isCanceled && !isOver && left > 0
  const event = isEvent(activity)
  const everyone = event ? participants : [host, ...participants]

  return (
    <div className="view view-narrow">
      <PageHeader title={activity.title} onBack={onBack} />

      {isJoined && !isCanceled && (
        <p className="banner banner-success">
          <Icon name="checkCircle" size={18} />
          {event ? `You're interested in ${activity.title}` : `You're going to ${activity.title}`}
        </p>
      )}
      {isCanceled && (
        <p className="banner banner-danger">
          <Icon name="alert" size={18} />
          {event ? 'This campus event was canceled.' : 'The host canceled this activity.'}
        </p>
      )}
      {isOver && !isCanceled && <p className="banner banner-muted">This activity already happened.</p>}

      <section className="card detail-card">
        <div className="detail-top">
          <CategoryTile category={activity.category} size="lg" />
          <div>
            <h2 className="detail-title">{activity.title}</h2>
            <p className="row-meta">
              <Icon name="mapPin" size={14} />
              {activity.location}
            </p>
            <p className="row-meta">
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
          <CapacityBar activity={activity} wording="of" />
        )}

        {event ? (
          !isCanceled &&
          !isOver && (
            <div className="detail-actions">
              <button
                type="button"
                className={isJoined ? 'button button-outline full-width' : 'button full-width'}
                aria-pressed={isJoined}
                disabled={isBusy}
                onClick={() => (isJoined ? onLeave(activity) : onJoin(activity))}
              >
                {isBusy ? 'Saving...' : isJoined ? '✓ Interested' : "I'm interested"}
              </button>
            </div>
          )
        ) : (
          <div className="detail-actions">
            {isJoined && !isCanceled && (
              <>
                <button type="button" className="button button-outline" onClick={() => onOpenChat(activity)}>
                  <Icon name="message" size={18} />
                  Group chat
                </button>
                {!isOver && (
                  <button
                    type="button"
                    className="button button-text-danger"
                    onClick={() => onLeave(activity)}
                    disabled={isBusy}
                  >
                    {isBusy ? 'Leaving...' : 'Leave activity'}
                  </button>
                )}
              </>
            )}
            {canJoin && (
              <button type="button" className="button full-width" onClick={() => onJoin(activity)} disabled={isBusy}>
                {isBusy ? 'Joining...' : `Join · ${spotsLabel(left)}`}
              </button>
            )}
            {!isJoined && left === 0 && !isCanceled && !isOver && (
              <button type="button" className="button full-width" disabled>
                Activity full
              </button>
            )}
            {!isJoined && (
              <button type="button" className="button button-outline full-width" onClick={() => onMessageHost(host)}>
                Message host
              </button>
            )}
          </div>
        )}
      </section>

      <section className="card detail-card">
        <h3 className="list-label">About</h3>
        <p>{activity.description}</p>
      </section>

      <section className="card detail-card">
        <button
          type="button"
          className="who-toggle"
          onClick={() => setShowPeople(!showPeople)}
          aria-expanded={showPeople}
        >
          <span className="avatar-stack" aria-hidden="true">
            {everyone.slice(0, 4).map((person) => (
              <Avatar key={person.id} name={person.name} id={person.id} size="sm" />
            ))}
          </span>
          <span className="who-text">
            <strong>{event ? `Who's interested (${participants.length})` : `Who's going (${going})`}</strong>
            <span className="muted small">{showPeople ? 'Tap to hide' : 'Tap to see everyone and connect'}</span>
          </span>
          <Icon name={showPeople ? 'chevronUp' : 'chevronDown'} size={20} />
        </button>

        {showPeople && (
          <>
            <p className="tip">
              <Icon name="info" size={16} />
              Tap + Connect next to someone to send a connect request, or tap their name to see their profile first.
            </p>
            {!event && <PersonRow person={host} badge="HOST" />}
            {participants.map((person) => (
              <PersonRow key={person.id} person={person} />
            ))}
            {event && participants.length === 0 && <p className="muted small">No one yet. Be the first!</p>}
          </>
        )}
      </section>
    </div>
  )
}

export default ActivityDetails
