import { useState } from 'react'
import ActivityCard from '../components/ActivityCard.jsx'
import CampusMap from '../components/CampusMap.jsx'
import EmptyState from '../components/EmptyState.jsx'
import EventCard from '../components/EventCard.jsx'
import FilterChips from '../components/FilterChips.jsx'
import LoadStatus from '../components/LoadStatus.jsx'
import PageHeader from '../components/PageHeader.jsx'
import SearchBar from '../components/SearchBar.jsx'
import Tabs from '../components/Tabs.jsx'
import { activityCategories, campusLocations } from '../data/mockData.js'
import { isPast, matchesSearch, sortByDate } from '../utils/helpers.js'

const EXPLORE_TABS = [
  { id: 'activities', label: 'Activities' },
  { id: 'events', label: 'Events' },
  { id: 'map', label: 'Map' },
]

// Explore has three tabs: Activities (search + category filter), Events, and Map.
function Explore({
  activeTab,
  onTabChange,
  activities,
  events,
  currentUser,
  getUser,
  interestedEventIds,
  onOpenActivity,
  onOpenEvent,
  loadStatus,
  loadError,
  onRetry,
}) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [selectedLocationId, setSelectedLocationId] = useState(null)

  const upcomingActivities = sortByDate(
    activities.filter((activity) => activity.status === 'active' && !isPast(activity)),
  )
  const upcomingEvents = sortByDate(events.filter((event) => !isPast(event)))

  const filteredActivities = upcomingActivities.filter(
    (activity) =>
      (category === 'All' || activity.category === category) && matchesSearch(activity, search),
  )

  // Shared card renderers so every tab draws cards the same way.
  function renderActivity(activity) {
    return (
      <ActivityCard
        key={activity.id}
        activity={activity}
        host={getUser(activity.hostId)}
        currentUserId={currentUser.id}
        highlight={currentUser.interests.includes(activity.category)}
        onOpen={onOpenActivity}
      />
    )
  }

  function renderEvent(event) {
    return (
      <EventCard
        key={event.id}
        event={event}
        isInterested={interestedEventIds.includes(event.id)}
        onOpen={onOpenEvent}
      />
    )
  }

  // Map tab: how many things are happening at each location, and what is at the selected one.
  const itemCounts = {}
  for (const item of [...upcomingActivities, ...upcomingEvents]) {
    itemCounts[item.location] = (itemCounts[item.location] || 0) + 1
  }
  const selectedLocation = campusLocations.find((location) => location.id === selectedLocationId)
  const activitiesHere = upcomingActivities.filter((a) => a.location === selectedLocation?.name)
  const eventsHere = upcomingEvents.filter((e) => e.location === selectedLocation?.name)

  return (
    <div className="view">
      <PageHeader title="Explore" subtitle="Browse activities outside your usual social circle." />
      <Tabs tabs={EXPLORE_TABS} activeTab={activeTab} onChange={onTabChange} />

      {activeTab === 'activities' && (
        <>
          <div className="toolbar">
            <SearchBar value={search} onChange={setSearch} placeholder="Search activities..." />
            <FilterChips
              options={['All', ...activityCategories]}
              selected={category}
              onChange={setCategory}
              label="Category filter"
            />
          </div>
          <LoadStatus status={loadStatus} error={loadError} onRetry={onRetry}>
            <p className="result-count">
              {filteredActivities.length} {filteredActivities.length === 1 ? 'activity' : 'activities'}
            </p>
            {filteredActivities.length === 0 ? (
              <EmptyState title="No activities found" message="Try another search or category, or create your own!" />
            ) : (
              <div className="card-grid">{filteredActivities.map(renderActivity)}</div>
            )}
          </LoadStatus>
        </>
      )}

      {activeTab === 'events' && (
        <>
          <p className="result-count">Sample campus events for the prototype.</p>
          <div className="card-grid">{upcomingEvents.map(renderEvent)}</div>
        </>
      )}

      {activeTab === 'map' && (
        <div className="map-layout">
          <div>
            <CampusMap
              locations={campusLocations}
              itemCounts={itemCounts}
              selectedId={selectedLocationId}
              onSelect={setSelectedLocationId}
            />
            <p className="hint-text">Simplified campus map (not to scale).</p>
          </div>

          <div className="map-panel">
            {!selectedLocation ? (
              <EmptyState
                title="Pick a location"
                message="Tap a campus location to see activities and events there."
              />
            ) : (
              <>
                <h2 className="section-heading">{selectedLocation.name}</h2>
                {activitiesHere.length === 0 && eventsHere.length === 0 && (
                  <EmptyState title="Nothing planned here yet" />
                )}
                <div className="card-list">
                  {activitiesHere.map(renderActivity)}
                  {eventsHere.map(renderEvent)}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Explore
