import { useEffect, useRef, useState } from 'react'
import { formatMessageTime, shortName } from '../utils/helpers.js'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'

// Messages in one conversation plus the "Message the group" box (Figma: group chat).
// Saved in the messages table when the API is running (React state in demo mode).
function ChatWindow({ conversation, currentUserId, getUser, onSend, disabledReason }) {
  const [draft, setDraft] = useState('')
  const messagesRef = useRef(null)
  const isGroup = conversation.type === 'group'

  // Keep the newest message in view.
  useEffect(() => {
    const list = messagesRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [conversation.id, conversation.messages.length])

  const [sending, setSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!draft.trim() || sending) return
    setSending(true)
    const result = await onSend(conversation.id, draft.trim())
    setSending(false)
    if (result?.ok !== false) setDraft('') // keep the text if sending failed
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
                <span className="message-time">{formatMessageTime(message.createdAt)}</span>
              </div>
            </div>
          )
        })}
      </div>

      <form className="chat-composer" onSubmit={handleSubmit}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={disabledReason || (isGroup ? 'Message the group' : `Message ${shortName(conversation.name)}`)}
          aria-label="Message"
          maxLength={1000}
          disabled={Boolean(disabledReason)}
        />
        <button type="submit" className="send-button" disabled={!draft.trim() || sending || Boolean(disabledReason)} aria-label="Send">
          <Icon name="send" size={18} />
        </button>
      </form>
    </section>
  )
}

export default ChatWindow
