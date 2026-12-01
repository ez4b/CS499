// An error that carries an HTTP status code. Routes throw these and the
// error handler in app.js turns them into JSON responses.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
