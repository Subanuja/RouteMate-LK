/**
 * Simple per-address limit so one browser cannot flood the Gemini API.
 */

const WINDOW_MS = 60_000
const LIMIT = 20
const hits = new Map()

export function chatRateLimit(req, res, next) {
  const address = req.ip || 'local'
  const now = Date.now()
  const recent = (hits.get(address) ?? []).filter((time) => now - time < WINDOW_MS)

  if (recent.length >= LIMIT) {
    return res.status(429).json({
      success: false,
      message: 'Too many messages. Please wait a minute and try again.',
      errors: ['Too many messages. Please wait a minute and try again.'],
    })
  }

  recent.push(now)
  hits.set(address, recent)
  return next()
}
