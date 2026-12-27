import { useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api.js";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatPrice } from "../components/ProductCard.jsx";

export default function Checkout() {
  const { user } = useAuth();
  const { items, totalPrice, clearCartLocal } = useCart();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null); // set after a successful order

  // Order confirmation screen
  if (order) {
    return (
      <div className="status success-box">
        <h1>🎉 Order placed!</h1>
        <p>Thank you, {name}. Your order has been received.</p>
        <p>
          Order ID: <strong>{order.orderId}</strong>
        </p>
        <p>
          Total: <strong>{formatPrice(order.total)}</strong> (dummy order, no payment taken)
        </p>
        <Link to="/" className="btn btn-primary">
          Continue shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="status">
        <h1>Your cart is empty</h1>
        <Link to="/" className="btn btn-primary">
          Go shopping
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !phone.trim() || !address.trim()) {
      return setError("Please fill in your name, phone and address");
    }
    if (!/^[0-9+\-\s]{7,15}$/.test(phone.trim())) {
      return setError("Please enter a valid phone number");
    }

    setSubmitting(true);
    try {
      const res = await api.post("/orders", {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      clearCartLocal();
      setOrder(res.data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not place order"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="page-title">Checkout</h1>
      <div className="cart-layout">
        <form className="form-box wide" onSubmit={handleSubmit}>
          <h2>Delivery details</h2>
          {error && <p className="error">{error}</p>}

          <label>Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />

          <label>Phone number</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />

          <label>Delivery address</label>
          <textarea rows="4" value={address} onChange={(e) => setAddress(e.target.value)} />

          <button className="btn btn-primary btn-large" disabled={submitting}>
            {submitting ? "Placing order..." : "Place Order"}
          </button>
          <p className="form-note">No real payment is taken. This is a demo.</p>
        </form>

        <aside className="summary">
          <h2>Order Summary</h2>
          {items.map(({ product, quantity }) => (
            <div className="summary-row" key={product._id}>
              <span>
                {product.name} × {quantity}
              </span>
              <span>{formatPrice(product.price * quantity)}</span>
            </div>
          ))}
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
        </aside>
      </div>
    </>
  );
}
