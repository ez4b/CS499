import ChatWindow from '../components/ChatWindow.jsx'
import EmptyState from '../components/EmptyState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { shortName } from '../utils/helpers.js'

// Full-screen conversation, e.g. "Basketball Night chat" from the Figma prototype.
function ChatPage({ conversation, status, error, currentUserId, getUser, onSend, onBack, onOpenProfile }) {
  if (!conversation) {
    return (
      <div className="view view-narrow">
        <PageHeader title="Chat" onBack={onBack} />
        <EmptyState title="Conversation not found." />
      </div>
    )
  }

  const isDirect = conversation.type === 'direct'
  const other = isDirect ? getUser(conversation.otherUserId) : null
  const disabledReason =
    other && other.acceptsDirectMessages === false ? `${shortName(other.name)} isn't accepting messages` : ''

  return (
    <div className="view view-narrow chat-page">
      <PageHeader
        title={isDirect ? shortName(conversation.name) : conversation.name}
        onBack={onBack}
        action={
          isDirect && (
            <button type="button" className="button-link" onClick={() => onOpenProfile(conversation.otherUserId)}>
              Profile
            </button>
          )
        }
      />
      {status === 'loading' && conversation.messages.length === 0 ? (
        <div className="load-status" role="status">
          <span className="spinner" aria-hidden="true" />
          <p className="muted">Loading messages...</p>
        </div>
      ) : status === 'error' && conversation.messages.length === 0 ? (
        <div className="load-status load-error" role="alert">
          <p className="empty-title">Couldn&apos;t load this chat</p>
          <p className="muted">{error}</p>
        </div>
      ) : (
        <ChatWindow
          conversation={conversation}
          currentUserId={currentUserId}
          getUser={getUser}
          onSend={onSend}
          disabledReason={disabledReason}
        />
      )}
    </div>
  )
}

export default ChatPage
