import Icon from './Icon.jsx'

// Label (with a red * when required) + input + error message or hint.
function FormField({ id, label, required, error, hint, children }) {
  return (
    <div className={`form-field${error ? ' has-error' : ''}`}>
      <label htmlFor={id} id={`${id}-label`}>
        {label}
        {required && <span className="required"> *</span>}
      </label>
      {children}
      {error ? (
        <p className="field-error" id={`${id}-error`}>
          <Icon name="alert" size={14} />
          {error}
        </p>
      ) : (
        hint && <p className="field-hint">{hint}</p>
      )}
    </div>
  )
}

export default FormField
