import { useState } from 'react'
import { conversations as initialConversations } from '../data/mockData.js'
import { currentTimeLabel, shortName } from '../utils/helpers.js'

// Holds the mock conversations in React state.
// Sending a message just adds it to the list; there is no server yet.
export default function useConversations(currentUserId) {
  const [conversations, setConversations] = useState(initialConversations)

  function sendMessage(conversationId, text) {
    const newMessage = {
      id: `m${Date.now()}`,
      senderId: currentUserId,
      text,
      time: currentTimeLabel(),
    }

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, messages: [...conversation.messages, newMessage] }
          : conversation,
      ),
    )
  }

  // Finds the direct conversation with another student, or creates an empty one.
  // Returns the conversation id so the caller can open it.
  function openDirectConversation(otherUser) {
    const existing = conversations.find(
      (conversation) =>
        conversation.type === 'direct' && conversation.memberIds.includes(otherUser.id),
    )
    if (existing) return existing.id

    const newConversation = {
      id: `c${Date.now()}`,
      type: 'direct',
      name: shortName(otherUser.name),
      memberIds: [currentUserId, otherUser.id],
      messages: [],
    }
    setConversations((current) => [newConversation, ...current])
    return newConversation.id
  }

  // Finds the group chat for an activity, or creates an empty one.
  function openGroupConversation(activity) {
    const existing = conversations.find(
      (conversation) => conversation.type === 'group' && conversation.activityId === activity.id,
    )
    if (existing) return existing.id

    const newConversation = {
      id: `g${Date.now()}`,
      type: 'group',
      name: `${activity.title} chat`,
      activityId: activity.id,
      memberIds: [activity.hostId, ...activity.participantIds],
      messages: [],
    }
    setConversations((current) => [newConversation, ...current])
    return newConversation.id
  }

  return { conversations, sendMessage, openDirectConversation, openGroupConversation }
}
