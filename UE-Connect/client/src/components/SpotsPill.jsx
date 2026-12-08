import { spotsLabel } from '../utils/helpers.js'

// Small pill: green "3 spots left", orange "1 spot left", gray "Full".
function SpotsPill({ left }) {
  let tone = 'green'
  if (left === Infinity) tone = 'purple' // campus event, no limit
  else if (left === 0) tone = 'gray'
  else if (left === 1) tone = 'orange'
  return <span className={`pill pill-${tone}`}>{spotsLabel(left)}</span>
}

export default SpotsPill
