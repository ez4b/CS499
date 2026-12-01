import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'

// One row per conversation: avatar, name, last message, and time.
function ConversationList({ conversations, currentUserId, onSelect }) {
  return (
    <ul className="conversation-list card">
      {conversations.map((conversation) => {
        const lastMessage = conversation.messages[conversation.messages.length - 1]
        const otherId = conversation.memberIds.find((id) => id !== currentUserId)
        return (
          <li key={conversation.id}>
            <button type="button" className="conversation-row" onClick={() => onSelect(conversation.id)}>
              {conversation.type === 'group' ? (
                <span className="group-avatar" aria-hidden="true">
                  <Icon name="users" size={18} />
                </span>
              ) : (
                <Avatar name={conversation.name} id={otherId} />
              )}
              <span className="conversation-text">
                <span className="conversation-top">
                  <span className="conversation-name">{conversation.name}</span>
                  <span className="conversation-time">{lastMessage?.time}</span>
                </span>
                <span className="conversation-preview">{lastMessage ? lastMessage.text : 'No messages yet'}</span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default ConversationList
