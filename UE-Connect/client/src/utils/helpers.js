// Small helper functions shared by several components.

// Turns a Date into a "YYYY-MM-DD" string using the local time zone.
export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Returns the date that is `offset` days from today, as "YYYY-MM-DD".
// The mock data uses this so the sample activities always look upcoming.
export function daysFromToday(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return toISODate(date)
}

// "2026-11-09" -> "Today", "Tomorrow", or "Mon, Nov 9"
export function formatDate(isoDate) {
  if (isoDate === daysFromToday(0)) return 'Today'
  if (isoDate === daysFromToday(1)) return 'Tomorrow'
  if (isoDate === daysFromToday(-1)) return 'Yesterday'

  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

// "19:00" -> "7:00 PM"
export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const displayHour = hours % 12 === 0 ? 12 : hours % 12
  return `${displayHour}:${String(minutes).padStart(2, '0')} ${suffix}`
}

// An activity or event is "past" once its day is over.
export function isPast(item) {
  return item.date < daysFromToday(0)
}

// Sorts items with a date and time from soonest to latest.
export function sortByDate(items) {
  return [...items].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`),
  )
}

// The host counts as one of the people going.
export function getSpots(activity) {
  const going = activity.participantIds.length + 1
  return {
    going,
    max: activity.maxParticipants,
    left: Math.max(activity.maxParticipants - going, 0),
  }
}

// Splits the user's activities into the three My Activities tabs.
// Past = finished or canceled activities the user was part of, newest first.
export function groupMyActivities(activities, userId) {
  const isUpcoming = (activity) => activity.status === 'active' && !isPast(activity)
  const isHost = (activity) => activity.hostId === userId
  const isParticipant = (activity) => activity.participantIds.includes(userId)

  return {
    hosting: sortByDate(activities.filter((a) => isHost(a) && isUpcoming(a))),
    joined: sortByDate(activities.filter((a) => isParticipant(a) && isUpcoming(a))),
    past: sortByDate(activities.filter((a) => (isHost(a) || isParticipant(a)) && !isUpcoming(a))).reverse(),
  }
}

// Case-insensitive search across the main text fields of an activity or event.
export function matchesSearch(item, searchText) {
  const query = searchText.trim().toLowerCase()
  if (!query) return true

  return [item.title, item.location, item.category, item.description]
    .filter(Boolean)
    .some((field) => field.toLowerCase().includes(query))
}

// "Emma Rodriguez" -> "ER"
export function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase())
    .slice(0, 2)
    .join('')
}

// "Emma Rodriguez" -> "Emma R."
export function shortName(name) {
  const [first, last] = name.split(' ')
  return last ? `${first} ${last[0]}.` : first
}

// Current time as "4:20 PM", used for new mock messages.
export function currentTimeLabel() {
  return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
