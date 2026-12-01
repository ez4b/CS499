import { getSpots, spotsLabel } from '../utils/helpers.js'

// "4 of 6 going ......... 2 spots left" with a progress bar underneath.
function CapacityBar({ activity, variant = 'default', wording = 'slash' }) {
  const { going, max, left } = getSpots(activity)
  const percent = Math.min(100, Math.round((going / max) * 100))
  const goingText = wording === 'of' ? `${going} of ${max} going` : `${going}/${max} going`

  return (
    <div className={`capacity capacity-${variant}`}>
      <div className="capacity-labels">
        <span className="capacity-going">{goingText}</span>
        <span className={`capacity-left${left <= 1 ? ' warn' : ''}`}>{spotsLabel(left)}</span>
      </div>
      <div className="capacity-track" aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export default CapacityBar
