import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { clearGraphQLCache, graphqlRequest } from '../utils/graphql.js'

const CartContext = createContext(null)

function normalizeCartItem(item) {
  return {
    id: item.id,
    quantity: item.quantity,
    product: item.product,
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([])
  const [error, setError] = useState('')

  const dismissError = useCallback(() => setError(''), [])

  const applyServerCart = useCallback((serverCart) => {
    setCartItems(serverCart.items.map(normalizeCartItem))
    clearGraphQLCache()
  }, [])

  const addToCart = useCallback(async (product) => {
    const snapshot = cartItems
    const tempId = `temp-${Date.now()}-${Math.random().toString(16).slice(2)}`
    const optimisticItem = {
      id: tempId,
      quantity: 1,
      product,
    }

    setCartItems((current) => [...current, optimisticItem])
    setError('')

    try {
      const data = await graphqlRequest(
        /* GraphQL */ `
          mutation AddToCart($productId: ID!) {
            addToCart(productId: $productId) {
              id
              totalItems
              totalPrice
              items {
                id
                quantity
                product {
                  id
                  title
                  price
                  category
                  image
                }
              }
            }
          }
        `,
        { productId: product.id },
        { cache: false },
      )

      applyServerCart(data.addToCart)
    } catch (err) {
      setCartItems(snapshot)
      setError(err.message || 'Unable to add item to cart')
      setTimeout(() => setError(''), 3000)
    }
  }, [applyServerCart, cartItems])

  const removeFromCart = useCallback(async (itemId) => {
    const snapshot = cartItems
    setCartItems((current) => current.filter((item) => item.id !== itemId))
    setError('')

    try {
      const data = await graphqlRequest(
        /* GraphQL */ `
          mutation RemoveFromCart($itemId: ID!) {
            removeFromCart(itemId: $itemId) {
              id
              totalItems
              totalPrice
              items {
                id
                quantity
                product {
                  id
                  title
                  price
                  category
                  image
                }
              }
            }
          }
        `,
        { itemId },
        { cache: false },
      )

      applyServerCart(data.removeFromCart)
    } catch (err) {
      setCartItems(snapshot)
      setError(err.message || 'Unable to remove item from cart')
      setTimeout(() => setError(''), 3000)
    }
  }, [applyServerCart, cartItems])

  const value = useMemo(() => {
    const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

    return {
      cartItems,
      cartCount,
      error,
      addToCart,
      removeFromCart,
      dismissError,
    }
  }, [addToCart, cartItems, dismissError, error, removeFromCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }

  return context
}
