import { useEffect, useState } from 'react'
import { isApiEnabled } from '../api/client.js'
import { eventsApi } from '../api/eventsApi.js'
import { campusEvents as mockEvents } from '../data/mockData.js'
import { isPast } from '../utils/helpers.js'

// Upcoming campus events and the signed-in student's "Interested" marks.
// API mode: GET /api/events and POST/DELETE /api/events/:id/interest (SQLite).
// Demo mode: sample events in React state.
export default function useEvents() {
  const [events, setEvents] = useState(isApiEnabled ? [] : mockEvents)

  useEffect(() => {
    if (!isApiEnabled) return
    let ignore = false
    eventsApi
      .getUpcoming()
      .then((data) => {
        if (!ignore) setEvents(data)
      })
      .catch(() => {}) // events are optional on screen; the list just stays empty
    return () => {
      ignore = true
    }
  }, [])

  // Returns { ok, event } or { ok: false, error }
  async function toggleInterest(event) {
    try {
      const updated = isApiEnabled
        ? await (event.interested ? eventsApi.removeInterested(event.id) : eventsApi.markInterested(event.id))
        : { ...event, interested: !event.interested, interestedCount: event.interestedCount + (event.interested ? -1 : 1) }
      setEvents((current) => current.map((e) => (e.id === updated.id ? updated : e)))
      return { ok: true, event: updated }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  }

  return { events: events.filter((event) => !isPast(event)), toggleInterest }
}
