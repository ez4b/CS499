import { useState } from 'react'
import ActivityForm from '../components/ActivityForm.jsx'
import PageHeader from '../components/PageHeader.jsx'

// Create Activity screen. After posting, a confirmation box links to the new activity.
function CreateActivity({ onCreate, onOpenActivity }) {
  const [lastCreated, setLastCreated] = useState(null)

  // Returns the result so ActivityForm knows whether to clear itself or show errors.
  async function handleSubmit(formValues) {
    setLastCreated(null)
    const result = await onCreate(formValues)
    if (result.ok) setLastCreated(result.activity)
    return result
  }

  return (
    <div className="view view-narrow">
      <PageHeader title="Create Activity" subtitle="Post something and let other students join you." />

      {lastCreated && (
        <div className="alert alert-success">
          <span>
            <strong>{lastCreated.title}</strong> was posted. It now shows on Home, Explore, and
            My Activities.
          </span>
          <button type="button" className="button button-small" onClick={() => onOpenActivity(lastCreated.id)}>
            View Activity
          </button>
        </div>
      )}

      <ActivityForm submitLabel="Post Activity" onSubmit={handleSubmit} />
    </div>
  )
}

export default CreateActivity
