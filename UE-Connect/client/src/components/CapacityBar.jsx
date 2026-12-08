import { getSpots, goingLabel, spotsLabel } from '../utils/helpers.js'

// "4 of 6 going ......... 2 spots left" with a progress bar underneath.
// Campus events have no limit, so they show "12 going ... Open to all" without a bar.
function CapacityBar({ activity, variant = 'default', wording = 'slash' }) {
  const { going, max, left, unlimited } = getSpots(activity)
  const percent = unlimited ? 0 : Math.min(100, Math.round((going / max) * 100))

  return (
    <div className={`capacity capacity-${variant}`}>
      <div className="capacity-labels">
        <span className="capacity-going">{goingLabel(activity, wording)}</span>
        <span className={`capacity-left${left <= 1 ? ' warn' : ''}`}>{spotsLabel(left)}</span>
      </div>
      {!unlimited && (
        <div className="capacity-track" aria-hidden="true">
          <span style={{ width: `${percent}%` }} />
        </div>
      )}
    </div>
  )
}

export default CapacityBar
