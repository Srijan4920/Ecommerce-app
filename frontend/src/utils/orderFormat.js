// Helpers shared by the order components.

export const ORDER_STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

// "65a1b2c3d4e5f6a7b8c9d0e1" -> "C9D0E1"  (the short id shown to the customer)
export const shortOrderId = (id) => id.slice(-6).toUpperCase();

// "2026-12-27T10:00:00Z" -> "27 Dec 2026"
export const formatOrderDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const itemCount = (order) => order.items.reduce((sum, i) => sum + i.quantity, 0);

// Shown when an item has no picture (for example, its product was deleted)
export const NO_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><rect width='100%' height='100%' fill='#e5e7eb'/><text x='50%' y='55%' font-size='42' text-anchor='middle'>📦</text></svg>"
  );
