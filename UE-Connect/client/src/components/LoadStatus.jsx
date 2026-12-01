// Shows a loading spinner or an error with a Retry button while activities load.
// Once the data is ready it simply renders its children.
function LoadStatus({ status, error, onRetry, children }) {
  if (status === 'loading') {
    return (
      <div className="load-status" role="status">
        <span className="spinner" aria-hidden="true" />
        <p className="muted">Loading activities...</p>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="load-status load-error" role="alert">
        <p className="empty-title">Couldn't load activities</p>
        <p className="muted">{error}</p>
        <button type="button" className="button" onClick={onRetry}>
          Try Again
        </button>
      </div>
    )
  }

  return children
}

export default LoadStatus
