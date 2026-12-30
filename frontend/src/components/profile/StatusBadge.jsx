// A small coloured label for an order status:
// Processing (amber), Shipped (blue), Delivered (green), Cancelled (red).

const ICONS = { Processing: "⏳", Shipped: "🚚", Delivered: "✅", Cancelled: "✖" };

export default function StatusBadge({ status }) {
  return (
    <span className={`pf-status status-${status.toLowerCase()}`}>
      <span aria-hidden="true">{ICONS[status]}</span> {status}
    </span>
  );
}
