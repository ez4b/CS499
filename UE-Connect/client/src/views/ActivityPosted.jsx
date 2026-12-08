import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { formatWhen, getSpots, goingLabel, interestedLabel, isEvent, spotsLabel } from '../utils/helpers.js'

// Confirmation screen after posting (Figma: "Activity posted").
function ActivityPosted({ activity, onManage, onBackToExplore }) {
  if (!activity) return null
  const { going, max, left, unlimited } = getSpots(activity)
  const event = isEvent(activity)

  return (
    <div className="view view-narrow">
      <PageHeader title="Activity posted" onBack={onBackToExplore} />

      <p className="banner banner-success">
        <Icon name="checkCircle" size={18} />
        {event ? 'Your campus event is live on Explore' : 'Your activity is live on Explore'}
      </p>

      <section className="posted-card">
        <p className="posted-category">{activity.category}</p>
        <h2>{activity.title}</h2>
        <p>{formatWhen(activity)}</p>
        <p>
          {activity.location}
          {event ? '' : ' · Host: you'}
        </p>
        <div className="posted-capacity">
          <div className="capacity-labels">
            <span>{event ? interestedLabel(activity) : goingLabel(activity)}</span>
            <span>{event ? 'Open to everyone' : spotsLabel(left)}</span>
          </div>
          {!unlimited && (
            <div className="capacity-track" aria-hidden="true">
              <span style={{ width: `${Math.round((going / max) * 100)}%` }} />
            </div>
          )}
        </div>
      </section>

      <p className="muted center">
        {event ? 'We\'ll notify you when someone is interested.' : 'We\'ll notify you when someone joins.'}
      </p>
      <button type="button" className="button full-width" onClick={() => onManage(activity.id)}>
        Manage activity
      </button>
      <button type="button" className="button button-link full-width" onClick={onBackToExplore}>
        Back to Explore
      </button>
    </div>
  )
}

export default ActivityPosted
