import { NAV_ITEMS } from '../data/navigation.js'
import Icon from './Icon.jsx'

// Compact top bar: UE Connect title, notification bell, and messages icon.
// On wide screens the main navigation also lives here (phones use BottomNav).
function AppHeader({ activeTab, onNavigate, unreadCount, onOpenNotifications, onOpenMessages }) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <button type="button" className="brand" onClick={() => onNavigate('explore')}>
          UE Connect
        </button>

        <nav className="header-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`header-nav-item${activeTab === item.id ? ' active' : ''}`}
              aria-current={activeTab === item.id ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="header-icons">
          <button
            type="button"
            className={`header-icon${activeTab === 'notifications' ? ' active' : ''}`}
            onClick={onOpenNotifications}
            aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          >
            <Icon name="bell" size={22} />
            {unreadCount > 0 && <span className="icon-badge">{unreadCount}</span>}
          </button>
          <button
            type="button"
            className={`header-icon${activeTab === 'messages' ? ' active' : ''}`}
            onClick={onOpenMessages}
            aria-label="Messages"
          >
            <Icon name="message" size={22} />
          </button>
        </div>
      </div>
    </header>
  )
}

export default AppHeader
