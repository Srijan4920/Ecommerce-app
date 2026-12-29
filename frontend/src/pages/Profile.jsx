import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../components/ProductCard.jsx";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Profile() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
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

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      <h1 className="page-title">My Account</h1>

      <div className="profile-layout">
        <aside className="profile-card">
          <div className="avatar" aria-hidden="true">
            {initials}
          </div>
          <h2>{user.name}</h2>
          <p className="profile-email">{user.email}</p>

          <div className="profile-stats">
            <div>
              <strong>{loading ? "–" : orders.length}</strong>
              <span>Orders</span>
            </div>
            <div>
              <strong>{loading ? "–" : formatPrice(totalSpent)}</strong>
              <span>Total spent</span>
            </div>
            <div>
              <strong>{totalItems}</strong>
              <span>In cart</span>
            </div>
          </div>

          <Link to="/cart" className="btn btn-outline btn-large">
            View cart
          </Link>
          <button className="btn btn-outline btn-large logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </aside>

        <section>
          <h2 className="section-title">Order history</h2>

          {loading ? (
            <div className="orders" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="order skeleton order-ph" />
              ))}
            </div>
          ) : error ? (
            <p className="error">{error}</p>
          ) : orders.length === 0 ? (
            <div className="status success-box">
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
        </section>
      </div>
    </>
  );
}
