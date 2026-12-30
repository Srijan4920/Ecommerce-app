// Developer helper: change an order's status so you can see every status in the app.
// (A real store would have an admin page for this; we don't, so we use this script.)
//
// Usage (run inside the backend folder):
//   node set-order-status.js <order id> <status>
//
// <order id>  the full id, or just the 6 characters shown in the app (e.g. C9D0E1)
// <status>    Processing | Shipped | Delivered | Cancelled
//
// Example:  node set-order-status.js C9D0E1 Shipped

require("dotenv").config();
const mongoose = require("mongoose");
const Order = require("./models/Order");

const STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

async function main() {
  const [idArg, statusArg] = process.argv.slice(2);
  const status = STATUSES.find((s) => s.toLowerCase() === (statusArg || "").toLowerCase());

  if (!idArg || !status) {
    console.log("Usage: node set-order-status.js <order id or last 6 characters> <status>");
    console.log("Statuses:", STATUSES.join(" | "));
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);

  const wanted = idArg.toLowerCase();
  const orders = await Order.find({}, "_id status");
  const matches = orders.filter((o) => String(o._id).toLowerCase().endsWith(wanted));

  if (matches.length === 0) {
    console.log(`No order found that ends with "${idArg}".`);
  } else if (matches.length > 1) {
    console.log(`"${idArg}" matches ${matches.length} orders. Use more characters of the id.`);
  } else {
    matches[0].status = status;
    await matches[0].save();
    console.log(`Order ${matches[0]._id} is now "${status}".`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
