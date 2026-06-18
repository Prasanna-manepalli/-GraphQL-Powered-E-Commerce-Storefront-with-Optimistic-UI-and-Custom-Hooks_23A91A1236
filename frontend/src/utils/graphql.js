import { API_URL, QUERY_CACHE_TTL_MS } from '../config.js'

const queryCache = new Map()

function cacheKey(query, variables) {
  return JSON.stringify({ query, variables })
}

function readCache(key) {
  const entry = queryCache.get(key)
  if (!entry) {
    return null
  }

  if (Date.now() > entry.expiresAt) {
    queryCache.delete(key)
    return null
  }

  return entry.payload
}

function writeCache(key, payload) {
  queryCache.set(key, {
    payload,
    expiresAt: Date.now() + QUERY_CACHE_TTL_MS,
  })
}

export function clearGraphQLCache() {
  queryCache.clear()
}

export async function graphqlRequest(query, variables = {}, options = {}) {
  const key = cacheKey(query, variables)
  const shouldCache = options.cache !== false

  if (shouldCache) {
    const cached = readCache(key)
    if (cached) {
      return cached
    }
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  })

  const payload = await response.json()

  if (!response.ok || payload.errors?.length) {
    const message = payload.errors?.[0]?.message || 'GraphQL request failed'
    throw new Error(message)
  }

  if (shouldCache) {
    writeCache(key, payload.data)
  }

  return payload.data
}
