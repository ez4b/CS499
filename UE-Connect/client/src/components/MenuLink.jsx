import Icon from './Icon.jsx'

// A row on the Profile page that opens another view (My Activities, Edit Profile, ...).
function MenuLink({ title, description, onClick }) {
  return (
    <button type="button" className="menu-link" onClick={onClick}>
      <span>
        <span className="menu-link-title">{title}</span>
        <span className="menu-link-description">{description}</span>
      </span>
      <Icon name="chevronRight" size={20} className="chevron" />
    </button>
  )
}

export default MenuLink
