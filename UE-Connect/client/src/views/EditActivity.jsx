import ActivityForm from '../components/ActivityForm.jsx'
import EmptyState from '../components/EmptyState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { getSpots } from '../utils/helpers.js'

// Lets the host change an activity they created, reusing the same form as Create.
function EditActivity({ activity, onSave, onBack }) {
  if (!activity) {
    return (
      <div className="view view-narrow">
        <PageHeader title="Edit Activity" onBack={onBack} />
        <EmptyState title="This activity could not be found." />
      </div>
    )
  }

  return (
    <div className="view view-narrow">
      <PageHeader title="Edit Activity" subtitle={activity.title} onBack={onBack} />
      <ActivityForm
        initialValues={activity}
        minParticipants={getSpots(activity).going}
        submitLabel="Save Changes"
        onSubmit={(values) => onSave(activity.id, values)}
        onCancel={onBack}
      />
    </div>
  )
}

export default EditActivity
