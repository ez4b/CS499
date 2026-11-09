// A row of pill buttons. In single mode exactly one option is selected
// (e.g. All / Activities / Events). With `multiple`, several can be selected
// at once (used for picking interests).
function FilterChips({ options, selected, onChange, label, multiple = false }) {
  function isSelected(option) {
    return multiple ? selected.includes(option) : selected === option
  }

  function handleClick(option) {
    if (!multiple) {
      onChange(option)
    } else if (selected.includes(option)) {
      onChange(selected.filter((item) => item !== option))
    } else {
      onChange([...selected, option])
    }
  }

  return (
    <div className="chip-row" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={`chip${isSelected(option) ? ' selected' : ''}`}
          aria-pressed={isSelected(option)}
          onClick={() => handleClick(option)}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

export default FilterChips
