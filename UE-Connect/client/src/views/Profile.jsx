import Avatar from '../components/Avatar.jsx'
import ConnectButton from '../components/ConnectButton.jsx'
import Icon from '../components/Icon.jsx'
import MenuLink from '../components/MenuLink.jsx'
import PersonRow from '../components/PersonRow.jsx'
import { personSubtitle } from '../utils/helpers.js'

// The current student's profile (Figma: own profile with connections and interests).
function Profile({ profile, privacy, connectedPeople, incomingPeople, activityCounts, onNavigate, onDecline }) {
  return (
    <div className="view view-narrow">
      <section className="profile-hero">
        <Avatar name={profile.name} id={profile.id} size="xl" />
        <h1 className="profile-name">{profile.name}</h1>
        <p className="muted">{personSubtitle(profile)}</p>
        <button type="button" className="button button-outline" onClick={() => onNavigate('editProfile')}>
          <Icon name="edit" size={16} />
          Edit profile
        </button>
      </section>

      {profile.bio && (
        <section className="profile-section">
          <h2 className="list-label">About</h2>
          <p>{profile.bio}</p>
        </section>
      )}

      <section className="profile-section">
        <h2 className="list-label">
          Interests
          {!privacy.showInterests && <span className="pill pill-gray">Hidden from others</span>}
        </h2>
        {profile.interests.length === 0 ? (
          <p className="muted small">No interests yet. Add some in Edit profile.</p>
        ) : (
          <div className="chip-row">
            {profile.interests.map((interest) => (
              <span key={interest} className="chip chip-static">
                {interest}
              </span>
            ))}
          </div>
        )}
      </section>

      {incomingPeople.length > 0 && (
        <section className="profile-section">
          <h2 className="list-label">Connect requests ({incomingPeople.length})</h2>
          <div className="card list-card">
            {incomingPeople.map((person) => (
              <PersonRow
                key={person.id}
                person={person}
                action={
                  <span className="button-pair">
                    <ConnectButton person={person} />
                    <button type="button" className="pill-button decline" onClick={() => onDecline(person)}>
                      Decline
                    </button>
                  </span>
                }
              />
            ))}
          </div>
        </section>
      )}

      <section className="profile-section">
        <h2 className="list-label">Connections ({connectedPeople.length})</h2>
        {connectedPeople.length === 0 ? (
          <p className="muted small">No connections yet. Tap + Connect on someone going to the same activity.</p>
        ) : (
          <div className="card list-card">
            {connectedPeople.map((person) => (
              <PersonRow key={person.id} person={person} />
            ))}
          </div>
        )}
        <p className="muted small section-note">
          Connections are simulated in this prototype and are not saved to the database yet.
        </p>
      </section>

      <section className="profile-section">
        <h2 className="list-label">My activities</h2>
        <nav className="card menu" aria-label="My activities">
          <MenuLink
            title="Hosting"
            description={`${activityCounts.hosting} upcoming`}
            onClick={() => onNavigate('myActivities', 'hosting')}
          />
          <MenuLink
            title="Joined"
            description={`${activityCounts.joined} upcoming`}
            onClick={() => onNavigate('myActivities', 'joined')}
          />
          <MenuLink
            title="Past"
            description={`${activityCounts.past} finished or canceled`}
            onClick={() => onNavigate('myActivities', 'past')}
          />
        </nav>
      </section>

      <section className="profile-section">
        <h2 className="list-label">Settings</h2>
        <nav className="card menu" aria-label="Settings">
          <MenuLink title="Privacy" description="Discovery and profile visibility" onClick={() => onNavigate('privacy')} />
          <MenuLink
            title="Notifications"
            description="Activity and message alerts"
            onClick={() => onNavigate('notificationSettings')}
          />
        </nav>
      </section>
    </div>
  )
}

export default Profile
