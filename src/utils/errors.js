class AppError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

class NotFoundError extends AppError {
  constructor(code = "NOT_FOUND", message = "Resource not found.") {
    super(404, code, message);
  }
}

class BadRequestError extends AppError {
  constructor(code = "BAD_REQUEST", message = "Invalid request.") {
    super(400, code, message);
  }
}

module.exports = { AppError, NotFoundError, BadRequestError };
