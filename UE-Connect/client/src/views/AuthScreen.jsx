import { useState } from 'react'
import { isApiEnabled } from '../api/client.js'
import Avatar from '../components/Avatar.jsx'
import FilterChips from '../components/FilterChips.jsx'
import FormField from '../components/FormField.jsx'
import Icon from '../components/Icon.jsx'
import { DEMO_PASSWORD, classYears, interestOptions, users } from '../data/mockData.js'
import { personSubtitle, shortName } from '../utils/helpers.js'

const UE_EMAIL = /^[a-z0-9._%+-]+@evansville\.edu$/i
const EMPTY_SIGN_UP = { name: '', email: '', password: '', classYear: 'First-year', major: '', interests: [] }

// Welcome / Sign in and Set Up Profile (Milestone 1 wireframes, Figma styling).
// The server checks passwords against bcrypt hashes and returns a session token.
function AuthScreen({ onSignIn, onRegister, notice }) {
  const [mode, setMode] = useState('signIn') // "signIn" or "signUp"
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [form, setForm] = useState(EMPTY_SIGN_UP)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(action, newErrors) {
    setErrors(newErrors)
    setFormError('')
    if (Object.keys(newErrors).length > 0) return
    setBusy(true)
    const result = await action()
    setBusy(false)
    if (!result.ok) {
      setFormError(result.error)
      if (result.details) setErrors(result.details)
    }
  }

  function handleSignIn(event) {
    event.preventDefault()
    const newErrors = {}
    if (!UE_EMAIL.test(email.trim())) newErrors.email = 'Use your UE email (name@evansville.edu).'
    if (!password) newErrors.password = 'Enter your password.'
    submit(() => onSignIn(email, password), newErrors)
  }

  function handleSignUp(event) {
    event.preventDefault()
    const newErrors = {}
    if (!form.name.trim()) newErrors.name = 'Add your name so people know who you are.'
    if (!UE_EMAIL.test(form.email.trim())) newErrors.email = 'Use your UE email (name@evansville.edu).'
    if (form.password.length < 8) newErrors.password = 'Use at least 8 characters.'
    submit(
      () => onRegister({ ...form, name: form.name.trim(), email: form.email.trim().toLowerCase(), major: form.major.trim() }),
      newErrors,
    )
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function switchMode(next) {
    setMode(next)
    setErrors({})
    setFormError('')
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <h1>UE Connect</h1>
          <p className="muted">Find people, join activities, and be part of campus life.</p>
        </div>

        {notice && <p className="banner banner-muted">{notice}</p>}

        {formError && (
          <p className="alert alert-danger" role="alert">
            <Icon name="alert" size={16} />
            {formError}
          </p>
        )}

        {mode === 'signIn' ? (
          <>
            <form className="form" onSubmit={handleSignIn} noValidate>
              <FormField id="signin-email" label="UE email" required error={errors.email}>
                <input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setErrors({})
                  }}
                  placeholder="name@evansville.edu"
                />
              </FormField>
              <FormField id="signin-password" label="Password" required error={errors.password}>
                <input
                  id="signin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setErrors({})
                  }}
                />
              </FormField>
              <button type="submit" className="button full-width" disabled={busy}>
                {busy ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className="auth-switch">
              New to UE Connect?{' '}
              <button type="button" className="button-link" onClick={() => switchMode('signUp')}>
                Create an account
              </button>
            </p>

            <section className="auth-demo">
              <h2 className="list-label">Demo accounts</h2>
              <p className="muted small">
                Sample students for trying the app. Tap one to sign in, or use their email with the password{' '}
                <strong>{DEMO_PASSWORD}</strong>.
              </p>
              <div className="card list-card">
                {users.slice(0, 6).map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    className="demo-account"
                    disabled={busy}
                    onClick={() => submit(() => onSignIn(user.email, DEMO_PASSWORD), {})}
                  >
                    <Avatar name={user.name} id={user.id} />
                    <span className="person-text">
                      <span className="person-name">{shortName(user.name)}</span>
                      <span className="person-subtitle">
                        {personSubtitle(user)} · {user.email}
                      </span>
                    </span>
                    <Icon name="chevronRight" size={18} className="chevron" />
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          <form className="form" onSubmit={handleSignUp} noValidate>
            <h2 className="section-heading">Set up your profile</h2>
            <FormField id="signup-name" label="Name" required error={errors.name}>
              <input id="signup-name" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Bakhrom N." />
            </FormField>
            <FormField id="signup-email" label="UE email" required error={errors.email}>
              <input
                id="signup-email"
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="name@evansville.edu"
              />
            </FormField>
            <FormField id="signup-password" label="Password" required error={errors.password} hint="At least 8 characters.">
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
              />
            </FormField>
            <div className="input-pair">
              <FormField id="signup-year" label="Class year" required error={errors.classYear}>
                <select id="signup-year" value={form.classYear} onChange={(e) => update('classYear', e.target.value)}>
                  {classYears.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField id="signup-major" label="Major" error={errors.major}>
                <input id="signup-major" value={form.major} onChange={(e) => update('major', e.target.value)} />
              </FormField>
            </div>
            <div className="form-field">
              <span className="field-label" id="signup-interests">
                Choose interests
              </span>
              <FilterChips
                multiple
                options={interestOptions}
                selected={form.interests}
                onChange={(interests) => update('interests', interests)}
                labelledBy="signup-interests"
              />
            </div>
            <button type="submit" className="button full-width" disabled={busy}>
              {busy ? 'Creating account...' : 'Continue'}
            </button>
            <p className="auth-switch">
              Already have an account?{' '}
              <button type="button" className="button-link" onClick={() => switchMode('signIn')}>
                Sign in
              </button>
            </p>
          </form>
        )}

        <p className="auth-disclaimer">
          <Icon name="lock" size={14} />
          {isApiEnabled
            ? 'Passwords are stored only as bcrypt hashes, and each sign-in gets its own session token.'
            : 'Demo mode (no server): accounts are checked in your browser and nothing is saved.'}
        </p>
      </div>
    </main>
  )
}

export default AuthScreen
