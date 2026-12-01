// 404 for any /api route that does not exist.
export function notFound(req, res) {
  res.status(404).json({ error: `No API route for ${req.method} ${req.originalUrl}` });
}

// Turns any thrown error into a JSON response.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Body that is not valid JSON
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON.' });
  }

  // Errors we threw on purpose (validation, not found, conflicts, ...)
  if (err.status && err.status < 500) {
    const body = { error: err.message };
    if (err.details) body.details = err.details;
    return res.status(err.status).json(body);
  }

  // Anything else is a bug or a database problem. Log it, but do not send details to the client.
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
}
