import { isApiEnabled } from '../api/client.js'

// Tells the user where activity data is coming from.
// Demo mode is used when no API URL is configured (for example on GitHub Pages).
function DataModeBanner() {
  if (isApiEnabled) return null

  return (
    <div className="mode-banner" role="note">
      <strong>Demo mode:</strong> activities are sample data kept in your browser and reset when you
      reload. Run the Express API locally to save changes to the SQLite database.
    </div>
  )
}

export default DataModeBanner
