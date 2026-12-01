import Avatar from '../components/Avatar.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { timeAgo } from '../utils/helpers.js'

const ICON_FOR_TYPE = {
  activity_joined: 'userPlus',
  activity_left: 'user',
  activity_updated: 'edit',
  activity_canceled: 'alert',
  message: 'message',
  connection_request: 'userPlus',
  connection_accepted: 'checkCircle',
}

// Notifications (Figma: list with "Clear all", or "You're all caught up").
// Unread items are highlighted; tapping one marks it read and opens what it is about.
function Notifications({
  notifications,
  getUser,
  connectionStatusOf,
  onBack,
  onOpen,
  onMarkAllRead,
  onClearAll,
  onAccept,
  onDecline,
}) {
  const unread = notifications.filter((n) => !n.read).length

  return (
    <div className="view view-narrow">
      <PageHeader
        title="Notifications"
        onBack={onBack}
        action={
          notifications.length > 0 && (
            <button type="button" className="button-link" onClick={onClearAll}>
              Clear all
            </button>
          )
        }
      />

      {notifications.length > 0 && (
        <div className="section-heading-row">
          <p className="muted small">{unread > 0 ? `${unread} unread` : 'All caught up on new updates'}</p>
          {unread > 0 && (
            <button type="button" className="button-link small" onClick={onMarkAllRead}>
              Mark all as read
            </button>
          )}
        </div>
      )}

      {notifications.length === 0 ? (
        <div className="caught-up">
          <span className="caught-up-icon">
            <Icon name="bell" size={30} />
          </span>
          <h2>You&apos;re all caught up</h2>
          <p className="muted">New connections and activity updates will show up here.</p>
        </div>
      ) : (
        <ul className="notification-list">
          {notifications.map((notification) => {
            const actor = notification.actorId ? getUser(notification.actorId) : null
            const isRequest =
              notification.type === 'connection_request' && actor && connectionStatusOf(actor.id) === 'incoming'
            return (
              <li key={notification.id} className={`notification${notification.read ? '' : ' unread'}`}>
                <button type="button" className="notification-main" onClick={() => onOpen(notification)}>
                  {actor ? (
                    <Avatar name={actor.name} id={actor.id} />
                  ) : (
                    <span className="notification-icon">
                      <Icon name={ICON_FOR_TYPE[notification.type] || 'bell'} size={18} />
                    </span>
                  )}
                  <span className="notification-body">
                    <span className="notification-text">{notification.message}</span>
                    <span className="muted small">{timeAgo(notification.createdAt)}</span>
                  </span>
                  {!notification.read && <span className="unread-dot" aria-label="Unread" />}
                </button>
                {isRequest && (
                  <div className="button-pair notification-actions">
                    <button type="button" className="pill-button connect" onClick={() => onAccept(actor)}>
                      Accept
                    </button>
                    <button type="button" className="pill-button decline" onClick={() => onDecline(actor)}>
                      Decline
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default Notifications
