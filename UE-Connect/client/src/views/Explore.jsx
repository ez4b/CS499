import { useState } from 'react'
import ActivityCard from '../components/ActivityCard.jsx'
import CampusMap from '../components/CampusMap.jsx'
import EmptyState from '../components/EmptyState.jsx'
import FilterChips from '../components/FilterChips.jsx'
import Icon from '../components/Icon.jsx'
import LoadStatus from '../components/LoadStatus.jsx'
import PersonRow from '../components/PersonRow.jsx'
import SearchBar from '../components/SearchBar.jsx'
import Tabs from '../components/Tabs.jsx'
import { activityCategories, campusLocations } from '../data/mockData.js'
import { isEvent, isPast, isThisWeek, matchesSearch, personSubtitle, sortByDate } from '../utils/helpers.js'

// Campus events have their own tab, so the Event category isn't a filter here.
const CATEGORY_FILTERS = ['All', ...activityCategories.filter((category) => category !== 'Event')]
const PEOPLE_FILTERS = ['Everyone', 'Connections', 'Requests']
const TABS = [
  { id: 'activities', label: 'Activities' },
  { id: 'events', label: 'Events' },
  { id: 'map', label: 'Map' },
  { id: 'people', label: 'People' },
]
const PLACEHOLDER = {
  activities: 'Search activities or people',
  events: 'Search campus events',
  map: 'Search activities or events',
  people: 'Search students by name, major, or interest',
}

