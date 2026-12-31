import { Link } from "react-router-dom";
import { formatPrice } from "../ProductCard.jsx";
import { formatPhone } from "../../utils/profileFormat.js";
import { NO_IMAGE } from "../../utils/orderFormat.js";

// Step 2 of checkout: the final look at the order before placing it.
//
// Props:
//   items       - cart items: [{ product, quantity }]
//   address     - the chosen delivery address
//   onChange    - function() goes back to step 1 to pick another address
//   onPlace     - function() places the order
//   submitting  - true while the order is being placed
//   error       - error text to show, if placing the order failed

export default function OrderReview({ items, address, onChange, onPlace, submitting, error }) {
  return (
    <div className="co-panel">
      <h2 className="co-title">Review your order</h2>
      {error && <p className="error">{error}</p>}

      {/* Where it is going */}
      <section className="co-review-address">
        <div>
          <small>Delivering to</small>
          <strong>{address.fullName}</strong>
          <span className="pf-chip">{address.type === "Home" ? "🏠 Home" : "🏢 Work"}</span>
          <p>
            {address.house}, {address.street}
            <br />
            {address.city}, {address.state} - {address.pincode}
            <br />
            📞 {formatPhone(address.phone)}
          </p>
        </div>
        <button className="link-btn pf-link" onClick={onChange} disabled={submitting}>
          Change
        </button>
      </section>

      {/* What is in it */}
      <h3 className="co-sub-title">Items ({items.reduce((sum, i) => sum + i.quantity, 0)})</h3>
      <ul className="co-items">
        {items.map(({ product, quantity }) => (
          <li key={product._id}>
            <img src={product.image || NO_IMAGE} alt={product.name} />
            <div className="co-item-info">
              <Link to={`/product/${product._id}`} className="pf-item-name">
                {product.name}
              </Link>
              <small>
                Qty {quantity} × {formatPrice(product.price)}
              </small>
            </div>
            <strong>{formatPrice(product.price * quantity)}</strong>
          </li>
        ))}
      </ul>

      <button className="btn btn-primary btn-large" onClick={onPlace} disabled={submitting}>
        {submitting ? "Placing order..." : "Place Order"}
      </button>
      <p className="form-note">No real payment is taken. This is a demo.</p>
    </div>
  );
}
