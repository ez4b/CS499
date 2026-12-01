import { useEffect, useRef, useState } from 'react'
import { isApiEnabled } from '../api/client.js'
import { connectionsApi } from '../api/connectionsApi.js'
import { initialConnections } from '../data/mockData.js'

const REFRESH_MS = 15000
const DEMO_ACCEPT_MS = 4000

// Connections between students: { [userId]: 'connected' | 'pending' | 'incoming' }.
//
// API mode: stored in SQLite (connections table). Another student accepts by signing
// in as themselves; the list refreshes every few seconds to pick that up.
// Demo mode: kept in React state, and a request you send is "accepted" automatically
// after a few seconds so the Figma flow can be shown without a server.
//
// Every action returns { ok } or { ok: false, error }.
export default function useConnections(currentUserId, { onDemoAccepted } = {}) {
  const [statuses, setStatuses] = useState(() =>
    isApiEnabled ? {} : currentUserId === 1 ? { ...initialConnections } : {},
  )
  const timers = useRef({})
  const onAcceptedRef = useRef(onDemoAccepted)

  useEffect(() => {
    onAcceptedRef.current = onDemoAccepted
  }, [onDemoAccepted])

  // API mode: load now and refresh regularly.
  useEffect(() => {
    if (!isApiEnabled) return
    let ignore = false
    const load = () =>
      connectionsApi
        .getAll()
        .then((list) => {
          if (!ignore) setStatuses(Object.fromEntries(list.map((c) => [c.userId, c.status])))
        })
        .catch(() => {})
    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      ignore = true
      clearInterval(timer)
    }
  }, [])

  // Demo mode: stop waiting timers on unmount.
  useEffect(() => {
    const pending = timers.current
    return () => Object.values(pending).forEach(clearTimeout)
  }, [])

  function setStatus(userId, status) {
    setStatuses((current) => {
      const next = { ...current }
      if (status && status !== 'none') next[userId] = status
      else delete next[userId]
      return next
    })
  }

  async function run(userId, apiCall, demoStatus) {
    try {
      if (isApiEnabled) {
        const result = await apiCall()
        setStatus(userId, result.status)
      } else {
        setStatus(userId, demoStatus)
      }
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  }

  function statusOf(userId) {
    return statuses[userId] || 'none'
  }

  async function sendRequest(user) {
    const result = await run(user.id, () => connectionsApi.send(user.id), 'pending')
    if (result.ok && !isApiEnabled) {
      timers.current[user.id] = setTimeout(() => {
        delete timers.current[user.id]
        setStatus(user.id, 'connected')
        onAcceptedRef.current?.(user)
      }, DEMO_ACCEPT_MS)
    }
    return result
  }

  function clearTimer(userId) {
    clearTimeout(timers.current[userId])
    delete timers.current[userId]
  }

  function cancelRequest(user) {
    clearTimer(user.id)
    return run(user.id, () => connectionsApi.remove(user.id), 'none')
  }

  function acceptRequest(user) {
    return run(user.id, () => connectionsApi.accept(user.id), 'connected')
  }

  function declineRequest(user) {
    return run(user.id, () => connectionsApi.remove(user.id), 'none')
  }

  function removeConnection(user) {
    return run(user.id, () => connectionsApi.remove(user.id), 'none')
  }

  const idsWith = (status) =>
    Object.entries(statuses)
      .filter(([, value]) => value === status)
      .map(([id]) => Number(id))

  return {
    statusOf,
    connectedIds: idsWith('connected'),
    incomingIds: idsWith('incoming'),
    pendingIds: idsWith('pending'),
    sendRequest,
    cancelRequest,
    acceptRequest,
    declineRequest,
    removeConnection,
  }
}