// Explore: Activities (Figma feed with chips, Up next, and expandable rows),
// campus Events, a campus Map, and People search with Connect buttons.
function Explore({
  activeTab,
  onTabChange,
  activities,
  students,
  currentUser,
  getUser,
  connectionStatusOf,
  pendingId,
  onOpenActivity,
  onJoin,
  loadStatus,
  loadError,
  onRetry,
}) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [peopleFilter, setPeopleFilter] = useState('Everyone')
  const [upNextOpen, setUpNextOpen] = useState(true)
  const [expandedId, setExpandedId] = useState(null)
  const [selectedLocationId, setSelectedLocationId] = useState(null)

  const me = currentUser.id
  const isMine = (a) => a.hostId === me || a.participantIds.includes(me)
  const upcoming = sortByDate(activities.filter((a) => a.status === 'active' && !isPast(a)))
  const upcomingEvents = upcoming.filter((a) => isEvent(a) && matchesSearch(a, search))
  const query = search.trim().toLowerCase()

  const matchesPerson = (s) =>
    !query || `${s.name} ${s.major} ${(s.interests || []).join(' ')}`.toLowerCase().includes(query)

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
        onToggle={(id) => setExpandedId((current) => (current === id ? null : id))}
        onJoin={onJoin}
        isBusy={pendingId === activity.id}
      />
    )
  }

  function renderEvent(event) {
    return (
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
    )
  }

  function activitiesTab() {
    const matchesFilters = (a) => (category === 'All' || a.category === category) && matchesSearch(a, search)
    const upNext = upcoming.filter((a) => isMine(a) && matchesSearch(a, search))
    const others = upcoming.filter((a) => !isEvent(a) && !isMine(a) && matchesFilters(a))
    const thisWeek = others.filter(isThisWeek)
    const later = others.filter((a) => !isThisWeek(a))
    const people = query ? students.filter(matchesPerson).slice(0, 4) : []
    const heading = `${thisWeek.length} ${upNext.length > 0 ? 'more ' : ''}${thisWeek.length === 1 ? 'activity' : 'activities'} this week`

    return (
      <>
        <FilterChips options={CATEGORY_FILTERS} selected={category} onChange={setCategory} label="Filter by category" withIcons />
        <LoadStatus status={loadStatus} error={loadError} onRetry={onRetry}>
          {people.length > 0 && (
            <section className="section">
              <div className="section-heading-row">
                <h2 className="section-heading">People</h2>
                <button type="button" className="button-link small" onClick={() => onTabChange('people')}>
                  See all
                </button>
              </div>
              <div className="card list-card">
                {people.map((student) => (
                  <PersonRow key={student.id} person={student} />
                ))}
              </div>
            </section>
          )}

          <section className="section">
            <button type="button" className="section-toggle" onClick={() => setUpNextOpen(!upNextOpen)} aria-expanded={upNextOpen}>
              <span className="section-heading">Up next for you{upNext.length > 0 && ` (${upNext.length})`}</span>
              <Icon name={upNextOpen ? 'chevronUp' : 'chevronDown'} size={20} />
            </button>
            {upNextOpen &&
              (upNext.length === 0 ? (
                <p className="muted small">Nothing yet. Activities you join or create show up here.</p>
              ) : (
                <div className="card-list">{upNext.map((a) => renderActivity(a, false))}</div>
              ))}
          </section>

          <section className="section">
            <h2 className="section-heading">{heading}</h2>
            {thisWeek.length === 0 ? (
              <EmptyState title="No activities found" message="Try another search or category, or create your own!" />
            ) : (
              <div className="card-list">{thisWeek.map((a) => renderActivity(a))}</div>
            )}
          </section>

          {later.length > 0 && (
            <section className="section">
              <h2 className="section-heading">Coming up later</h2>
              <div className="card-list">{later.map((a) => renderActivity(a))}</div>
            </section>
          )}
        </LoadStatus>
      </>
    )
  }

  function eventsTab() {
    return (
      <section className="section">
        <p className="muted small">
          Campus events posted on UE Connect. Tap I&apos;m interested to save one; post your own with the Event category.
        </p>
        {upcomingEvents.length === 0 ? (
          <EmptyState title="No events match your search" />
        ) : (
          <div className="card-list">{upcomingEvents.map(renderEvent)}</div>
        )}
      </section>
    )
  }

  function mapTab() {
    const mapActivities = upcoming.filter((a) => matchesSearch(a, search))
    const counts = {}
    for (const location of campusLocations) {
      counts[location.name] = mapActivities.filter((item) => item.location.includes(location.name)).length
    }
    const selected = campusLocations.find((l) => l.id === selectedLocationId)
    const activitiesHere = selected ? mapActivities.filter((a) => a.location.includes(selected.name)) : []

    return (
      <section className="map-layout">
        <CampusMap locations={campusLocations} itemCounts={counts} selectedId={selectedLocationId} onSelect={setSelectedLocationId} />
        <p className="hint-text">Simplified campus map (not to scale). Tap a spot to see what&apos;s there.</p>
        {selected && (
          <div className="card-list">
            <h3 className="list-label">{selected.name}</h3>
            {activitiesHere.length === 0 && <p className="muted small">Nothing planned here yet.</p>}
            {activitiesHere.map((a) => (isEvent(a) ? renderEvent(a) : renderActivity(a, false)))}
          </div>
        )}
      </section>
    )
  }

  function peopleTab() {
    const byFilter = {
      Everyone: () => true,
      Connections: (s) => connectionStatusOf(s.id) === 'connected',
      Requests: (s) => ['incoming', 'pending'].includes(connectionStatusOf(s.id)),
    }
    const people = students.filter((s) => byFilter[peopleFilter](s) && matchesPerson(s))
    return (
      <>
        <FilterChips options={PEOPLE_FILTERS} selected={peopleFilter} onChange={setPeopleFilter} label="Filter people" />
        {people.length === 0 ? (
          <EmptyState
            title="No students found"
            message={peopleFilter === 'Everyone' ? 'Try another name, major, or interest.' : 'Nobody here yet.'}
          />
        ) : (
          <div className="card list-card">
            {people.map((student) => {
              const status = connectionStatusOf(student.id)
              const label = { incoming: 'Wants to connect', pending: 'Request sent', connected: 'Connected' }[status]
              return (
                <PersonRow
                  key={student.id}
                  person={student}
                  meta={[personSubtitle(student), label].filter(Boolean).join(' · ')}
                />
              )
            })}
          </div>
        )}
        <p className="hint-text">Students who turned off &quot;Show profile in discovery&quot; don&apos;t appear here.</p>
      </>
    )
  }

  const content = { activities: activitiesTab, events: eventsTab, map: mapTab, people: peopleTab }[activeTab]

  return (
    <div className="view">
      <h1 className="sr-only">Explore</h1>
      <SearchBar value={search} onChange={setSearch} placeholder={PLACEHOLDER[activeTab]} />
      <Tabs tabs={TABS} activeTab={activeTab} onChange={onTabChange} />
      {content()}
    </div>
  )
}

export default Explore
