import { useEffect } from 'react'

// Confirmation for destructive actions (cancel activity, remove connection, ...).
// Slides up from the bottom on phones and shows as a centered dialog on desktop.
function ConfirmSheet({ title, message, confirmLabel, cancelLabel, onConfirm, onClose }) {
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="sheet-title">{title}</h2>
        <p>{message}</p>
        <button type="button" className="button button-danger-solid full-width" onClick={onConfirm} autoFocus>
          {confirmLabel}
        </button>
        <button type="button" className="button button-outline full-width" onClick={onClose}>
          {cancelLabel}
        </button>
      </div>
    </div>
  )
}

export default ConfirmSheet
