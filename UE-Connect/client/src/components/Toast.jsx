import { useEffect } from 'react'

// Short message that hides itself, e.g. "You joined Study Group".
// type "error" shows it in red and keeps it on screen a little longer.
function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, type === 'error' ? 5000 : 3000)
    return () => clearTimeout(timer)
  }, [message, type, onClose])

  return (
    <div className={`toast${type === 'error' ? ' toast-error' : ''}`} role={type === 'error' ? 'alert' : 'status'}>
      {message}
    </div>
  )
}

export default Toast
