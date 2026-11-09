// A row on the Profile page that opens another view (My Activities, Edit Profile, ...).
function MenuLink({ title, description, onClick }) {
  return (
    <button type="button" className="menu-link" onClick={onClick}>
      <span>
        <span className="menu-link-title">{title}</span>
        <span className="menu-link-description">{description}</span>
      </span>
      <span className="chevron" aria-hidden="true">›</span>
    </button>
  )
}

export default MenuLink
