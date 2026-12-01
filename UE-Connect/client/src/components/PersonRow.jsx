import { useConnectionActions } from '../context/ConnectionsContext.js'
import { personSubtitle, shortName } from '../utils/helpers.js'
import Avatar from './Avatar.jsx'
import ConnectButton from './ConnectButton.jsx'

// One student in a list: avatar, name (tap to open profile), year · major, optional
// HOST badge or "Joined 5 min ago", and a Connect button on the right.
function PersonRow({ person, badge, meta, showConnect = true, action }) {
  const actions = useConnectionActions()
  const isYou = person.id === actions?.currentUserId

  return (
    <div className="person-row">
      <Avatar name={person.name} id={person.id} />
      <div className="person-text">
        {isYou ? (
          <span className="person-name">You</span>
        ) : (
          <button type="button" className="person-name link-like" onClick={() => actions?.onOpenProfile(person.id)}>
            {shortName(person.name)}
          </button>
        )}
        {badge && <span className="host-badge">{badge}</span>}
        <span className="person-subtitle">{meta || personSubtitle(person)}</span>
      </div>
      <div className="person-action">{action ?? (showConnect && !isYou && <ConnectButton person={person} />)}</div>
    </div>
  )
}

export default PersonRow
