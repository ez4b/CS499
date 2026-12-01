import { getInitials } from '../utils/helpers.js'

// A few purple-family colors so avatars are easy to tell apart (like the Figma design).
const COLORS = ['#5b2a86', '#7a2b63', '#6b6a1f', '#3f3d8f', '#8a3b12', '#1f6b5c', '#46206a']

// Round avatar with the user's initials (profile photos are a later feature).
function Avatar({ name, id = 0, size = 'md' }) {
  const color = COLORS[Math.abs(Number(id) || 0) % COLORS.length]
  return (
    <span className={`avatar avatar-${size}`} style={{ background: color }} aria-hidden="true">
      {getInitials(name || '?')}
    </span>
  )
}

export default Avatar
