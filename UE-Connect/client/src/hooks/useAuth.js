import { useEffect, useState } from 'react'
import { authApi } from '../api/authApi.js'
import { isApiEnabled, onUnauthorized, setAuthToken } from '../api/client.js'
import { DEMO_PASSWORD, getDefaultSettings, notificationOptions, privacyOptions, users } from '../data/mockData.js'

// Sign in, sign up, and sign out.
// API mode: the server checks the password against a bcrypt hash and returns a
// session token. The token is kept in localStorage and sent with every request.
// Demo mode (GitHub Pages, no server): sample accounts checked in the browser.

const STORAGE_KEY = 'ue-connect-session'
const defaultSettings = () => ({ ...getDefaultSettings(privacyOptions), ...getDefaultSettings(notificationOptions) })

function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (session?.user?.id) {
      setAuthToken(session.token) // so the first API calls are already signed in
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

// Demo mode only: sample students (all use DEMO_PASSWORD) plus accounts created in this tab.
const localAccounts = users.map((user) => ({ ...user, password: DEMO_PASSWORD }))

const failed = (err) => ({ ok: false, error: err.message, details: err.details })

export default function useAuth() {
  const [session, setSession] = useState(readSession) // { token, user, settings } or null
  const [notice, setNotice] = useState('')

  function start(newSession) {
    setAuthToken(newSession.token)
    writeSession(newSession)
    setNotice('')
    setSession(newSession)
  }

  function end(message) {
    setAuthToken(null)
    writeSession(null)
    setNotice(message)
    setSession(null)
  }

  // If the server says the session is no longer valid, go back to the sign-in screen.
  useEffect(() => {
    onUnauthorized(() => {
      setAuthToken(null)
      writeSession(null)
      setNotice('Your session ended. Please sign in again.')
      setSession(null)
    })
    return () => onUnauthorized(null)
  }, [])

  // Each returns { ok } or { ok: false, error, details }
  async function signIn(email, password) {
    try {
      if (isApiEnabled) {
        start(await authApi.login(email.trim(), password))
      } else {
        const user = localAccounts.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
        if (!user || user.password !== password) return failed(new Error('Incorrect email or password.'))
        const publicUser = { ...user }
        delete publicUser.password
        start({ token: 'demo', user: publicUser, settings: defaultSettings() })
      }
      return { ok: true }
    } catch (err) {
      return failed(err)
    }
  }

  async function register(values) {
    try {
      if (isApiEnabled) {
        start(await authApi.register(values))
      } else {
        if (localAccounts.some((u) => u.email.toLowerCase() === values.email.toLowerCase())) {
          return failed(Object.assign(new Error('An account with that email already exists.'), {
            details: { email: 'This email already has an account.' },
          }))
        }
        const { password, ...profile } = values
        const user = { id: 100 + localAccounts.length, bio: '', ...profile }
        localAccounts.push({ ...user, password })
        start({ token: 'demo', user, settings: defaultSettings() })
      }
      return { ok: true }
    } catch (err) {
      return failed(err)
    }
  }

  function signOut() {
    // Ends the session on the server (the request is sent before the token is cleared).
    if (isApiEnabled) authApi.logout().catch(() => {})
    end('You signed out.')
  }

  // Keep the saved session in sync after profile or settings changes.
  function updateSession(changes) {
    setSession((current) => {
      const next = { ...current, ...changes }
      writeSession(next)
      return next
    })
  }

  return { session, notice, signIn, register, signOut, updateSession }
}
