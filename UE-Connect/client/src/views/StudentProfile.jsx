import ActivityCard from '../components/ActivityCard.jsx'
import Avatar from '../components/Avatar.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { useConnectionActions } from '../context/ConnectionsContext.js'
import { isPast, personSubtitle, shortName, sortByDate } from '../utils/helpers.js'

// Another student's profile (Figma: "Profile" with Send connect request,
// Request pending / Cancel request, About, Interests, and Going together).
// What is shown follows that student's privacy settings.
function StudentProfile({ person, activities, currentUserId, getUser, onBack, onOpenActivity, onMessage }) {
  const actions = useConnectionActions()

  if (!person) {
    return (
      <div className="view view-narrow">
        <PageHeader title="Profile" onBack={onBack} />
        <EmptyState title="Student not found." />
      </div>
    )
  }

  const first = person.name.split(' ')[0]
  const status = actions.statusOf(person.id)
  const upcoming = sortByDate(activities.filter((a) => a.status === 'active' && !isPast(a)))
  const hosts = (a, id) => a.hostId === id
  const joined = (a, id) => a.participantIds.includes(id)
  const involved = (a, id) => hosts(a, id) || joined(a, id)
  const goingTogether = upcoming.filter((a) => involved(a, person.id) && involved(a, currentUserId))
  const hosting = upcoming.filter((a) => hosts(a, person.id) && !involved(a, currentUserId))
  const joinedOthers = upcoming.filter((a) => joined(a, person.id) && !involved(a, currentUserId))
  const canMessage = person.acceptsDirectMessages !== false

  let connectArea
  if (status === 'pending') {
    connectArea = (
      <div className="button-row">
        <button type="button" className="button button-outline" disabled>
          Request pending
        </button>
        <button type="button" className="button button-danger" onClick={() => actions.onCancelRequest(person)}>
          Cancel request
        </button>
      </div>
    )
  } else if (status === 'connected') {
    connectArea = (
      <button type="button" className="button button-connected full-width" onClick={() => actions.onRemove(person)}>
        <Icon name="check" size={16} />
        Connected
      </button>
    )
  } else if (status === 'incoming') {
    connectArea = (
      <div className="button-row">
        <button type="button" className="button" onClick={() => actions.onAccept(person)}>
          Accept request
        </button>
        <button type="button" className="button button-outline" onClick={() => actions.onDecline(person)}>
          Decline
        </button>
      </div>
    )
  } else {
    connectArea = (
      <button type="button" className="button full-width" onClick={() => actions.onConnect(person)}>
        <Icon name="userPlus" size={18} />
        Send connect request
      </button>
    )
  }

  function activityList(list) {
    return (
      <div className="card-list">
        {list.map((activity) => (
          <ActivityCard key={activity.id} activity={activity} currentUserId={currentUserId} getUser={getUser} onOpen={onOpenActivity} />
        ))}
      </div>
    )
  }

  return (
    <div className="view view-narrow">
      <PageHeader title="Profile" onBack={onBack} />

      <section className="profile-hero">
        <Avatar name={person.name} id={person.id} size="xl" />
        <h1 className="profile-name">{shortName(person.name)}</h1>
        <p className="muted">{personSubtitle(person)}</p>
        <div className="profile-connect">
          {connectArea}
          {canMessage ? (
            <button type="button" className="button button-outline full-width" onClick={() => onMessage(person)}>
              <Icon name="message" size={16} />
              Message
            </button>
          ) : (
            <p className="muted small">{first} isn&apos;t accepting direct messages.</p>
          )}
        </div>
      </section>

      {person.bio && (
        <section className="profile-section">
          <h2 className="list-label">About</h2>
          <p>{person.bio}</p>
        </section>
      )}

      <section className="profile-section">
        <h2 className="list-label">Interests</h2>
        {person.interestsHidden ? (
          <p className="muted small">{first} keeps their interests private.</p>
        ) : person.interests?.length > 0 ? (
          <div className="chip-row">
            {person.interests.map((interest) => (
              <span key={interest} className="chip chip-static">
                {interest}
              </span>
            ))}
          </div>
        ) : (
          <p className="muted small">No interests added yet.</p>
        )}
      </section>

      <section className="profile-section">
        <h2 className="list-label">Going together</h2>
        {goingTogether.length === 0 ? <p className="muted small">No upcoming activities together yet.</p> : activityList(goingTogether)}
      </section>

      {hosting.length > 0 && (
        <section className="profile-section">
          <h2 className="list-label">Hosting</h2>
          {activityList(hosting)}
        </section>
      )}

      <section className="profile-section">
        <h2 className="list-label">Joined activities</h2>
        {!person.showJoinedActivities ? (
          <p className="muted small">{first} keeps joined activities private.</p>
        ) : joinedOthers.length === 0 ? (
          <p className="muted small">No other upcoming activities.</p>
        ) : (
          activityList(joinedOthers)
        )}
      </section>
    </div>
  )
}

export default StudentProfile
