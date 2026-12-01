import { useState } from 'react'
import ActivityCard from '../components/ActivityCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import EventCard from '../components/EventCard.jsx'
import FilterChips from '../components/FilterChips.jsx'
import LoadStatus from '../components/LoadStatus.jsx'
import PageHeader from '../components/PageHeader.jsx'
import SearchBar from '../components/SearchBar.jsx'
import { isPast, matchesSearch, sortByDate } from '../utils/helpers.js'

const FEED_FILTERS = ['All', 'Activities', 'Events']

// Home feed: upcoming activities and campus events in one list, soonest first.
function Home({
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
  const [filter, setFilter] = useState('All')

  const upcomingActivities = activities
    .filter((activity) => activity.status === 'active' && !isPast(activity))
    .map((activity) => ({ ...activity, kind: 'activity' }))

  const upcomingEvents = events
    .filter((event) => !isPast(event))
    .map((event) => ({ ...event, kind: 'event' }))

  let feed = []
  if (filter !== 'Events') feed = feed.concat(upcomingActivities)
  if (filter !== 'Activities') feed = feed.concat(upcomingEvents)
  feed = sortByDate(feed.filter((item) => matchesSearch(item, search)))

  const firstName = currentUser.name.split(' ')[0]

  return (
    <div className="view">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Find people to study, eat, work out, or play with."
      />

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search activities or events..." />
        <FilterChips options={FEED_FILTERS} selected={filter} onChange={setFilter} label="Feed filter" />
      </div>

      <h2 className="section-heading">For You</h2>

      <LoadStatus status={loadStatus} error={loadError} onRetry={onRetry}>
        {feed.length === 0 ? (
          <EmptyState title="Nothing matches your search" message="Try a different word or filter." />
        ) : (
          <div className="card-grid">
            {feed.map((item) =>
              item.kind === 'activity' ? (
                <ActivityCard
                  key={`activity-${item.id}`}
                  activity={item}
                  host={getUser(item.hostId)}
                  currentUserId={currentUser.id}
                  highlight={currentUser.interests.includes(item.category)}
                  onOpen={onOpenActivity}
                />
              ) : (
                <EventCard
                  key={`event-${item.id}`}
                  event={item}
                  isInterested={interestedEventIds.includes(item.id)}
                  onOpen={onOpenEvent}
                />
              ),
            )}
          </div>
        )}
      </LoadStatus>

      <p className="hint-text">Tap any card to view details.</p>
    </div>
  )
}

export default Home
