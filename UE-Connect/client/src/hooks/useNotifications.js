import { useEffect, useState } from 'react'
import { isApiEnabled } from '../api/client.js'
import { notificationsApi } from '../api/notificationsApi.js'
import { initialNotifications } from '../data/mockData.js'

const REFRESH_MS = 10000

// Notifications with read / unread state.
// API mode: created by the server (someone joins your activity, a host changes or
// cancels an activity you joined, messages, connect requests) and stored in SQLite.
// The list refreshes every few seconds.
// Demo mode: kept in React state; the app adds local notifications with addLocal().
export default function useNotifications(currentUserId) {
  const [notifications, setNotifications] = useState(() =>
    isApiEnabled ? [] : currentUserId === 1 ? initialNotifications : [],
  )

  useEffect(() => {
    if (!isApiEnabled) return
    let ignore = false
    const load = () =>
      notificationsApi
        .getAll()
        .then((data) => {
          if (!ignore) setNotifications(data.notifications)
        })
        .catch(() => {})
    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      ignore = true
      clearInterval(timer)
    }
  }, [])

  // Applies a change locally right away; in API mode the server's list replaces it.
  async function apply(localChange, apiCall) {
    setNotifications(localChange)
    if (!isApiEnabled) return
    try {
      const data = await apiCall()
      setNotifications(data.notifications)
    } catch {
      // The next refresh will correct the list.
    }
  }

  function markRead(id, read = true) {
    return apply(
      (current) => current.map((n) => (n.id === id ? { ...n, read } : n)),
      () => notificationsApi.setRead(id, read),
    )
  }

  function markAllRead() {
    return apply(
      (current) => current.map((n) => ({ ...n, read: true })),
      () => notificationsApi.markAllRead(),
    )
  }

  function clearAll() {
    return apply(() => [], () => notificationsApi.clearAll())
  }

  // Demo mode only: in API mode the server creates notifications.
  function addLocal(notification) {
    if (isApiEnabled) return
    setNotifications((current) => [
      {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        read: false,
        createdAt: new Date().toISOString(),
        actorId: null,
        activityId: null,
        ...notification,
      },
      ...current,
    ])
  }

  return {
    notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
    markRead,
    markAllRead,
    clearAll,
    addLocal,
  }
}
