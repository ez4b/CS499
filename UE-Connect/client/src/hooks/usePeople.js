import { useEffect, useState } from 'react'
import { isApiEnabled } from '../api/client.js'
import { usersApi } from '../api/usersApi.js'
import { users as mockUsers } from '../data/mockData.js'

const REFRESH_MS = 30000

// Student directory for People search, suggestions, and profiles.
// API mode: GET /api/users (hides students who turned off "Show profile in discovery"
// and hides interests when a student made them private).
export default function usePeople() {
  const [directory, setDirectory] = useState(isApiEnabled ? [] : mockUsers)

  useEffect(() => {
    if (!isApiEnabled) return
    let ignore = false
    const load = () =>
      usersApi
        .getDirectory()
        .then((data) => {
          if (!ignore) setDirectory(data)
        })
        .catch(() => {}) // keep the last list if a refresh fails
    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      ignore = true
      clearInterval(timer)
    }
  }, [])

  const byId = Object.fromEntries(directory.map((person) => [person.id, person]))
  return { directory, byId }
}
