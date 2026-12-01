import ActivityForm from '../components/ActivityForm.jsx'
import EmptyState from '../components/EmptyState.jsx'
import PageHeader from '../components/PageHeader.jsx'

// Lets the host change their activity, reusing the New activity form.
function EditActivity({ activity, onSave, onBack }) {
  if (!activity) {
    return (
      <div className="view view-narrow">
        <PageHeader title="Edit activity" onBack={onBack} />
        <EmptyState title="This activity could not be found." />
      </div>
    )
  }

  return (
    <div className="view view-narrow">
      <PageHeader title="Edit activity" onBack={onBack} />
      <ActivityForm
        initialActivity={activity}
        minSpots={Math.max(1, activity.participantIds.length)}
        submitLabel="Save changes"
        onSubmit={(values) => onSave(activity.id, values)}
        onCancel={onBack}
      />
    </div>
  )
}

export default EditActivity
