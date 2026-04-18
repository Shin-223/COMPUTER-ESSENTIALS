// Backend configuration
// If VITE_API_BASE_URL is not set or backend is offline, the app uses mock/local mode.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export const IS_MOCK_MODE = import.meta.env.VITE_USE_MOCK === '1' || !API_BASE_URL
