import { useEffect, useRef, useState } from 'react'
import { isApiEnabled } from '../api/client.js'
import { usersApi } from '../api/usersApi.js'

// The signed-in student's profile and settings.
// API mode: saved with PATCH /api/users/me and /api/users/me/settings (SQLite).
// Demo mode: kept in React state and the browser session.
export default function useAccount(session, { onSessionChange, onInvalidSession }) {
  const [profile, setProfile] = useState(session.user)
  const [settings, setSettings] = useState(session.settings)
  const onInvalidRef = useRef(onInvalidSession)

  useEffect(() => {
    onInvalidRef.current = onInvalidSession
  }, [onInvalidSession])

  // Refresh from the server once (picks up changes made elsewhere).
  useEffect(() => {
    if (!isApiEnabled) return
    const request = { active: true } // ignore the answer if this effect was cleaned up
    usersApi
      .getMe()
      .then((data) => {
        if (!request.active) return
        setProfile(data.user)
        setSettings(data.settings)
      })
      .catch((err) => {
        // 401 = this account no longer exists (for example after "npm run db:reset").
        if (request.active && err.status === 401) onInvalidRef.current?.()
      })
    return () => {
      request.active = false
    }
  }, []) // once per signed-in student (App remounts this hook when the student changes)

  async function saveProfile(changes) {
    try {
      const updated = isApiEnabled ? await usersApi.updateMe(changes) : { ...profile, ...changes }
      setProfile(updated)
      onSessionChange?.({ user: updated })
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message, details: err.details }
    }
  }

  // Flips one setting right away, then saves it (and undoes the flip if saving fails).
  async function toggleSetting(key) {
    const previous = settings
    const next = { ...settings, [key]: !settings[key] }
    setSettings(next)
    try {
      const saved = isApiEnabled ? await usersApi.updateSettings({ [key]: next[key] }) : next
      setSettings(saved)
      onSessionChange?.({ settings: saved })
      return { ok: true }
    } catch (err) {
      setSettings(previous)
      return { ok: false, error: err.message }
    }
  }

  return { profile, settings, saveProfile, toggleSetting }
}
