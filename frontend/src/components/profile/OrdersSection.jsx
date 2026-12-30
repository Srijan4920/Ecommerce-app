import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api.js";
import { formatPrice } from "../ProductCard.jsx";

// NOTE: this is the order history we already had. It will be redesigned in step 4
// (status badges, product images, order details).

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function OrdersSection() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null); // which order is expanded

  useEffect(() => {
    api
      .get("/orders")
      .then((res) => setOrders(res.data))
      .catch((err) => setError(getErrorMessage(err, "Could not load your orders")))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pf-panel">
      <h2 className="pf-panel-title">My Orders</h2>

      {loading ? (
        <div className="orders" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="order skeleton order-ph" />
          ))}
        </div>
      ) : error ? (
        <p className="error">{error}</p>
      ) : orders.length === 0 ? (
        <div className="status">
          <div className="empty-icon">📦</div>
          <p>You haven't placed any orders yet.</p>
          <Link to="/" className="btn btn-primary">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="orders">
          {orders.map((o) => {
            const open = openId === o._id;
            const count = o.items.reduce((s, i) => s + i.quantity, 0);
            return (
              <div className="order" key={o._id}>
                <button
                  className="order-head"
                  onClick={() => setOpenId(open ? null : o._id)}
                  aria-expanded={open}
                >
                  <div>
                    <strong>Order #{o._id.slice(-6).toUpperCase()}</strong>
                    <small>
                      {formatDate(o.createdAt)} · {count} item{count === 1 ? "" : "s"}
                    </small>
                  </div>
                  <div className="order-total">
                    <strong>{formatPrice(o.total)}</strong>
                    <span className={`chevron ${open ? "up" : ""}`}>▾</span>
                  </div>
                </button>

                {open && (
                  <div className="order-body">
                    <ul>
                      {o.items.map((i, idx) => (
                        <li key={idx}>
                          <span>
                            {i.name} × {i.quantity}
                          </span>
                          <span>{formatPrice(i.price * i.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="order-ship">
                      <strong>Delivering to:</strong> {o.name}, {o.phone}
                      <br />
                      {o.address}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
