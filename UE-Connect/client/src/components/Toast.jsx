import { useEffect } from 'react'

// Dark snackbar at the bottom of the screen, e.g. "You left Basketball Night  Undo".
// type "error" shows it in red. `action` adds a button such as Undo.
function Toast({ message, type = 'success', action, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, type === 'error' || action ? 5000 : 3000)
    return () => clearTimeout(timer)
  }, [message, type, action, onClose])

  return (
    <div className={`toast${type === 'error' ? ' toast-error' : ''}`} role={type === 'error' ? 'alert' : 'status'}>
      <span>{message}</span>
      {action && (
        <button
          type="button"
          className="toast-action"
          onClick={() => {
            action.onClick()
            onClose()
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  )
}

export default Toast
