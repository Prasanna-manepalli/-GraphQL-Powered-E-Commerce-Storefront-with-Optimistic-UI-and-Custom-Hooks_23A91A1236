import { useCart } from '../context/CartContext.jsx'

export function ErrorToast() {
  const { error, dismissError } = useCart()

  if (!error) {
    return null
  }

  return (
    <div className="error-toast" data-testid="error-toast" role="alert">
      <span>{error}</span>
      <button type="button" className="text-button" onClick={dismissError}>
        Dismiss
      </button>
    </div>
  )
}
