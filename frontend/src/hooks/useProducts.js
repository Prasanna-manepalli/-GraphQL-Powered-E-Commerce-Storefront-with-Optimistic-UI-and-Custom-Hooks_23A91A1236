import { useCallback, useEffect, useRef, useState } from 'react'
import { PAGE_SIZE } from '../config.js'
import { graphqlRequest } from '../utils/graphql.js'

export function useProducts() {
  const [products, setProducts] = useState([])
  const [pageInfo, setPageInfo] = useState({ endCursor: null, hasNextPage: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const requestIdRef = useRef(0)

  const fetchPage = useCallback(async (cursor = null, append = false) => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError('')

    try {
      const data = await graphqlRequest(
        /* GraphQL */ `
          query Products($first: Int!, $after: String) {
            products(first: $first, after: $after) {
              edges {
                cursor
                node {
                  id
                  title
                  price
                  description
                  category
                  image
                }
              }
              pageInfo {
                endCursor
                hasNextPage
              }
            }
          }
        `,
        { first: PAGE_SIZE, after: cursor },
      )

      if (requestId !== requestIdRef.current) {
        return
      }

      const nextProducts = data.products.edges.map((edge) => edge.node)
      setProducts((current) => (append ? [...current, ...nextProducts] : nextProducts))
      setPageInfo(data.products.pageInfo)
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(err.message || 'Unable to load products')
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    fetchPage(null, false)
  }, [fetchPage])

  const fetchNextPage = useCallback(() => {
    if (!loading && pageInfo.hasNextPage) {
      fetchPage(pageInfo.endCursor, true)
    }
  }, [fetchPage, loading, pageInfo.endCursor, pageInfo.hasNextPage])

  return {
    products,
    loading,
    error,
    hasNextPage: pageInfo.hasNextPage,
    fetchNextPage,
    refetch: () => fetchPage(null, false),
  }
}
