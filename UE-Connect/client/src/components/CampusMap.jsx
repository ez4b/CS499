// Simplified campus map drawn with CSS (no map API needed for the prototype).
// Each location is a pin; the number on a pin is how many activities/events are there.
function CampusMap({ locations, itemCounts, selectedId, onSelect }) {
  return (
    <div className="campus-map" aria-label="Campus map">
      {/* Decorative "roads" like the wireframe */}
      <span className="road road-v" style={{ left: '30%' }} />
      <span className="road road-v" style={{ left: '58%' }} />
      <span className="road road-v" style={{ left: '88%' }} />
      <span className="road road-h" style={{ top: '25%' }} />
      <span className="road road-h" style={{ top: '48%' }} />
      <span className="road road-h" style={{ top: '76%' }} />

      {locations.map((location) => {
        const count = itemCounts[location.name] || 0
        const isSelected = selectedId === location.id
        return (
          <button
            key={location.id}
            type="button"
            className={`map-pin${isSelected ? ' selected' : ''}`}
            style={{ left: `${location.x}%`, top: `${location.y}%` }}
            onClick={() => onSelect(isSelected ? null : location.id)}
            aria-pressed={isSelected}
          >
            <span className="pin-dot">{count > 0 ? count : ''}</span>
            <span className="pin-label">{location.name}</span>
          </button>
        )
      })}
    </div>
  )
}

export default CampusMap
