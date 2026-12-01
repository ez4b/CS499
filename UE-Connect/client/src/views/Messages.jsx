import { useState } from 'react'
import ConversationList from '../components/ConversationList.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import PersonRow from '../components/PersonRow.jsx'

// Messages: activity group chats and direct messages (prototype data in React state).
function Messages({ conversations, currentUserId, students, onBack, onOpenConversation, onStartConversation }) {
  const [showNewMessage, setShowNewMessage] = useState(false)

  return (
    <div className="view view-narrow">
      <PageHeader
        title="Messages"
        onBack={onBack}
        action={
          <button type="button" className="button-link" onClick={() => setShowNewMessage(true)}>
            New message
          </button>
        }
      />
      <p className="muted small section-note">
        Group chats for activities you&apos;re going to, plus direct messages. Messages are a prototype feature and
        are not saved yet.
      </p>

      {conversations.length === 0 ? (
        <EmptyState title="No messages yet" message="Join an activity to chat with the group." />
      ) : (
        <ConversationList
          conversations={conversations}
          currentUserId={currentUserId}
          onSelect={onOpenConversation}
        />
      )}

      {showNewMessage && (
        <Modal title="New message" onClose={() => setShowNewMessage(false)}>
          <p className="muted small">Choose a student to message.</p>
          <div className="student-picker">
            {students.map((student) => (
              <PersonRow
                key={student.id}
                person={student}
                action={
                  <button
                    type="button"
                    className="pill-button connect"
                    onClick={() => {
                      setShowNewMessage(false)
                      onStartConversation(student)
                    }}
                  >
                    Message
                  </button>
                }
              />
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}

export default Messages
