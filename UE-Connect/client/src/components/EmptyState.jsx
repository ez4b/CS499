// Friendly message shown when a list has nothing to display.
function EmptyState({ title, message, children }) {
  return (
    <div className="empty-state">
      <p className="empty-title">{title}</p>
      {message && <p className="muted">{message}</p>}
      {children}
    </div>
  )
}

export default EmptyState
