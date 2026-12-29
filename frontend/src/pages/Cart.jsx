import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatPrice } from "../components/ProductCard.jsx";

export default function Cart() {
  const { items, totalPrice, cartError, setQuantity, removeFromCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="status">
        <div className="empty-icon">🛒</div>
        <h1>Your cart is empty</h1>
        <p>Looks like you haven't added anything yet.</p>
        <Link to="/" className="btn btn-primary">
          Continue shopping
        </Link>
      </div>
    );
  }

  const handleCheckout = () => {
    // /checkout is protected, so guests are sent to login and brought back
    navigate("/checkout");
  };

  return (
    <>
      <h1 className="page-title">Shopping Cart</h1>
      {cartError && <p className="error">{cartError}</p>}

      <div className="cart-layout">
        <div className="cart-items">
          {items.map(({ product, quantity }) => (
            <div className="cart-row" key={product._id}>
              <img src={product.image} alt={product.name} />
              <div className="cart-info">
                <Link to={`/product/${product._id}`}>
                  <h3>{product.name}</h3>
                </Link>
                <p className="price">{formatPrice(product.price)}</p>
                <div className="qty">
                  <button onClick={() => setQuantity(product._id, quantity - 1)} aria-label="Decrease quantity">
                    −
                  </button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity(product._id, quantity + 1)} aria-label="Increase quantity">
                    +
                  </button>
                </div>
              </div>
              <div className="cart-side">
                <strong>{formatPrice(product.price * quantity)}</strong>
                <button className="link-btn danger" onClick={() => removeFromCart(product._id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span>Items</span>
            <span>{items.reduce((s, i) => s + i.quantity, 0)}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
          <button className="btn btn-primary btn-large" onClick={handleCheckout}>
            {user ? "Proceed to Checkout" : "Login to Checkout"}
          </button>
        </aside>
      </div>
    </>
  );
}
