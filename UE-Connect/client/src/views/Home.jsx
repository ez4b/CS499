import ActivityCard from '../components/ActivityCard.jsx'
import Icon from '../components/Icon.jsx'
import LoadStatus from '../components/LoadStatus.jsx'
import PersonRow from '../components/PersonRow.jsx'
import { interestCategories } from '../data/mockData.js'
import { getSpots, isEvent, isPast, isThisWeek, sortByDate } from '../utils/helpers.js'

// Personalized home feed: quick access to your plans, suggestions based on your
// interests, what's happening this week, campus events, and people you may know.
function Home({
  activities,
  profile,
  students,
  connectedIds,
  connectionStatusOf,
  getUser,
  pendingId,
  unreadCount,
  onOpenActivity,
  onJoin,
  onNavigate,
  loadStatus,
  loadError,
  onRetry,
}) {
  const me = profile.id
  const isMine = (a) => a.hostId === me || a.participantIds.includes(me)
  const upcoming = sortByDate(activities.filter((a) => a.status === 'active' && !isPast(a)))
  const upNext = upcoming.filter(isMine)
  const hostingCount = upcoming.filter((a) => a.hostId === me).length
  const joinedCount = upcoming.filter((a) => a.participantIds.includes(me)).length

  // Suggestions: open activities in categories that match your interests.
  const likedCategories = new Map()
  for (const interest of profile.interests || []) {
    const category = interestCategories[interest]
    if (category && !likedCategories.has(category)) likedCategories.set(category, interest)
  }
  const suggestions = upcoming
    .filter((a) => !isMine(a) && likedCategories.has(a.category) && getSpots(a).left > 0)
    .slice(0, 3)
  const suggestionIds = new Set(suggestions.map((a) => a.id))
  const thisWeek = upcoming
    .filter((a) => !isEvent(a) && !isMine(a) && isThisWeek(a) && !suggestionIds.has(a.id))
    .slice(0, 3)
  const events = upcoming.filter(isEvent)

  // People you may know: going to the same activities or sharing interests, not connected yet.
  const myActivityIds = new Set(upNext.map((a) => a.id))
  const peopleScores = students
    .filter((s) => connectionStatusOf(s.id) === 'none')
    .map((student) => {
      const together = upcoming.filter(
        (a) => myActivityIds.has(a.id) && (a.hostId === student.id || a.participantIds.includes(student.id)),
      ).length
      const shared = (student.interests || []).filter((i) => (profile.interests || []).includes(i))
      return { student, together, shared, score: together * 3 + shared.length }
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  const firstName = profile.name.split(' ')[0]

  return (
    <div className="view">
      <section className="home-hero">
        <h1>Hi, {firstName}</h1>
        <p className="muted">Here&apos;s what&apos;s happening around campus.</p>
      </section>

      <div className="quick-grid">
        <button type="button" className="quick-card" onClick={() => onNavigate('myActivities', 'hosting')}>
          <strong>{hostingCount}</strong>
          <span>Hosting</span>
        </button>
        <button type="button" className="quick-card" onClick={() => onNavigate('myActivities', 'joined')}>
          <strong>{joinedCount}</strong>
          <span>Joined</span>
        </button>
        <button type="button" className="quick-card" onClick={() => onNavigate('profile')}>
          <strong>{connectedIds.length}</strong>
          <span>Connections</span>
        </button>
        <button type="button" className="quick-card" onClick={() => onNavigate('notifications')}>
          <strong>{unreadCount}</strong>
          <span>Unread</span>
        </button>
      </div>

      <LoadStatus status={loadStatus} error={loadError} onRetry={onRetry}>
        <section className="section">
          <div className="section-heading-row">
            <h2 className="section-heading">Up next for you{upNext.length > 0 && ` (${upNext.length})`}</h2>
            {upNext.length > 0 && (
              <button type="button" className="button-link small" onClick={() => onNavigate('myActivities', 'joined')}>
                See all
              </button>
            )}
          </div>
          {upNext.length === 0 ? (
            <div className="empty-state">
              <p className="muted small">Nothing yet. Activities you join or create show up here.</p>
              <button type="button" className="button button-small" onClick={() => onNavigate('create')}>
                <Icon name="plus" size={16} />
                Create an activity
              </button>
            </div>
          ) : (
            <div className="card-list">
              {upNext.slice(0, 3).map((activity) => (
                <ActivityCard key={activity.id} activity={activity} currentUserId={me} getUser={getUser} onOpen={onOpenActivity} />
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <h2 className="section-heading">Suggested for you</h2>
          {suggestions.length === 0 ? (
            <p className="muted small">
              {likedCategories.size === 0
                ? 'Add interests to your profile to get suggestions.'
                : 'No open activities match your interests right now.'}
            </p>
          ) : (
            <div className="card-list">
              {suggestions.map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  currentUserId={me}
                  getUser={getUser}
                  onOpen={onOpenActivity}
                  reason={`Because you like ${likedCategories.get(activity.category)}`}
                  onJoin={onJoin}
                  isBusy={pendingId === activity.id}
                  showJoin
                />
              ))}
            </div>
          )}
        </section>

        {thisWeek.length > 0 && (
          <section className="section">
            <div className="section-heading-row">
              <h2 className="section-heading">Happening this week</h2>
              <button type="button" className="button-link small" onClick={() => onNavigate('explore', 'activities')}>
                See all
              </button>
            </div>
            <div className="card-list">
              {thisWeek.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} currentUserId={me} getUser={getUser} onOpen={onOpenActivity} />
              ))}
            </div>
          </section>
        )}

        {events.length > 0 && (
          <section className="section">
            <div className="section-heading-row">
              <h2 className="section-heading">Campus events</h2>
              <button type="button" className="button-link small" onClick={() => onNavigate('explore', 'events')}>
                See all
              </button>
            </div>
            <div className="card-list">
              {events.slice(0, 2).map((event) => (
                <ActivityCard
                  key={event.id}
                  activity={event}
                  currentUserId={me}
                  getUser={getUser}
                  onOpen={onOpenActivity}
                  onJoin={onJoin}
                  isBusy={pendingId === event.id}
                  showJoin
                />
              ))}
            </div>
          </section>
        )}
      </LoadStatus>

      {peopleScores.length > 0 && (
        <section className="section">
          <div className="section-heading-row">
            <h2 className="section-heading">People you may know</h2>
            <button type="button" className="button-link small" onClick={() => onNavigate('explore', 'people')}>
              Find people
            </button>
          </div>
          <div className="card list-card">
            {peopleScores.map(({ student, together, shared }) => (
              <PersonRow
                key={student.id}
                person={student}
                meta={
                  together > 0
                    ? `Going to ${together} of your activities`
                    : `Also likes ${shared.slice(0, 2).join(' and ')}`
                }
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default Home
