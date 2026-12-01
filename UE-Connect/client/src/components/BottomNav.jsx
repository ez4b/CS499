import { NAV_ITEMS } from '../data/navigation.js'
import Icon from './Icon.jsx'

// Phone navigation from the Figma design: Explore, a raised purple Create button, and Profile.
function BottomNav({ activeTab, onNavigate }) {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.id
        const isCreate = item.id === 'create'
        return (
          <button
            key={item.id}
            type="button"
            className={`bottom-nav-item${isActive ? ' active' : ''}${isCreate ? ' create' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
          >
            <span className="bottom-nav-icon">
              <Icon name={item.icon} size={isCreate ? 26 : 22} strokeWidth={isCreate ? 2.5 : 2} />
            </span>
            <span className="bottom-nav-label">{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

export default BottomNav
