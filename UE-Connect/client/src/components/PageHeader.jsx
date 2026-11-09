// Title row used at the top of every view. Shows a back button when onBack is given.
function PageHeader({ title, subtitle, onBack, action }) {
  return (
    <div className="page-header">
      {onBack && (
        <button type="button" className="back-button" onClick={onBack}>
          ‹ Back
        </button>
      )}
      <div className="page-header-row">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
        {action}
      </div>
    </div>
  )
}

export default PageHeader
