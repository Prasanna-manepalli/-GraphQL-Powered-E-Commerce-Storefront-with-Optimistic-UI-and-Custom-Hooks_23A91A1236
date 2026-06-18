export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/graphql'
export const PAGE_SIZE = Number(import.meta.env.VITE_PAGE_SIZE || 5)
export const DEBOUNCE_MS = Number(import.meta.env.VITE_DEBOUNCE_MS || 300)
export const QUERY_CACHE_TTL_MS = Number(import.meta.env.VITE_QUERY_CACHE_TTL_MS || 30000)
