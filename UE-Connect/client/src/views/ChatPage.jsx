import ChatWindow from '../components/ChatWindow.jsx'
import EmptyState from '../components/EmptyState.jsx'
import PageHeader from '../components/PageHeader.jsx'

// Full-screen conversation, e.g. "Basketball Night chat" from the Figma prototype.
function ChatPage({ conversation, currentUserId, getUser, onSend, onBack }) {
  if (!conversation) {
    return (
      <div className="view view-narrow">
        <PageHeader title="Chat" onBack={onBack} />
        <EmptyState title="Conversation not found." />
      </div>
    )
  }

  return (
    <div className="view view-narrow chat-page">
      <PageHeader title={conversation.name} onBack={onBack} />
      <ChatWindow conversation={conversation} currentUserId={currentUserId} getUser={getUser} onSend={onSend} />
    </div>
  )
}

export default ChatPage
