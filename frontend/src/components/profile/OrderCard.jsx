import { formatPrice } from "../ProductCard.jsx";
import { formatOrderDate, itemCount, NO_IMAGE, shortOrderId } from "../../utils/orderFormat.js";
import StatusBadge from "./StatusBadge.jsx";

// One order in the list: id, date, total, status, product pictures and names,
// and a "View Order Details" button.
//
// Props:
//   order    - the order object from the server
//   onView   - function(order) called when "View Order Details" is clicked

const MAX_SHOWN = 2; // how many products to list before "+ N more"

export default function OrderCard({ order, onView }) {
  const shown = order.items.slice(0, MAX_SHOWN);
  const hidden = order.items.length - shown.length;
  const count = itemCount(order);

  return (
    <article className="pf-order">
      <header className="pf-order-head">
        <div>
          <small>Order placed</small>
          <strong>{formatOrderDate(order.createdAt)}</strong>
        </div>
        <div>
          <small>Total</small>
          <strong>{formatPrice(order.total)}</strong>
        </div>
        <div className="pf-order-ship">
          <small>Ship to</small>
          <strong>{order.name}</strong>
        </div>
        <div className="pf-order-id">
          <small>Order ID</small>
          <strong>#{shortOrderId(order._id)}</strong>
        </div>
      </header>

      <div className="pf-order-body">
        <div className="pf-order-main">
          <StatusBadge status={order.status} />

          <ul className="pf-order-items">
            {shown.map((item, idx) => (
              <li key={idx}>
                <img src={item.image || NO_IMAGE} alt="" loading="lazy" />
                <div>
                  <span className="pf-item-name">{item.name}</span>
                  <small>
                    Qty {item.quantity} · {formatPrice(item.price)} each
                  </small>
                </div>
              </li>
            ))}
          </ul>
          {hidden > 0 && (
            <p className="pf-more">
              + {hidden} more item{hidden === 1 ? "" : "s"} ({count} item{count === 1 ? "" : "s"} in total)
            </p>
          )}
        </div>

        <button className="btn btn-outline pf-view-btn" onClick={() => onView(order)}>
          View Order Details
        </button>
      </div>
    </article>
  );
}
