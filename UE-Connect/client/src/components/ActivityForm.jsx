import { useState } from 'react'
import { activityCategories, campusLocations } from '../data/mockData.js'
import { daysFromToday } from '../utils/helpers.js'
import FormField from './FormField.jsx'

const EMPTY_FORM = {
  title: '',
  category: '',
  date: '',
  time: '',
  location: '',
  maxParticipants: '4',
  description: '',
}

// Checks the form and returns an object of error messages (empty if valid).
function validate(values, minParticipants) {
  const errors = {}
  const limit = Number(values.maxParticipants)

  if (!values.title.trim()) errors.title = 'Please enter a title.'
  else if (values.title.trim().length > 60) errors.title = 'Keep the title under 60 characters.'

  if (!values.category) errors.category = 'Please choose a category.'

  if (!values.date) errors.date = 'Please pick a date.'
  else if (values.date < daysFromToday(0)) errors.date = 'The date cannot be in the past.'

  if (!values.time) errors.time = 'Please pick a time.'

  if (!values.location.trim()) errors.location = 'Please enter a location.'

  if (!Number.isInteger(limit) || limit < 2 || limit > 50) {
    errors.maxParticipants = 'Enter a whole number from 2 to 50.'
  } else if (limit < minParticipants) {
    errors.maxParticipants = `${minParticipants} people are already going, so the limit cannot be lower.`
  }

  if (!values.description.trim()) errors.description = 'Please add a short description.'
  else if (values.description.length > 300) errors.description = 'Keep the description under 300 characters.'

  return errors
}

// Form used to create a new activity and to edit an existing one.
// `initialValues` is given when editing. `minParticipants` stops the host from
// setting a limit lower than the number of people already going.
function ActivityForm({ initialValues, minParticipants = 1, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(() =>
    initialValues
      ? { ...initialValues, maxParticipants: String(initialValues.maxParticipants) }
      : EMPTY_FORM,
  )
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    // Clear the error for a field as soon as the user edits it.
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
    if (formError) setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    const newErrors = validate(values, minParticipants)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      setFormError('Please fix the highlighted fields.')
      return
    }

    // onSubmit saves to the API and returns { ok, error, details }.
    setSubmitting(true)
    const result = await onSubmit({
      title: values.title.trim(),
      category: values.category,
      date: values.date,
      time: values.time,
      location: values.location.trim(),
      maxParticipants: Number(values.maxParticipants),
      description: values.description.trim(),
    })
    setSubmitting(false)

    if (result && !result.ok) {
      // Keep what the user typed and show the server's message and field errors.
      setFormError(result.error)
      if (result.details) setErrors(result.details)
      return
    }

    // Creating: clear the form for the next activity. Editing: the parent closes the form.
    if (!initialValues) setValues(EMPTY_FORM)
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="alert alert-danger" role="alert">
          {formError}
        </p>
      )}

      <FormField id="title" label="Title" error={errors.title}>
        <input
          id="title"
          name="title"
          value={values.title}
          onChange={handleChange}
          placeholder="e.g., Study Group"
        />
      </FormField>

      <div className="form-grid">
        <FormField id="category" label="Category" error={errors.category}>
          <select id="category" name="category" value={values.category} onChange={handleChange}>
            <option value="">Select a category</option>
            {activityCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="maxParticipants"
          label="People Needed"
          error={errors.maxParticipants}
          hint="Total group size, including you."
        >
          <input
            id="maxParticipants"
            name="maxParticipants"
            type="number"
            min="2"
            max="50"
            value={values.maxParticipants}
            onChange={handleChange}
          />
        </FormField>

        <FormField id="date" label="Date" error={errors.date}>
          <input
            id="date"
            name="date"
            type="date"
            min={daysFromToday(0)}
            value={values.date}
            onChange={handleChange}
          />
        </FormField>

        <FormField id="time" label="Time" error={errors.time}>
          <input id="time" name="time" type="time" value={values.time} onChange={handleChange} />
        </FormField>
      </div>

      <FormField
        id="location"
        label="Location"
        error={errors.location}
        hint="Pick a campus spot or type your own."
      >
        <input
          id="location"
          name="location"
          list="campus-locations"
          value={values.location}
          onChange={handleChange}
          placeholder="e.g., Library"
        />
        <datalist id="campus-locations">
          {campusLocations.map((location) => (
            <option key={location.id} value={location.name} />
          ))}
        </datalist>
      </FormField>

      <FormField id="description" label="Description" error={errors.description}>
        <textarea
          id="description"
          name="description"
          rows="4"
          value={values.description}
          onChange={handleChange}
          placeholder="Add a short description..."
        />
      </FormField>

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="button button-outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default ActivityForm
