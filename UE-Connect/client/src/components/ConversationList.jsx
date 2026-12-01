import { formatMessageTime, shortName } from '../utils/helpers.js'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'

// One row per conversation: avatar, name, last message, and time.
function ConversationList({ conversations, currentUserId, onSelect }) {
  return (
    <ul className="conversation-list card">
      {conversations.map((conversation) => {
        const { lastMessage } = conversation
        const fromMe = lastMessage?.senderId === currentUserId
        return (
          <li key={conversation.id}>
            <button type="button" className="conversation-row" onClick={() => onSelect(conversation.id)}>
              {conversation.type === 'group' ? (
                <span className="group-avatar" aria-hidden="true">
                  <Icon name="users" size={18} />
                </span>
              ) : (
                <Avatar name={conversation.name} id={conversation.otherUserId} />
              )}
              <span className="conversation-text">
                <span className="conversation-top">
                  <span className="conversation-name">
                    {conversation.type === 'group' ? conversation.name : shortName(conversation.name)}
                  </span>
                  <span className="conversation-time">{formatMessageTime(lastMessage?.createdAt)}</span>
                </span>
                <span className="conversation-preview">{lastMessage ? `${fromMe ? 'You: ' : ''}${lastMessage.text}` : 'No messages yet'}</span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default ConversationList
