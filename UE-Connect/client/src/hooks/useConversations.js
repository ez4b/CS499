import { useEffect, useState } from 'react'
import { isApiEnabled } from '../api/client.js'
import { conversationsApi } from '../api/conversationsApi.js'
import { conversations as mockConversations } from '../data/mockData.js'

const LIST_REFRESH_MS = 15000
const THREAD_REFRESH_MS = 5000

// Group chats and direct messages.
// Ids: "activity-<activityId>" for a group chat, "dm-<userId>" for a direct conversation.
//
// API mode: stored in SQLite (messages table). The open chat refreshes every few
// seconds so new messages from other students show up (no WebSockets needed).
// Demo mode: kept in React state.
export default function useConversations(currentUserId) {
  // Conversation list: { id, type, name, otherUserId?, activityId?, lastMessage }
  const [list, setList] = useState(() =>
    isApiEnabled ? [] : currentUserId === 1 ? mockConversations.map(withLastMessage) : [],
  )
  // Messages per conversation id.
  const [threads, setThreads] = useState(() =>
    isApiEnabled || currentUserId !== 1
      ? {}
      : Object.fromEntries(mockConversations.map((c) => [c.id, c.messages])),
  )
  const [activeId, setActiveId] = useState(null)
  const [threadStatus, setThreadStatus] = useState('ready') // loading | ready | error
  const [threadError, setThreadError] = useState(null)

  // API mode: conversation list.
  useEffect(() => {
    if (!isApiEnabled) return
    let ignore = false
    const load = () =>
      conversationsApi
        .getAll()
        .then((data) => {
          if (ignore) return
          // Keep new conversations that have no messages yet.
          setList((current) => [...data, ...current.filter((c) => !c.lastMessage && !data.some((d) => d.id === c.id))])
        })
        .catch(() => {})
    load()
    const timer = setInterval(load, LIST_REFRESH_MS)
    return () => {
      ignore = true
      clearInterval(timer)
    }
  }, [])

  // API mode: messages for the open conversation.
  useEffect(() => {
    if (!isApiEnabled || !activeId) return
    let ignore = false
    const load = () =>
      conversationsApi
        .getThread(activeId)
        .then((data) => {
          if (ignore) return
          setThreads((current) => ({ ...current, [activeId]: data.messages }))
          setThreadStatus('ready')
        })
        .catch((err) => {
          if (ignore) return
          setThreadError(err.message)
          setThreadStatus('error')
        })
    load()
    const timer = setInterval(load, THREAD_REFRESH_MS)
    return () => {
      ignore = true
      clearInterval(timer)
    }
  }, [activeId])

  // Makes sure a conversation is in the list, then marks it as the open one.
  function open(conversation) {
    setList((current) => (current.some((c) => c.id === conversation.id) ? current : [conversation, ...current]))
    if (isApiEnabled && !threads[conversation.id]) {
      setThreadStatus('loading')
      setThreadError(null)
    }
    setActiveId(conversation.id)
    return conversation.id
  }

  function openDirect(user) {
    return open({ id: `dm-${user.id}`, type: 'direct', name: user.name, otherUserId: user.id, lastMessage: null })
  }

  function openGroup(activity) {
    return open({
      id: `activity-${activity.id}`,
      type: 'group',
      name: `${activity.title} chat`,
      activityId: activity.id,
      lastMessage: null,
    })
  }

  function openExisting(conversationId) {
    const conversation = list.find((c) => c.id === conversationId)
    return conversation ? open(conversation) : null
  }

  function close() {
    setActiveId(null)
  }

  // Returns { ok } or { ok: false, error }
  async function send(conversationId, text) {
    try {
      const message = isApiEnabled
        ? await conversationsApi.send(conversationId, text)
        : { id: `m${Date.now()}`, senderId: currentUserId, text, createdAt: new Date().toISOString() }
      setThreads((current) => ({ ...current, [conversationId]: [...(current[conversationId] || []), message] }))
      setList((current) => {
        const updated = current.map((c) => (c.id === conversationId ? { ...c, lastMessage: message } : c))
        // Most recent conversation first.
        return [...updated.filter((c) => c.id === conversationId), ...updated.filter((c) => c.id !== conversationId)]
      })
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  }

  const active = list.find((c) => c.id === activeId)

  return {
    conversations: list,
    activeConversation: active ? { ...active, messages: threads[active.id] || [] } : null,
    threadStatus,
    threadError,
    openDirect,
    openGroup,
    openExisting,
    close,
    send,
  }
}

function withLastMessage(conversation) {
  const { messages, ...rest } = conversation
  return { ...rest, lastMessage: messages[messages.length - 1] || null }
}
