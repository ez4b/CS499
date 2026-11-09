import Avatar from './Avatar.jsx'

// Left side of the Messages view: one row per conversation.
function ConversationList({ conversations, selectedId, onSelect }) {
  return (
    <ul className="conversation-list">
      {conversations.map((conversation) => {
        const lastMessage = conversation.messages[conversation.messages.length - 1]
        return (
          <li key={conversation.id}>
            <button
              type="button"
              className={`conversation-row${conversation.id === selectedId ? ' active' : ''}`}
              onClick={() => onSelect(conversation.id)}
            >
              <Avatar name={conversation.name} />
              <span className="conversation-text">
                <span className="conversation-top">
                  <span className="conversation-name">{conversation.name}</span>
                  <span className="conversation-time">{lastMessage?.time}</span>
                </span>
                <span className="conversation-preview">
                  {conversation.type === 'group' && <span className="group-tag">Group</span>}
                  {lastMessage ? lastMessage.text : 'No messages yet'}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default ConversationList
