import { useEffect } from 'react'
import { CartProvider } from './context/CartContext.jsx'
import { triggerBatchFetch } from './utils/batchLoader.js'
import { CartSummary } from './components/CartSummary.jsx'
import { ErrorToast } from './components/ErrorToast.jsx'
import { ProductList } from './components/ProductList.jsx'
import { SearchBar } from './components/SearchBar.jsx'

function AppShell() {
  useEffect(() => {
    window.triggerBatchFetch = triggerBatchFetch

    return () => {
      delete window.triggerBatchFetch
    }
  }, [])

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">GraphQL storefront</p>
          <h1>Fast shopping with custom hooks</h1>
          <p className="hero-copy">
            Cursor-based pagination, debounced search, optimistic cart updates, and batched product lookups.
          </p>
        </div>
        <CartSummary />
      </header>

      <ErrorToast />
      <SearchBar />
      <ProductList />

      <section className="batch-demo">
        <h2>Batching demo</h2>
        <p>
          Open the browser console and run <strong>window.triggerBatchFetch()</strong> to fetch three product details in a single batched GraphQL request.
        </p>
      </section>
    </div>
  )
}

export default function App() {
  return (
    <CartProvider>
      <AppShell />
    </CartProvider>
  )
}
