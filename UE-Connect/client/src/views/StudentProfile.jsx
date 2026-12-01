import ActivityCard from '../components/ActivityCard.jsx'
import Avatar from '../components/Avatar.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { useConnectionActions } from '../context/ConnectionsContext.js'
import { isPast, personSubtitle, shortName, sortByDate } from '../utils/helpers.js'

// Another student's profile (Figma: "Profile" with Send connect request,
// Request pending / Cancel request, About, Interests, and Going together).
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

  const status = actions.statusOf(person.id)
  const involved = (activity, id) => activity.hostId === id || activity.participantIds.includes(id)
  const goingTogether = sortByDate(
    activities.filter(
      (a) => a.status === 'active' && !isPast(a) && involved(a, person.id) && involved(a, currentUserId),
    ),
  )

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
      <div className="button-row">
        <button type="button" className="button button-connected" onClick={() => actions.onRemove(person)}>
          <Icon name="check" size={16} />
          Connected
        </button>
        <button type="button" className="button button-outline" onClick={() => onMessage(person)}>
          <Icon name="message" size={16} />
          Message
        </button>
      </div>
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

  return (
    <div className="view view-narrow">
      <PageHeader title="Profile" onBack={onBack} />

      <section className="profile-hero">
        <Avatar name={person.name} id={person.id} size="xl" />
        <h1 className="profile-name">{shortName(person.name)}</h1>
        <p className="muted">{personSubtitle(person)}</p>
        <div className="profile-connect">{connectArea}</div>
      </section>

      {person.bio && (
        <section className="profile-section">
          <h2 className="list-label">About</h2>
          <p>{person.bio}</p>
        </section>
      )}

      {person.interests?.length > 0 && (
        <section className="profile-section">
          <h2 className="list-label">Interests</h2>
          <div className="chip-row">
            {person.interests.map((interest) => (
              <span key={interest} className="chip chip-static">
                {interest}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="profile-section">
        <h2 className="list-label">Going together</h2>
        {goingTogether.length === 0 ? (
          <p className="muted small">No upcoming activities together yet.</p>
        ) : (
          <div className="card-list">
            {goingTogether.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                currentUserId={currentUserId}
                getUser={getUser}
                onOpen={onOpenActivity}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default StudentProfile
