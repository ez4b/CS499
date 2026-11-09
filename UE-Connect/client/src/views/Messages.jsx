import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import ChatWindow from '../components/ChatWindow.jsx'
import ConversationList from '../components/ConversationList.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { shortName } from '../utils/helpers.js'

// Messages: conversation list on the left, open chat on the right.
// On phones only one side is shown at a time.
function Messages({
  conversations,
  selectedId,
  onSelect,
  currentUserId,
  getUser,
  students,
  onSend,
  onStartConversation,
}) {
  const [showNewMessage, setShowNewMessage] = useState(false)
  const selected = conversations.find((conversation) => conversation.id === selectedId)

  function startWith(student) {
    onStartConversation(student)
    setShowNewMessage(false)
  }

  return (
    <div className="view">
      <PageHeader
        title="Messages"
        subtitle="Activity chats and direct messages"
        action={
          <button type="button" className="button button-outline" onClick={() => setShowNewMessage(true)}>
            New Message
          </button>
        }
      />

      <div className={`messages-layout${selected ? ' has-selection' : ''}`}>
        <div className="card messages-sidebar">
          <ConversationList conversations={conversations} selectedId={selectedId} onSelect={onSelect} />
        </div>

        <div className="card messages-main">
          {selected ? (
            <ChatWindow
              key={selected.id}
              conversation={selected}
              currentUserId={currentUserId}
              getUser={getUser}
              onSend={onSend}
              onBack={() => onSelect(null)}
            />
          ) : (
            <EmptyState title="Select a conversation" message="Choose a chat on the left to read and reply." />
          )}
        </div>
      </div>

      {showNewMessage && (
        <Modal title="New Message" onClose={() => setShowNewMessage(false)}>
          <p className="muted">Choose a student to message.</p>
          <ul className="student-picker">
            {students.map((student) => (
              <li key={student.id}>
                <button type="button" className="student-option" onClick={() => startWith(student)}>
                  <Avatar name={student.name} size="sm" />
                  <span>{shortName(student.name)}</span>
                  <span className="muted small">{student.classYear}</span>
                </button>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </div>
  )
}

export default Messages
