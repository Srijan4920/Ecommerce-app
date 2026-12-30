import { useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../ProductCard.jsx";
import { formatOrderDate, itemCount, NO_IMAGE, shortOrderId } from "../../utils/orderFormat.js";
import StatusBadge from "./StatusBadge.jsx";

// The full page for a single order: progress, items, delivery address, totals,
// and a "Cancel order" button while the order is still Processing.
//
// Props:
//   order     - the order object
//   onBack    - function() back to the list
//   onCancel  - async function(order) that cancels the order
//   cancelling - true while the cancel request is running

const STEPS = ["Processing", "Shipped", "Delivered"];

export default function OrderDetails({ order, onBack, onCancel, cancelling }) {
  const [confirming, setConfirming] = useState(false);
  const cancelled = order.status === "Cancelled";
  const currentStep = STEPS.indexOf(order.status);
  const count = itemCount(order);

  return (
    <div className="pf-panel">
      <button className="link-btn pf-back" onClick={onBack}>
        ← Back to my orders
      </button>

      <div className="pf-panel-head">
        <div>
          <h2 className="pf-panel-title">Order #{shortOrderId(order._id)}</h2>
          <p className="pf-order-meta">
            Placed on {formatOrderDate(order.createdAt)} · {count} item{count === 1 ? "" : "s"}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Progress tracker (or a cancelled notice) */}
      {cancelled ? (
        <div className="pf-cancelled-note">This order was cancelled.</div>
      ) : (
        <ol className="pf-steps" aria-label="Order progress">
          {STEPS.map((step, i) => (
            <li key={step} className={i < currentStep ? "done" : i === currentStep ? "current" : ""}>
              <span className="dot">{i <= currentStep ? "✓" : i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      )}

      <h3 className="pf-sub-title">Items in this order</h3>
      <ul className="pf-detail-items">
        {order.items.map((item, idx) => (
          <li key={idx}>
            <img src={item.image || NO_IMAGE} alt={item.name} />
            <div className="pf-detail-info">
              {item.product ? (
                <Link to={`/product/${item.product}`} className="pf-item-name">
                  {item.name}
                </Link>
              ) : (
                <span className="pf-item-name">{item.name}</span>
              )}
              <small>
                Qty {item.quantity} × {formatPrice(item.price)}
              </small>
            </div>
            <strong>{formatPrice(item.price * item.quantity)}</strong>
          </li>
        ))}
      </ul>

      <div className="pf-detail-grid">
        <section>
          <h3 className="pf-sub-title">Delivery address</h3>
          <p className="pf-detail-text">
            <strong>{order.name}</strong>
            <br />
            {order.address}
            <br />
            📞 {order.phone}
          </p>
        </section>

        <section>
          <h3 className="pf-sub-title">Order summary</h3>
          <div className="pf-summary-row">
            <span>Items ({count})</span>
            <span>{formatPrice(order.total)}</span>
          </div>
          <div className="pf-summary-row total">
            <span>Order total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
          <p className="pf-detail-note">Demo order: no payment was taken.</p>
        </section>
      </div>

      <p className="pf-order-fullid">Full order ID: {order._id}</p>

      {order.status === "Processing" &&
        (confirming ? (
          <div className="pf-confirm">
            <span>Cancel this order?</span>
            <button className="btn pf-btn-danger" disabled={cancelling} onClick={() => onCancel(order)}>
              {cancelling ? "Cancelling..." : "Yes, cancel order"}
            </button>
            <button className="btn btn-outline" onClick={() => setConfirming(false)} disabled={cancelling}>
              Keep order
            </button>
          </div>
        ) : (
          <button className="btn btn-outline pf-cancel-btn" onClick={() => setConfirming(true)}>
            Cancel order
          </button>
        ))}
    </div>
  );
}
