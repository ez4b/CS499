// Small wrapper around fetch for talking to the Express API.
//
// VITE_API_URL is set in client/.env.development (http://localhost:5000/api).
// When it is empty (for example the GitHub Pages build), the app runs in demo
// mode with mock data instead of calling the API.
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const isApiEnabled = API_URL !== ''

// Session token from sign-in, sent with every request as "Authorization: Bearer <token>".
let authToken = null
// Called when the API answers 401 (the session ended), so the app can sign out.
let unauthorizedHandler = null

export function setAuthToken(token) {
  authToken = token
}

export function onUnauthorized(handler) {
  unauthorizedHandler = handler
}

const TIMEOUT_MS = 8000

// Error thrown for failed requests. `details` holds per-field validation errors.
export class ApiError extends Error {
  constructor(message, { status = 0, details } = {}) {
    super(message)
    this.status = status
    this.details = details
  }
}

async function sendOnce(path, { method = 'GET', body } = {}) {
  // Give up if the server does not answer in time.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  //React sends the request
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
  } catch {
    // Network error or timeout: the API is probably not running.
    throw new ApiError('Could not reach the UE Connect API. Make sure the server is running.')
  } finally {
    clearTimeout(timer)
  }

  if (response.status === 401 && !path.startsWith('/auth/')) unauthorizedHandler?.()
  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(data?.error || `Request failed (${response.status}).`, {
      status: response.status,
      details: data?.details,
    })
  }
  return data
}

// GET requests are retried once if the server could not be reached
// (for example while it is restarting). Changes (POST/PATCH/DELETE) are
// never retried automatically, so nothing is saved twice.
export async function request(path, options = {}) {
  const method = options.method || 'GET'
  try {
    return await sendOnce(path, options)
  } catch (err) {
    if (method !== 'GET' || err.status !== 0) throw err
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return sendOnce(path, options)
  }
}
