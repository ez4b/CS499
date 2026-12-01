import { categoryStyle } from '../utils/categories.js'
import Icon from './Icon.jsx'

// A row of pill buttons. In single mode exactly one option is selected
// (e.g. the category filter). With `multiple`, several can be selected (interests).
// With `withIcons`, each category shows its icon like in the Figma design.
function FilterChips({ options, selected, onChange, label, multiple = false, withIcons = false, labelledBy }) {
  function isSelected(option) {
    return multiple ? selected.includes(option) : selected === option
  }

  function handleClick(option) {
    if (!multiple) onChange(option)
    else if (selected.includes(option)) onChange(selected.filter((item) => item !== option))
    else onChange([...selected, option])
  }

  return (
    <div className="chip-row" role="group" aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={`chip${isSelected(option) ? ' selected' : ''}`}
          aria-pressed={isSelected(option)}
          onClick={() => handleClick(option)}
        >
          {withIcons && option !== 'All' && <Icon name={categoryStyle(option).icon} size={15} />}
          {option}
        </button>
      ))}
    </div>
  )
}

export default FilterChips
