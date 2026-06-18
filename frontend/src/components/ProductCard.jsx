import { useCart } from '../context/CartContext.jsx'

export function ProductCard({ product }) {
  const { addToCart } = useCart()

  return (
    <article className="product-card" data-testid={`product-card-${product.id}`}>
      <div className="product-card__image-wrap">
        {product.image ? <img src={product.image} alt={product.title} className="product-image" /> : null}
      </div>
      <div className="product-card__body">
        <div className="product-card__heading">
          <h3>{product.title}</h3>
          <span className="product-price">${product.price.toFixed(2)}</span>
        </div>
        <p className="product-category">{product.category}</p>
        <p className="product-description">{product.description}</p>
        <button
          type="button"
          className="primary-button"
          data-testid={`add-to-cart-${product.id}`}
          onClick={() => addToCart(product)}
        >
          Add to Cart
        </button>
      </div>
    </article>
  )
}
