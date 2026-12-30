import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api.js";
import { useToast } from "../../context/ToastContext.jsx";
import { ORDER_STATUSES } from "../../utils/orderFormat.js";
import OrderCard from "./OrderCard.jsx";
import OrderDetails from "./OrderDetails.jsx";

// The "My Orders" tab. It shows the list of orders (with status filters) or,
// when the address bar has ?order=<id>, the details of one order.
// Keeping the open order in the address bar makes the browser's Back button work.

export default function OrdersSection() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("order");

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = () => {
    setLoading(true);
    setError("");
    api
      .get("/orders")
      .then((res) => setOrders(res.data))
      .catch((err) => setError(getErrorMessage(err, "Could not load your orders")))
      .finally(() => setLoading(false));
  };

  useEffect(loadOrders, []);

  const openOrder = (order) => setSearchParams({ tab: "orders", order: order._id });
  const backToList = () => setSearchParams({ tab: "orders" });

  const handleCancel = async (order) => {
    setCancelling(true);
    try {
      const res = await api.put(`/orders/${order._id}/cancel`);
      // swap the updated order into the list
      setOrders((prev) => prev.map((o) => (o._id === order._id ? res.data.order : o)));
      showToast("Order cancelled");
    } catch (err) {
      showToast(getErrorMessage(err, "Could not cancel the order"), "error");
    } finally {
      setCancelling(false);
    }
  };

  // ---------- Loading / error ----------
  if (loading) {
    return (
      <div className="pf-panel" aria-hidden="true">
        <div className="skeleton line w30 tall" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton pf-order-ph" />
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <div className="pf-panel status">
        <p className="error">{error}</p>
        <button className="btn btn-primary" onClick={loadOrders}>
          Try again
        </button>
      </div>
    );
  }

  // ---------- One order ----------
  if (selectedId) {
    const order = orders.find((o) => o._id === selectedId);
    if (!order) {
      return (
        <div className="pf-panel status">
          <div className="empty-icon">🔍</div>
          <p>We couldn't find that order.</p>
          <button className="btn btn-primary" onClick={backToList}>
            Back to my orders
          </button>
        </div>
      );
    }
    return <OrderDetails order={order} onBack={backToList} onCancel={handleCancel} cancelling={cancelling} />;
  }

  // ---------- List ----------
  const counts = { All: orders.length };
  ORDER_STATUSES.forEach((s) => (counts[s] = orders.filter((o) => o.status === s).length));
  const visible = filter === "All" ? orders : orders.filter((o) => o.status === filter);

  if (orders.length === 0) {
    return (
      <div className="pf-panel status">
        <div className="empty-icon">📦</div>
        <p>You haven't placed any orders yet.</p>
        <Link to="/" className="btn btn-primary">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="pf-panel">
      <h2 className="pf-panel-title">My Orders</h2>

      <div className="pf-filters" role="tablist" aria-label="Filter orders by status">
        {["All", ...ORDER_STATUSES].map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            className={`pf-filter ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f} <span>{counts[f]}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="pf-empty-filter">No {filter.toLowerCase()} orders.</p>
      ) : (
        <div className="pf-orders">
          {visible.map((o) => (
            <OrderCard key={o._id} order={o} onView={openOrder} />
          ))}
        </div>
      )}
    </div>
  );
}
