import { useEffect, useRef, useState } from 'react'
import { graphqlRequest } from '../utils/graphql.js'

export function useProductSearch(term) {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const requestIdRef = useRef(0)

  useEffect(() => {
    const trimmedTerm = term.trim()

    if (!trimmedTerm) {
      setResults([])
      setLoading(false)
      setError('')
      return
    }

    const requestId = ++requestIdRef.current
    setLoading(true)
    setError('')

    graphqlRequest(
      /* GraphQL */ `
        query ProductSearch($query: String!) {
          productSearch(query: $query) {
            id
            title
            price
            category
            image
          }
        }
      `,
      { query: trimmedTerm },
    )
      .then((data) => {
        if (requestId === requestIdRef.current) {
          setResults(data.productSearch)
        }
      })
      .catch((err) => {
        if (requestId === requestIdRef.current) {
          setError(err.message || 'Search failed')
        }
      })
      .finally(() => {
        if (requestId === requestIdRef.current) {
          setLoading(false)
        }
      })
  }, [term])

  return { results, loading, error }
}
