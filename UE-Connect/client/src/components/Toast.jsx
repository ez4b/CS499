import { useEffect } from 'react'

// Short confirmation message (e.g. "You joined Study Group") that hides itself.
function Toast({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [message, onClose])

  return (
    <div className="toast" role="status">
      {message}
    </div>
  )
}

export default Toast
