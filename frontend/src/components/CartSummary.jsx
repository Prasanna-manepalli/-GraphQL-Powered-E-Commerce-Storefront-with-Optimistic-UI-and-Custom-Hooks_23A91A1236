import { useCart } from '../context/CartContext.jsx'

export function CartSummary() {
  const { cartCount, cartItems, removeFromCart } = useCart()

  return (
    <aside className="cart-panel">
      <div className="cart-panel__header">
        <h2>Cart</h2>
        <span data-testid="cart-count" className="cart-count">
          {cartCount}
        </span>
      </div>
      {cartItems.length ? (
        <ul className="cart-list">
          {cartItems.map((item) => (
            <li key={item.id} className="cart-item">
              <div>
                <strong>{item.product.title}</strong>
                <p>
                  {item.quantity} × ${item.product.price.toFixed(2)}
                </p>
              </div>
              <button type="button" className="text-button" onClick={() => removeFromCart(item.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-state">Your cart is empty.</p>
      )}
    </aside>
  )
}
