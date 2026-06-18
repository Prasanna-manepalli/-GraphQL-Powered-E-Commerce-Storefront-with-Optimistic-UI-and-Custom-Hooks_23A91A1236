import { useProducts } from '../hooks/useProducts.js'
import { ProductCard } from './ProductCard.jsx'

export function ProductList() {
  const { products, loading, error, hasNextPage, fetchNextPage } = useProducts()

  return (
    <section className="products-section">
      <div className="section-header">
        <h2>Featured products</h2>
        {loading ? <span className="muted-text">Loading...</span> : null}
      </div>
      {error ? <p className="inline-error">{error}</p> : null}
      <div className="product-list" data-testid="product-list">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {hasNextPage ? (
        <button
          type="button"
          className="secondary-button"
          data-testid="next-page-button"
          onClick={fetchNextPage}
          disabled={loading}
        >
          Load More
        </button>
      ) : null}
    </section>
  )
}
