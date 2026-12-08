import { useState } from 'react'
import { activityCategories, locationOptions } from '../data/mockData.js'
import { daysFromToday, formatDate, formatTime } from '../utils/helpers.js'
import FilterChips from './FilterChips.jsx'
import FormField from './FormField.jsx'
import Icon from './Icon.jsx'

// Next two weeks for the date dropdown ("Today", "Tomorrow", "Fri, Dec 4", ...).
function dateChoices(extraDate) {
  const dates = Array.from({ length: 14 }, (_, offset) => daysFromToday(offset))
  if (extraDate && !dates.includes(extraDate)) dates.unshift(extraDate)
  return dates
}

// Every 30 minutes from 6:00 AM to 11:30 PM.
const TIME_CHOICES = Array.from({ length: 36 }, (_, i) => {
  const minutes = 6 * 60 + i * 30
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${minutes % 60 === 0 ? '00' : '30'}`
})

// "Available spots" does not count the host, so the activity's limit is spots + 1.
function toFormValues(activity) {
  if (!activity) {
    return { title: '', category: '', date: daysFromToday(0), time: '19:00', location: '', spots: 3, description: '' }
  }
  return {
    title: activity.title,
    category: activity.category,
    date: activity.date,
    time: activity.time,
    location: activity.location,
    spots: activity.maxParticipants == null ? 3 : activity.maxParticipants - 1,
    description: activity.description,
  }
}

// Campus events (category 'Event') have no spot limit.
const EVENT = 'Event'

// Messages match the Figma prototype.
function validate(values, minSpots) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Add a title so people know what the activity is.'
  else if (values.title.trim().length > 60) errors.title = 'Keep the title under 60 characters.'
  if (!values.category) errors.category = 'Pick a category.'
  if (!values.date || !values.time) errors.when = 'Pick a date and time.'
  else if (values.date < daysFromToday(0)) errors.when = 'The date cannot be in the past.'
  if (!values.location) errors.location = 'Choose where you will meet.'
  // Campus events are open to everyone, so only other activities have a spot limit.
  if (values.category !== EVENT) {
    if (values.spots < 1 || values.spots > 49) errors.spots = 'Choose between 1 and 49 spots.'
    else if (values.spots < minSpots) errors.spots = `${minSpots} people already joined, so you need at least ${minSpots} spots.`
  }
  if (!values.description.trim()) errors.description = 'Add a short description.'
  else if (values.description.length > 300) errors.description = 'Keep the description under 300 characters.'
  return errors
}

// Server field names -> form field names (for errors that come back from the API).
const SERVER_FIELDS = { date: 'when', time: 'when', maxParticipants: 'spots' }

// The "New activity" form from the Figma prototype. Also used to edit an activity.
// `minSpots` = people who already joined (an edit cannot go below that).
function ActivityForm({ initialActivity, minSpots = 1, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => toFormValues(initialActivity))
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
    if (formError) setFormError('')
  }

  // date and time share one error ("when")
  function updateWhen(field, value) {
    update(field, value)
    if (errors.when) setErrors((current) => ({ ...current, when: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validate(values, minSpots)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSubmitting(true)
    const result = await onSubmit({
      title: values.title.trim(),
      category: values.category,
      date: values.date,
      time: values.time,
      location: values.location,
      maxParticipants: values.category === EVENT ? null : values.spots + 1,
      description: values.description.trim(),
    })
    setSubmitting(false)

    if (result && !result.ok) {
      setFormError(result.error)
      if (result.details) {
        const mapped = {}
        for (const [field, message] of Object.entries(result.details)) mapped[SERVER_FIELDS[field] || field] = message
        setErrors(mapped)
      }
      return
    }
    if (!initialActivity) setValues(toFormValues(null))
  }

  const locations = locationOptions.includes(values.location) || !values.location
    ? locationOptions
    : [values.location, ...locationOptions]

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <p className="form-note">
        Fields marked <span className="required">*</span> are required.
      </p>

      {formError && (
        <p className="alert alert-danger" role="alert">
          <Icon name="alert" size={16} />
          {formError}
        </p>
      )}

      <FormField id="title" label="Activity title" required error={errors.title}>
        <input
          id="title"
          value={values.title}
          onChange={(event) => update('title', event.target.value)}
          placeholder="e.g. Ping Pong at Hale Hall"
          aria-invalid={Boolean(errors.title)}
        />
      </FormField>

      <FormField id="category" label="Category" required error={errors.category}>
        <FilterChips
          options={activityCategories}
          selected={values.category}
          onChange={(category) => update('category', category)}
          labelledBy="category-label"
          withIcons
        />
      </FormField>

      <FormField id="date" label="Date and time" required error={errors.when}>
        <div className="input-pair">
          <select id="date" value={values.date} onChange={(event) => updateWhen('date', event.target.value)} aria-label="Date">
            {dateChoices(initialActivity?.date).map((date) => (
              <option key={date} value={date}>
                {formatDate(date)}
              </option>
            ))}
          </select>
          <select value={values.time} onChange={(event) => updateWhen('time', event.target.value)} aria-label="Time">
            {(TIME_CHOICES.includes(values.time) ? TIME_CHOICES : [values.time, ...TIME_CHOICES]).map((time) => (
              <option key={time} value={time}>
                {formatTime(time)}
              </option>
            ))}
          </select>
        </div>
      </FormField>

      <FormField id="location" label="Location" required error={errors.location}>
        <select
          id="location"
          value={values.location}
          onChange={(event) => update('location', event.target.value)}
          aria-invalid={Boolean(errors.location)}
        >
          <option value="">Choose a location</option>
          {locations.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>
      </FormField>

      {values.category === EVENT ? (
        <p className="tip">
          <Icon name="info" size={16} />
          Campus events are open to everyone, so there's no spot limit.
        </p>
      ) : (
        <FormField id="spots" label="Available spots" required error={errors.spots} hint="Not counting you.">
          <div className="stepper">
            <button
              type="button"
              className="stepper-button"
              onClick={() => update('spots', Math.max(1, values.spots - 1))}
              disabled={values.spots <= 1}
              aria-label="Fewer spots"
            >
              <Icon name="minus" size={18} />
            </button>
            <output id="spots" className="stepper-value" aria-live="polite">
              {values.spots}
            </output>
            <button
              type="button"
              className="stepper-button"
              onClick={() => update('spots', Math.min(49, values.spots + 1))}
              disabled={values.spots >= 49}
              aria-label="More spots"
            >
              <Icon name="plus" size={18} />
            </button>
          </div>
        </FormField>
      )}

      <FormField id="description" label="Description" required error={errors.description}>
        <textarea
          id="description"
          rows="3"
          value={values.description}
          onChange={(event) => update('description', event.target.value)}
          placeholder="What should people know? (skill level, what to bring...)"
          aria-invalid={Boolean(errors.description)}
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
