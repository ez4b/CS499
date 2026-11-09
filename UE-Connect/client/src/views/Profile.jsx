import Avatar from '../components/Avatar.jsx'
import MenuLink from '../components/MenuLink.jsx'
import PageHeader from '../components/PageHeader.jsx'

// The current student's profile and links to the account screens.
function Profile({ profile, privacy, activityCounts, onNavigate }) {
  return (
    <div className="view view-narrow">
      <PageHeader title="Profile" />

      <section className="card profile-card">
        <div className="profile-top">
          <Avatar name={profile.name} size="lg" />
          <div>
            <h2 className="profile-name">{profile.name}</h2>
            <p className="muted">{profile.classYear} • UE</p>
            {profile.bio && <p className="profile-bio">{profile.bio}</p>}
          </div>
        </div>

        <div className="profile-stats">
          <div>
            <strong>{activityCounts.hosting}</strong>
            <span>Hosting</span>
          </div>
          <div>
            <strong>{activityCounts.joined}</strong>
            <span>Joined</span>
          </div>
          <div>
            <strong>{activityCounts.past}</strong>
            <span>Past</span>
          </div>
        </div>

        <h3 className="section-title">
          Interests
          {!privacy.showInterests && <span className="badge">Hidden from others</span>}
        </h3>
        {profile.interests.length === 0 ? (
          <p className="muted">No interests selected yet.</p>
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

      <nav className="card menu" aria-label="Profile options">
        <MenuLink title="My Activities" description="Hosting • Joined • Past" onClick={() => onNavigate('myActivities')} />
        <MenuLink title="Edit Profile" description="Name, year, bio, interests" onClick={() => onNavigate('editProfile')} />
        <MenuLink title="Privacy & Settings" description="Discovery and profile visibility" onClick={() => onNavigate('privacy')} />
        <MenuLink title="Notifications" description="Activity and message alerts" onClick={() => onNavigate('notifications')} />
      </nav>
    </div>
  )
}

export default Profile
