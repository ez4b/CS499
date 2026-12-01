import { categoryStyle } from '../utils/categories.js'
import Icon from './Icon.jsx'

// Rounded colored square with the category icon (basketball, book, film, ...).
function CategoryTile({ category, size = 'md' }) {
  const style = categoryStyle(category)
  return (
    <span
      className={`category-tile category-tile-${size}`}
      style={{ color: style.color, background: style.background }}
      aria-hidden="true"
    >
      <Icon name={style.icon} size={size === 'lg' ? 26 : 22} />
    </span>
  )
}

export default CategoryTile
