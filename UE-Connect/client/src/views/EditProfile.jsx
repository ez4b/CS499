import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import FilterChips from '../components/FilterChips.jsx'
import FormField from '../components/FormField.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { classYears, interestOptions } from '../data/mockData.js'

// Edit Profile: changes are kept in local state until "Save Changes" is pressed.
function EditProfile({ profile, onSave, onBack }) {
  const [name, setName] = useState(profile.name)
  const [classYear, setClassYear] = useState(profile.classYear)
  const [bio, setBio] = useState(profile.bio)
  const [interests, setInterests] = useState(profile.interests)
  const [nameError, setNameError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim()) {
      setNameError('Display name cannot be empty.')
      return
    }
    onSave({ name: name.trim(), classYear, bio: bio.trim(), interests })
  }

  return (
    <div className="view view-narrow">
      <PageHeader title="Edit Profile" onBack={onBack} />

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <div className="edit-avatar">
          <Avatar name={name || '?'} size="lg" />
          <span className="muted small">Profile photos are planned for a later milestone.</span>
        </div>

        <FormField id="displayName" label="Display Name" error={nameError}>
          <input
            id="displayName"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setNameError('')
            }}
          />
        </FormField>

        <FormField id="classYear" label="Class Year">
          <select id="classYear" value={classYear} onChange={(event) => setClassYear(event.target.value)}>
            {classYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="bio" label="Bio" hint={`${bio.length}/150 characters`}>
          <textarea
            id="bio"
            rows="3"
            maxLength={150}
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder="A short intro, like your major or residence hall"
          />
        </FormField>

        <div className="form-field">
          <span className="field-label">Interests</span>
          <FilterChips
            multiple
            options={interestOptions}
            selected={interests}
            onChange={setInterests}
            label="Interests"
          />
        </div>

        <div className="form-actions">
          <button type="button" className="button button-outline" onClick={onBack}>
            Cancel
          </button>
          <button type="submit" className="button">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  )
}

export default EditProfile
