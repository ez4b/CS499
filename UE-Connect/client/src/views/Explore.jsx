import { useState } from 'react'
import ActivityCard from '../components/ActivityCard.jsx'
import CampusMap from '../components/CampusMap.jsx'
import EmptyState from '../components/EmptyState.jsx'
import EventCard from '../components/EventCard.jsx'
import FilterChips from '../components/FilterChips.jsx'
import Icon from '../components/Icon.jsx'
import LoadStatus from '../components/LoadStatus.jsx'
import PersonRow from '../components/PersonRow.jsx'
import SearchBar from '../components/SearchBar.jsx'
import { activityCategories, campusLocations } from '../data/mockData.js'
import { isPast, isThisWeek, matchesSearch, sortByDate } from '../utils/helpers.js'

const CATEGORY_FILTERS = ['All', ...activityCategories]

// Explore (the home screen in the Figma prototype):
// search, category chips, "Up next for you", and "N activities this week".
// Campus events and a simple campus map are kept from Milestone 2.
function Explore({
  activities,
  events,
  students,
  currentUser,
  getUser,
  interestedEventIds,
  pendingId,
  onOpenActivity,
  onOpenEvent,
  onJoin,
  loadStatus,
  loadError,
  onRetry,
}) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [upNextOpen, setUpNextOpen] = useState(true)
  const [expandedId, setExpandedId] = useState(null)
  const [mode, setMode] = useState('list') // "list" or "map"
  const [selectedLocationId, setSelectedLocationId] = useState(null)

  const me = currentUser.id
  const isMine = (a) => a.hostId === me || a.participantIds.includes(me)
  const upcoming = sortByDate(activities.filter((a) => a.status === 'active' && !isPast(a)))
  const matchesFilters = (a) => (category === 'All' || a.category === category) && matchesSearch(a, search)

  const upNext = upcoming.filter((a) => isMine(a) && matchesSearch(a, search))
  const others = upcoming.filter((a) => !isMine(a) && matchesFilters(a))
  const thisWeek = others.filter(isThisWeek)
  const later = others.filter((a) => !isThisWeek(a))
  const showEvents = category === 'All'
  const upcomingEvents = sortByDate(events.filter((e) => !isPast(e) && matchesSearch(e, search)))

  // "Search activities or people": also look for students by name or major.
  const query = search.trim().toLowerCase()
  const matchingPeople = query
    ? students.filter((s) => `${s.name} ${s.major}`.toLowerCase().includes(query))
    : []

  const weekHeading = `${thisWeek.length} ${upNext.length > 0 ? 'more ' : ''}${
    thisWeek.length === 1 ? 'activity' : 'activities'
  } this week`

  function toggleExpanded(id) {
    setExpandedId((current) => (current === id ? null : id))
  }

  function renderActivity(activity, expandable = true) {
    return (
      <ActivityCard
        key={activity.id}
        activity={activity}
        currentUserId={me}
        getUser={getUser}
        onOpen={onOpenActivity}
        expandable={expandable}
        expanded={expandedId === activity.id}
        onToggle={toggleExpanded}
        onJoin={onJoin}
        isBusy={pendingId === activity.id}
      />
    )
  }

  // Map mode: count what is happening at each campus spot.
  const counts = {}
  for (const location of campusLocations) {
    counts[location.name] = [...upcoming, ...upcomingEvents].filter((item) =>
      item.location.includes(location.name),
    ).length
  }
  const selectedLocation = campusLocations.find((l) => l.id === selectedLocationId)
  const activitiesHere = selectedLocation ? upcoming.filter((a) => a.location.includes(selectedLocation.name)) : []
  const eventsHere = selectedLocation ? upcomingEvents.filter((e) => e.location.includes(selectedLocation.name)) : []

  return (
    <div className="view">
      <SearchBar value={search} onChange={setSearch} placeholder="Search activities or people" />
      <FilterChips
        options={CATEGORY_FILTERS}
        selected={category}
        onChange={setCategory}
        label="Filter by category"
        withIcons
      />

      <LoadStatus status={loadStatus} error={loadError} onRetry={onRetry}>
        {matchingPeople.length > 0 && (
          <section className="section">
            <h2 className="section-heading">People</h2>
            <div className="card list-card">
              {matchingPeople.map((student) => (
                <PersonRow key={student.id} person={student} />
              ))}
            </div>
          </section>
        )}

        <section className="section">
          <button
            type="button"
            className="section-toggle"
            onClick={() => setUpNextOpen(!upNextOpen)}
            aria-expanded={upNextOpen}
          >
            <span className="section-heading">
              Up next for you{upNext.length > 0 && ` (${upNext.length})`}
            </span>
            <Icon name={upNextOpen ? 'chevronUp' : 'chevronDown'} size={20} />
          </button>
          {upNextOpen &&
            (upNext.length === 0 ? (
              <p className="muted small">Nothing yet. Activities you join or create show up here.</p>
            ) : (
              <div className="card-list">{upNext.map((activity) => renderActivity(activity, false))}</div>
            ))}
        </section>

        <section className="section">
          <div className="section-heading-row">
            <h2 className="section-heading">{weekHeading}</h2>
            <div className="view-toggle" role="group" aria-label="View as">
              <button
                type="button"
                className={mode === 'list' ? 'active' : ''}
                aria-pressed={mode === 'list'}
                onClick={() => setMode('list')}
              >
                <Icon name="list" size={16} /> List
              </button>
              <button
                type="button"
                className={mode === 'map' ? 'active' : ''}
                aria-pressed={mode === 'map'}
                onClick={() => setMode('map')}
              >
                <Icon name="map" size={16} /> Map
              </button>
            </div>
          </div>

          {mode === 'list' ? (
            thisWeek.length === 0 ? (
              <EmptyState
                title="No activities found"
                message="Try another search or category, or create your own!"
              />
            ) : (
              <div className="card-list">{thisWeek.map((activity) => renderActivity(activity))}</div>
            )
          ) : (
            <div className="map-layout">
              <CampusMap
                locations={campusLocations}
                itemCounts={counts}
                selectedId={selectedLocationId}
                onSelect={setSelectedLocationId}
              />
              <p className="hint-text">Simplified campus map (not to scale). Tap a spot to see what&apos;s there.</p>
              {selectedLocation && (
                <div className="card-list">
                  <h3 className="list-label">{selectedLocation.name}</h3>
                  {activitiesHere.length === 0 && eventsHere.length === 0 && (
                    <p className="muted small">Nothing planned here yet.</p>
                  )}
                  {activitiesHere.map((activity) => renderActivity(activity, false))}
                  {eventsHere.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      isInterested={interestedEventIds.includes(event.id)}
                      onOpen={onOpenEvent}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {mode === 'list' && later.length > 0 && (
          <section className="section">
            <h2 className="section-heading">Coming up later</h2>
            <div className="card-list">{later.map((activity) => renderActivity(activity))}</div>
          </section>
        )}

        {mode === 'list' && showEvents && upcomingEvents.length > 0 && (
          <section className="section">
            <h2 className="section-heading">Campus events</h2>
            <p className="muted small section-note">Sample events for the prototype, not an official UE calendar.</p>
            <div className="card-list">
              {upcomingEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isInterested={interestedEventIds.includes(event.id)}
                  onOpen={onOpenEvent}
                />
              ))}
            </div>
          </section>
        )}
      </LoadStatus>
    </div>
  )
}

export default Explore
