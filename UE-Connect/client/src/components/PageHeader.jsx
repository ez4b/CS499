import Icon from './Icon.jsx'

// Title row at the top of a screen, like "‹ New activity" in the Figma design.
// `action` is an optional element on the right (e.g. "Clear all").
function PageHeader({ title, subtitle, onBack, action }) {
  return (
    <div className="page-header">
      <div className="page-header-row">
        {onBack && (
          <button type="button" className="back-button" onClick={onBack} aria-label="Back">
            <Icon name="chevronLeft" size={24} />
          </button>
        )}
        <h1>{title}</h1>
        {action && <div className="page-header-action">{action}</div>}
      </div>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </div>
  )
}

export default PageHeader
