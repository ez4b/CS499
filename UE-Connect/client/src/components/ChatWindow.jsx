import { useEffect, useRef, useState } from 'react'
import { shortName } from '../utils/helpers.js'
import Avatar from './Avatar.jsx'

// Right side of the Messages view: the open conversation and a message box.
function ChatWindow({ conversation, currentUserId, getUser, onSend, onBack }) {
  const [draft, setDraft] = useState('')
  const messagesRef = useRef(null)

  // Scroll the message list to the newest message whenever it changes.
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

  const memberNames = conversation.memberIds
    .filter((id) => id !== currentUserId)
    .map((id) => shortName(getUser(id).name))
    .join(', ')

  return (
    <section className="chat-window">
      <header className="chat-header">
        <button type="button" className="back-button chat-back" onClick={onBack}>
          ‹
        </button>
        <Avatar name={conversation.name} size="sm" />
        <div>
          <h2>{conversation.name}</h2>
          <p className="muted small">
            {conversation.type === 'group' ? `Group chat • ${memberNames}` : 'Direct message'}
          </p>
        </div>
      </header>

      <div className="chat-messages" ref={messagesRef}>
        {conversation.messages.length === 0 && (
          <p className="muted chat-empty">Say hi to start the conversation.</p>
        )}
        {conversation.messages.map((message) => {
          const isMine = message.senderId === currentUserId
          return (
            <div key={message.id} className={`message${isMine ? ' mine' : ''}`}>
              {!isMine && conversation.type === 'group' && (
                <span className="message-sender">{shortName(getUser(message.senderId).name)}</span>
              )}
              <p className="message-bubble">{message.text}</p>
              <span className="message-time">{message.time}</span>
            </div>
          )
        })}
      </div>

      <form className="chat-composer" onSubmit={handleSubmit}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Type a message..."
          aria-label="Message"
        />
        <button type="submit" className="button" disabled={!draft.trim()}>
          Send
        </button>
      </form>
    </section>
  )
}

export default ChatWindow
