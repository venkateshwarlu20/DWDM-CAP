const configuredApi = import.meta.env.VITE_API_URL?.trim()

// In production, proxy API calls through the site origin so browsers send the
// HttpOnly session cookie reliably. Keep the configurable direct URL for local
// development and other non-production setups.
export const API_BASE = (import.meta.env.PROD ? '/api' : configuredApi || 'http://localhost:8000/api').replace(/\/+$/, '')
