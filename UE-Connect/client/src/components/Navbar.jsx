// Main navigation. Shown as a top bar on desktop and a bottom tab bar on phones,
// matching the five tabs in the wireframe.
const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'explore', label: 'Explore', icon: '◎' },
  { id: 'create', label: 'Create', icon: '+' },
  { id: 'messages', label: 'Messages', icon: '✉' },
  { id: 'profile', label: 'Profile', icon: '☺' },
]

function Navbar({ activeTab, onNavigate }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button type="button" className="brand" onClick={() => onNavigate('home')}>
          UE Connect
        </button>

        <nav className="nav-tabs" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-tab${isActive ? ' active' : ''}${item.id === 'create' ? ' nav-create' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
              >
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export default Navbar
