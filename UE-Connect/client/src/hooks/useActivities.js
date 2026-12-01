import { useEffect, useRef, useState } from 'react'
import { activitiesApi } from '../api/activitiesApi.js'
import { isApiEnabled } from '../api/client.js'
import { activities as mockActivities } from '../data/mockData.js'
import { getSpots, isPast } from '../utils/helpers.js'

// The API sends { host: {...}, participants: [{...}] }. The components were built
// around hostId / participantIds, so convert to that shape.
function fromApi(activity) {
  return {
    id: activity.id,
    title: activity.title,
    category: activity.category,
    date: activity.date,
    time: activity.time,
    location: activity.location,
    description: activity.description,
    maxParticipants: activity.maxParticipants,
    status: activity.status,
    hostId: activity.host.id,
    participantIds: activity.participants.map((person) => person.id),
    // When each participant joined, for "Joined 5 min ago" on Manage activity.
    joinedAt: Object.fromEntries(activity.participants.map((person) => [person.id, person.joinedAt])),
  }
}

// Collects every host and participant so names can be shown for database users.
function peopleFrom(apiActivities) {
  const people = {}
  for (const activity of apiActivities) {
    people[activity.host.id] = activity.host
    for (const person of activity.participants) people[person.id] = person
  }
  return people
}

const ok = (activity) => ({ ok: true, activity })
const fail = (error, details) => ({ ok: false, error, details })

// Holds the list of activities and the actions the UI needs.
//
// API mode (VITE_API_URL is set): data is loaded from and saved to the Express
// API, which stores it in SQLite.
// Demo mode (no API URL, e.g. GitHub Pages): uses mock data in React state.
// Changes are not saved anywhere and reset on reload.
//
// Every action returns { ok: true, activity } or { ok: false, error, details }.
export default function useActivities(currentUserId) {
  const [activities, setActivities] = useState(isApiEnabled ? [] : mockActivities)
  const [people, setPeople] = useState({})
  const [status, setStatus] = useState(isApiEnabled ? 'loading' : 'ready')
  const [error, setError] = useState(null)
  const [pendingId, setPendingId] = useState(null) // activity with a request in progress

  // Latest list for demo-mode actions that run later (e.g. an "Undo" button).
  const latestActivities = useRef(activities)
  useEffect(() => {
    latestActivities.current = activities
  }, [activities])

  // ---------- Loading ----------
  // Changing reloadCount makes the effect below load the list again.
  const [reloadCount, setReloadCount] = useState(0)

  // GET /api/activities when the app starts and whenever "Try Again" is pressed.
  useEffect(() => {
    if (!isApiEnabled) return
    let ignore = false // skip the result if the effect was cleaned up meanwhile

    activitiesApi
      .getAll()
      .then((data) => {
        if (ignore) return
        setPeople((current) => ({ ...current, ...peopleFrom(data) }))
        setActivities(data.map(fromApi))
        setError(null)
        setStatus('ready')
      })
      .catch((err) => {
        if (ignore) return
        setError(err.message)
        setStatus('error')
      })

    return () => {
      ignore = true
    }
  }, [reloadCount])

  // Quietly refresh every 30 seconds so joins by other students show up.
  useEffect(() => {
    if (!isApiEnabled) return
    const timer = setInterval(() => {
      activitiesApi
        .getAll()
        .then((data) => {
          setPeople((current) => ({ ...current, ...peopleFrom(data) }))
          setActivities(data.map(fromApi))
        })
        .catch(() => {}) // keep showing the last list
    }, 30000)
    return () => clearInterval(timer)
  }, [])

  function reloadActivities() {
    setStatus('loading')
    setError(null)
    setReloadCount((count) => count + 1)
  }

  // Adds or replaces one activity in state with the server's latest version.
  function saveToState(apiActivity) {
    const activity = fromApi(apiActivity)
    setPeople((current) => ({ ...current, ...peopleFrom([apiActivity]) }))
    setActivities((current) =>
      current.some((item) => item.id === activity.id)
        ? current.map((item) => (item.id === activity.id ? activity : item))
        : [activity, ...current],
    )
    return activity
  }

  // Re-reads one activity (used when Activity Details opens).
  async function refreshActivity(activityId) {
    if (!isApiEnabled) return
    try {
      saveToState(await activitiesApi.getById(activityId))
    } catch {
      // The list already has this activity; a failed refresh is not worth an error message.
    }
  }

  // Runs one API call, updates state with the result, and reports success or failure.
  async function runApiAction(activityId, apiCall) {
    setPendingId(activityId)
    try {
      return ok(saveToState(await apiCall()))
    } catch (err) {
      // Someone else may have changed it (e.g. it filled up), so show the latest version.
      if (activityId && err.status === 409) refreshActivity(activityId)
      return fail(err.message, err.details)
    } finally {
      setPendingId(null)
    }
  }

  // ---------- Demo mode helpers (no server) ----------
  function findActivity(activityId) {
    return latestActivities.current.find((activity) => activity.id === activityId)
  }

  function replaceInDemo(activityId, changes) {
    const updated = { ...findActivity(activityId), ...changes }
    setActivities((current) => current.map((item) => (item.id === activityId ? updated : item)))
    return ok(updated)
  }

  // ---------- Actions ----------
  function joinActivity(activityId) {
    if (isApiEnabled) return runApiAction(activityId, () => activitiesApi.join(activityId))

    const activity = findActivity(activityId)
    if (activity.status !== 'active') return fail('This activity was canceled.')
    if (isPast(activity)) return fail('This activity has already happened.')
    if (activity.hostId === currentUserId) return fail('You are the host of this activity.')
    if (activity.participantIds.includes(currentUserId)) return fail('You already joined this activity.')
    if (getSpots(activity).left === 0) return fail('This activity is full.')
    return replaceInDemo(activityId, {
      participantIds: [...activity.participantIds, currentUserId],
      joinedAt: { ...activity.joinedAt, [currentUserId]: new Date().toISOString() },
    })
  }

  function leaveActivity(activityId) {
    if (isApiEnabled) return runApiAction(activityId, () => activitiesApi.leave(activityId))

    const activity = findActivity(activityId)
    if (!activity.participantIds.includes(currentUserId)) return fail('You have not joined this activity.')
    return replaceInDemo(activityId, {
      participantIds: activity.participantIds.filter((id) => id !== currentUserId),
    })
  }

  function createActivity(formValues) {
    if (isApiEnabled) return runApiAction(null, () => activitiesApi.create(formValues))

    const newActivity = {
      id: `demo-${Date.now()}`,
      ...formValues,
      hostId: currentUserId,
      participantIds: [],
      status: 'active',
    }
    setActivities((current) => [newActivity, ...current])
    return ok(newActivity)
  }

  function editActivity(activityId, formValues) {
    if (isApiEnabled) return runApiAction(activityId, () => activitiesApi.update(activityId, formValues))
    return replaceInDemo(activityId, formValues)
  }

  function cancelActivity(activityId) {
    if (isApiEnabled) return runApiAction(activityId, () => activitiesApi.cancel(activityId))
    return replaceInDemo(activityId, { status: 'canceled' })
  }

  return {
    activities,
    people,
    status,
    error,
    pendingId,
    reloadActivities,
    refreshActivity,
    joinActivity,
    leaveActivity,
    createActivity,
    editActivity,
    cancelActivity,
  }
}
