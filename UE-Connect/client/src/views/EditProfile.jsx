import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import Icon from '../components/Icon.jsx'
import FilterChips from '../components/FilterChips.jsx'
import FormField from '../components/FormField.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { classYears, interestOptions } from '../data/mockData.js'

// Edit profile: changes are kept in local state until "Save changes" is pressed.
// Saved to the database with PATCH /api/users/me (or kept in the browser in demo mode).
function EditProfile({ profile, onSave, onBack }) {
  const [name, setName] = useState(profile.name)
  const [classYear, setClassYear] = useState(profile.classYear)
  const [major, setMajor] = useState(profile.major || '')
  const [bio, setBio] = useState(profile.bio)
  const [interests, setInterests] = useState(profile.interests)
  const [nameError, setNameError] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim()) {
      setNameError('Add your name so people know who you are.')
      return
    }
    setSaving(true)
    const result = await onSave({ name: name.trim(), classYear, major: major.trim(), bio: bio.trim(), interests })
    setSaving(false)
    if (result && !result.ok) {
      setFormError(result.error)
      if (result.details?.name) setNameError(result.details.name)
    }
  }

  return (
    <div className="view view-narrow">
      <PageHeader title="Edit profile" onBack={onBack} />

      <form className="form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="alert alert-danger" role="alert">
            <Icon name="alert" size={16} />
            {formError}
          </p>
        )}
        <div className="edit-avatar">
          <Avatar name={name || '?'} id={profile.id} size="xl" />
          <span className="muted small">Profile photos are planned for a later version.</span>
        </div>

        <FormField id="displayName" label="Display name" required error={nameError}>
          <input
            id="displayName"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setNameError('')
            }}
          />
        </FormField>

        <div className="input-pair">
          <FormField id="classYear" label="Class year">
            <select id="classYear" value={classYear} onChange={(event) => setClassYear(event.target.value)}>
              {classYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="major" label="Major">
            <input id="major" value={major} onChange={(event) => setMajor(event.target.value)} />
          </FormField>
        </div>

        <FormField id="bio" label="About" hint={`${bio.length}/150 characters`}>
          <textarea
            id="bio"
            rows="3"
            maxLength={150}
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder="A short intro, like what you're up for after class"
          />
        </FormField>

        <div className="form-field">
          <span className="field-label" id="interests-label">
            Interests
          </span>
          <FilterChips
            multiple
            options={interestOptions}
            selected={interests}
            onChange={setInterests}
            labelledBy="interests-label"
          />
        </div>

        <div className="form-actions">
          <button type="button" className="button button-outline" onClick={onBack}>
            Cancel
          </button>
          <button type="submit" className="button" disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default EditProfile
