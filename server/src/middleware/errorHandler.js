/**
 * Shared API error responses.
 * Ordinary bad requests stay on the JSON error path and do not crash the server.
 * Stack traces are logged for debugging and are never sent to the browser.
 */

export function notFoundHandler(_req, res) {
  res.status(404).json({
    success: false,
    message: 'That API address was not found.',
    errors: ['That API address was not found.'],
  })
}

export function errorHandler(error, _req, res, _next) {
  const isMalformedJson =
    error?.type === 'entity.parse.failed' ||
    (error instanceof SyntaxError && error?.status === 400)

  if (isMalformedJson) {
    return res.status(400).json({
      success: false,
      message: 'The request body is not valid JSON.',
      errors: ['The request body is not valid JSON.'],
    })
  }

  if (error?.type === 'entity.too.large' || error?.status === 413) {
    return res.status(413).json({
      success: false,
      message: 'The request is too large.',
      errors: ['The request is too large.'],
    })
  }

  const statusCode = Number.isInteger(error?.statusCode) ? error.statusCode : 500
  const isServerError = statusCode >= 500

  if (process.env.NODE_ENV !== 'production') {
    const text = String(error?.message || 'Request failed')
      .replace(/AIza[0-9A-Za-z_-]+/g, '[redacted]')
      .replace(/AQ\.[0-9A-Za-z_-]+/g, '[redacted]')
    console.error(text.slice(0, 300))
  }

  return res.status(statusCode).json({
    success: false,
    message: isServerError
      ? 'Something went wrong on the server.'
      : error?.message || 'The request could not be completed.',
    errors: [],
  })
}
