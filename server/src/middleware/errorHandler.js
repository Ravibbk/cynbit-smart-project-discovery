export class AppError extends Error {
  constructor(statusCode, message, code = 'APP_ERROR', details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function notFoundApiHandler(req, res) {
  res.status(404).json({
    error: 'Route not found.',
    code: 'NOT_FOUND',
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Malformed JSON request body.',
      code: 'INVALID_JSON',
    });
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'Request payload exceeds the 32 KB limit.',
      code: 'PAYLOAD_TOO_LARGE',
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.name === 'ValidationError' || err?.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid request parameters.',
      code: 'VALIDATION_ERROR',
    });
  }

  // Never log req.body or personal data; only emit high-level failure info.
  console.error(`[server-error] ${err?.name || 'Error'}: ${err?.message || 'Unexpected failure'}`);

  return res.status(500).json({
    error: 'An unexpected server error occurred. Please try again.',
    code: 'INTERNAL_ERROR',
  });
}
