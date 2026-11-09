import Toggle from './Toggle.jsx'

// Renders toggle settings grouped by section.
// Used by both Privacy Settings and Notification Settings.
function SettingsList({ options, values, onToggle }) {
  // Keep sections in the order they first appear in the options list.
  const sections = [...new Set(options.map((option) => option.section))]

  return sections.map((section) => (
    <section key={section} className="card settings-section">
      <h2 className="section-title">{section}</h2>
      {options
        .filter((option) => option.section === section)
        .map((option) => (
          <div key={option.key} className="setting-row">
            <div>
              <p className="setting-label">{option.label}</p>
              <p className="setting-description">{option.description}</p>
            </div>
            <Toggle
              label={option.label}
              checked={values[option.key]}
              onChange={() => onToggle(option.key)}
            />
          </div>
        ))}
    </section>
  ))
}

export default SettingsList
