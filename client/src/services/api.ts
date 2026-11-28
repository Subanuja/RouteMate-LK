// Backend address for later phases.
// Vite only exposes variables that start with VITE_.
// Never put passwords or API keys in frontend environment variables.
const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL

export const API_BASE_URL =
  configuredApiBaseUrl ?? 'http://localhost:5000'
