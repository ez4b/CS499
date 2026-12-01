import Avatar from '../components/Avatar.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'

// Notifications panel (Figma: list with "Clear all", or "You're all caught up").
// Notifications are generated in the browser for this prototype.
function Notifications({ notifications, getUser, onBack, onClearAll, onAccept, onDecline, onOpenProfile, onOpenActivity }) {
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
            const person = notification.userId ? getUser(notification.userId) : null
            return (
              <li key={notification.id} className={`notification${notification.read ? '' : ' unread'}`}>
                {person ? (
                  <button type="button" className="avatar-button" onClick={() => onOpenProfile(person.id)}>
                    <Avatar name={person.name} id={person.id} />
                  </button>
                ) : (
                  <span className="notification-icon">
                    <Icon name="calendar" size={18} />
                  </span>
                )}
                <div className="notification-body">
                  {notification.activityId ? (
                    <button type="button" className="link-like" onClick={() => onOpenActivity(notification.activityId)}>
                      {notification.text}
                    </button>
                  ) : (
                    <p>{notification.text}</p>
                  )}
                  <span className="muted small">{notification.time}</span>
                  {notification.type === 'request' && person && (
                    <div className="button-pair">
                      <button type="button" className="pill-button connect" onClick={() => onAccept(person)}>
                        Accept
                      </button>
                      <button type="button" className="pill-button decline" onClick={() => onDecline(person)}>
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default Notifications
