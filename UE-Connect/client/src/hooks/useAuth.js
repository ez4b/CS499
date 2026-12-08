import { useState } from 'react'
import { authApi } from '../api/authApi.js'
import { isApiEnabled, setApiUser } from '../api/client.js'
import { getDefaultSettings, notificationOptions, privacyOptions, users } from '../data/mockData.js'

// DEMO SIGN-IN - NOT SECURE AUTHENTICATION.
// Signing in looks up a student by UE email (no password). The chosen student's id
// is remembered in localStorage and sent to the API as the X-Demo-User-Id header.
// Real University of Evansville single sign-on would replace this.

const STORAGE_KEY = 'ue-connect-session'
const defaultSettings = () => ({ ...getDefaultSettings(privacyOptions), ...getDefaultSettings(notificationOptions) })

function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (session?.user?.id) {
      setApiUser(session.user.id) // so the first API calls already know who is signed in
      return session
    }
  } catch {
    // Storage blocked or invalid: start signed out.
  }
  return null
}

function writeSession(session) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Not fatal: the session just won't survive a reload.
  }
}

// Demo mode (no API): accounts are the mock students plus any created in this browser.
const localAccounts = [...users]

export default function useAuth() {
  const [session, setSession] = useState(readSession) // { user, settings } or null

  function start(newSession) {
    setApiUser(newSession.user.id)
    writeSession(newSession)
    setSession(newSession)
  }

  // Returns { ok } or { ok: false, error, details }
  async function signIn(email) {
    try {
      if (isApiEnabled) {
        start(await authApi.login(email.trim()))
      } else {
        const user = localAccounts.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
        if (!user) return { ok: false, error: 'No account with this email yet.', details: { email: 'No account with this email yet.' } }
        start({ user, settings: defaultSettings() })
      }
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message, details: err.details }
    }
  }

  async function register(values) {
    try {
      if (isApiEnabled) {
        start(await authApi.register(values))
      } else {
        if (localAccounts.some((u) => u.email.toLowerCase() === values.email.toLowerCase())) {
          return { ok: false, error: 'An account with that email already exists.', details: { email: 'This email already has an account.' } }
        }
        const user = { id: 100 + localAccounts.length, bio: '', ...values }
        localAccounts.push(user)
        start({ user, settings: defaultSettings() })
      }
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message, details: err.details }
    }
  }

  function signOut() {
    if (isApiEnabled) authApi.logout().catch(() => {})
    setApiUser(null)
    writeSession(null)
    setSession(null)
  }

  // Keep the saved session in sync after profile or settings changes.
  function updateSession(changes) {
    setSession((current) => {
      const next = { ...current, ...changes }
      writeSession(next)
      return next
    })
  }

  return { session, signIn, register, signOut, updateSession }
}
