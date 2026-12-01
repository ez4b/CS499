import { useEffect, useRef, useState } from 'react'
import { shortName } from '../utils/helpers.js'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'

// Messages in one conversation plus the "Message the group" box (Figma: group chat).
// Messages are prototype-only and kept in React state.
function ChatWindow({ conversation, currentUserId, getUser, onSend }) {
  const [draft, setDraft] = useState('')
  const messagesRef = useRef(null)
  const isGroup = conversation.type === 'group'

  // Keep the newest message in view.
  useEffect(() => {
    const list = messagesRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [conversation.id, conversation.messages.length])

  function handleSubmit(event) {
    event.preventDefault()
    if (!draft.trim()) return
    onSend(conversation.id, draft.trim())
    setDraft('')
  }

  return (
    <section className="chat-window">
      <div className="chat-messages" ref={messagesRef}>
        {conversation.messages.length === 0 && (
          <p className="muted chat-empty">No messages yet. Say hi to start the conversation.</p>
        )}
        {conversation.messages.map((message) => {
          const isMine = message.senderId === currentUserId
          const sender = getUser(message.senderId)
          return (
            <div key={message.id} className={`message${isMine ? ' mine' : ''}`}>
              {!isMine && <Avatar name={sender.name} id={sender.id} size="sm" />}
              <div className="message-content">
                {!isMine && isGroup && <span className="message-sender">{shortName(sender.name)}</span>}
                <p className="message-bubble">{message.text}</p>
                <span className="message-time">{message.time}</span>
              </div>
            </div>
          )
        })}
      </div>

      <form className="chat-composer" onSubmit={handleSubmit}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={isGroup ? 'Message the group' : `Message ${conversation.name}`}
          aria-label="Message"
        />
        <button type="submit" className="send-button" disabled={!draft.trim()} aria-label="Send">
          <Icon name="send" size={18} />
        </button>
      </form>
    </section>
  )
}

export default ChatWindow
