import { useConnectionActions } from '../context/ConnectionsContext.js'
import Icon from './Icon.jsx'

// The small button next to a student: + Connect, Pending ✕, Connected, or Accept.
// Connections are simulated in this prototype (see hooks/useConnections.js).
function ConnectButton({ person }) {
  const actions = useConnectionActions()
  if (!actions || !person || person.id === actions.currentUserId) return null

  const status = actions.statusOf(person.id)

  if (status === 'pending') {
    return (
      <span className="pill-button pending">
        Pending
        <button
          type="button"
          className="pill-x"
          onClick={() => actions.onCancelRequest(person)}
          aria-label={`Cancel request to ${person.name}`}
        >
          <Icon name="x" size={14} />
        </button>
      </span>
    )
  }

  if (status === 'connected') {
    return (
      <button type="button" className="pill-button connected" onClick={() => actions.onRemove(person)}>
        <Icon name="check" size={14} />
        Connected
      </button>
    )
  }

  if (status === 'incoming') {
    return (
      <button type="button" className="pill-button connect" onClick={() => actions.onAccept(person)}>
        Accept
      </button>
    )
  }

  return (
    <button type="button" className="pill-button connect" onClick={() => actions.onConnect(person)}>
      <Icon name="plus" size={14} />
      Connect
    </button>
  )
}

export default ConnectButton
