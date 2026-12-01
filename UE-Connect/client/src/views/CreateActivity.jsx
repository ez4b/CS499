import ActivityForm from '../components/ActivityForm.jsx'
import PageHeader from '../components/PageHeader.jsx'

// "New activity" screen. On success App opens the "Activity posted" screen.
function CreateActivity({ onCreate, onBack }) {
  return (
    <div className="view view-narrow">
      <PageHeader title="New activity" onBack={onBack} />
      <ActivityForm submitLabel="Post activity" onSubmit={onCreate} />
    </div>
  )
}

export default CreateActivity
