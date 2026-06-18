import { useState } from 'react'
import { DEBOUNCE_MS } from '../config.js'
import { useDebounce } from '../hooks/useDebounce.js'
import { useProductSearch } from '../hooks/useProductSearch.js'

export function SearchBar() {
  const [value, setValue] = useState('')
  const debouncedValue = useDebounce(value, DEBOUNCE_MS)
  const { results, loading, error } = useProductSearch(debouncedValue)

  return (
    <section className="search-panel">
      <label className="search-label" htmlFor="search-input">
        Search products
      </label>
      <input
        id="search-input"
        data-testid="search-input"
        className="search-input"
        type="search"
        placeholder="Type to search for products"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />

      <div className="search-meta">
        {loading ? <span>Searching...</span> : null}
        {error ? <span className="inline-error">{error}</span> : null}
      </div>

      {debouncedValue.trim() ? (
        <div className="search-results" aria-live="polite">
          <h3>Search results</h3>
          {results.length ? (
            <div className="product-grid compact-grid">
              {results.map((product) => (
                <article key={product.id} className="product-card compact-card">
                  <div className="product-card__body">
                    <h4>{product.title}</h4>
                    <p>{product.category}</p>
                    <strong>${product.price.toFixed(2)}</strong>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="empty-state">No products matched your search.</p>
          )}
        </div>
      ) : null}
    </section>
  )
}
