import { useState } from 'react'
import ActivityForm from '../components/ActivityForm.jsx'
import PageHeader from '../components/PageHeader.jsx'

// Create Activity screen. After posting, a confirmation box links to the new activity.
function CreateActivity({ onCreate, onOpenActivity }) {
  const [lastCreated, setLastCreated] = useState(null)

  function handleSubmit(formValues) {
    const newActivity = onCreate(formValues)
    setLastCreated(newActivity)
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
