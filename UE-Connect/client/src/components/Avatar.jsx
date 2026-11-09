import { getInitials } from '../utils/helpers.js'

// Round avatar with the user's initials (profile photos are a stretch goal).
function Avatar({ name, size = 'md' }) {
  return (
    <span className={`avatar avatar-${size}`} aria-hidden="true">
      {getInitials(name)}
    </span>
  )
}

export default Avatar
