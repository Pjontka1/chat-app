class HttpError extends Error {
  constructor(status, message, errors = {}) {
    super(message);
    this.status = status;
    this.name = this.constructor.name;
    this.errors = errors;
  }
}

export default HttpError;
