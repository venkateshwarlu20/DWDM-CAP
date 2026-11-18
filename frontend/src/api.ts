const configuredApi = import.meta.env.VITE_API_URL?.trim()

export const API_BASE = (configuredApi || 'http://localhost:8000/api').replace(/\/+$/, '')
