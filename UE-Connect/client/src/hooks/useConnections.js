import { useEffect, useRef, useState } from 'react'
import { initialConnections, initialNotifications } from '../data/mockData.js'
import { shortName } from '../utils/helpers.js'

const ACCEPT_DELAY_MS = 4000

// SIMULATED connections and notifications (prototype only, not saved in the database).
//
// connections looks like { 6: 'connected', 7: 'incoming', 3: 'pending' }:
//   pending   = you sent a request and are waiting
//   incoming  = they sent you a request
//   connected = you are connected
// To show the whole flow from the Figma prototype, a request you send is
// "accepted" automatically after a few seconds.
export default function useConnections({ onAccepted } = {}) {
  const [connections, setConnections] = useState(initialConnections)
  const [notifications, setNotifications] = useState(initialNotifications)
  const timers = useRef({}) // pending "auto-accept" timers by user id
  const onAcceptedRef = useRef(onAccepted)

  useEffect(() => {
    onAcceptedRef.current = onAccepted
  }, [onAccepted])

  // Stop any waiting timers if the app unmounts.
  useEffect(() => {
    const pending = timers.current
    return () => Object.values(pending).forEach(clearTimeout)
  }, [])

  function setStatus(userId, status) {
    setConnections((current) => {
      const next = { ...current }
      if (status) next[userId] = status
      else delete next[userId]
      return next
    })
  }

  function addNotification(notification) {
    setNotifications((current) => [
      { id: `n${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, time: 'now', read: false, ...notification },
      ...current,
    ])
  }

  // Removes the "X sent you a connect request" notification once it is handled.
  function removeRequestNotification(userId) {
    setNotifications((current) => current.filter((n) => !(n.type === 'request' && n.userId === userId)))
  }

  function statusOf(userId) {
    return connections[userId] || 'none'
  }

  function sendRequest(user) {
    setStatus(user.id, 'pending')
    timers.current[user.id] = setTimeout(() => {
      delete timers.current[user.id]
      setStatus(user.id, 'connected')
      addNotification({
        type: 'accepted',
        userId: user.id,
        text: `${shortName(user.name)} accepted your request. You're now connected.`,
      })
      onAcceptedRef.current?.(user)
    }, ACCEPT_DELAY_MS)
  }

  function cancelRequest(user) {
    clearTimeout(timers.current[user.id])
    delete timers.current[user.id]
    setStatus(user.id, null)
  }

  function acceptRequest(user) {
    setStatus(user.id, 'connected')
    removeRequestNotification(user.id)
  }

  function declineRequest(user) {
    setStatus(user.id, null)
    removeRequestNotification(user.id)
  }

  function removeConnection(user) {
    setStatus(user.id, null)
  }

  function markAllRead() {
    setNotifications((current) => current.map((n) => ({ ...n, read: true })))
  }

  function clearNotifications() {
    setNotifications([])
  }

  return {
    connections,
    notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
    statusOf,
    sendRequest,
    cancelRequest,
    acceptRequest,
    declineRequest,
    removeConnection,
    addNotification,
    markAllRead,
    clearNotifications,
  }
}
