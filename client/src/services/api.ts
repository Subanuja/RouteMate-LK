// Backend address for later phases.
// Vite only exposes variables that start with VITE_.
// Never put passwords or API keys in frontend environment variables.
const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL

// Local development calls the API on port 5000.
// A production build with no address uses the same website, so /api stays on Vercel.
export const API_BASE_URL =
  configuredApiBaseUrl ?? (import.meta.env.DEV ? 'http://localhost:5000' : '')

export class ApiError extends Error {
  status: number
  errors: string[]

  constructor(message: string, status: number, errors: string[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

type JsonRecord = Record<string, unknown>

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function errorMessage(body: unknown, fallback: string): string {
  if (isRecord(body) && typeof body.message === 'string' && body.message.trim()) {
    return body.message
  }
  return fallback
}

function errorList(body: unknown): string[] {
  if (!isRecord(body) || !Array.isArray(body.errors)) return []
  return body.errors.filter((item): item is string => typeof item === 'string')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new ApiError(
      'The RouteMate server could not be reached. Start the backend and try again.',
      0,
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  let body: unknown = null

  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      throw new ApiError(
        'The server returned a response that was not valid JSON.',
        response.status,
      )
    }
  }

  if (!response.ok) {
    throw new ApiError(
      errorMessage(body, 'The request could not be completed.'),
      response.status,
      errorList(body),
    )
  }

  if (body == null) {
    throw new ApiError('The server returned an empty response.', response.status)
  }

  return body as T
}

export function getJson<T>(path: string): Promise<T> {
  return request<T>(path)
}

export function postJson<T>(path: string, payload: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
