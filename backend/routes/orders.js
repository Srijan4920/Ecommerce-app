const express = require("express");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Address = require("../models/Address");
const auth = require("../middleware/auth");

const mongoose = require("mongoose");

const router = express.Router();
router.use(auth);

// Shape an order for the browser: make sure every item has an image
// (older orders were saved without one, so we fall back to the product's current image)
function formatOrder(order) {
  const obj = order.toObject();
  obj.status = obj.status || "Processing";
  obj.items = obj.items.map((i) => ({
    product: i.product ? i.product._id || i.product : null,
    name: i.name,
    price: i.price,
    quantity: i.quantity,
    image: i.image || (i.product && i.product.image) || "",
  }));
  return obj;
}

// POST /api/orders  { addressId }
// The order is built from the cart stored in the database AND from one of the user's
// saved addresses, so neither the total nor the delivery details can be faked by the browser.
// (Older versions of the site sent { name, phone, address } as text. That still works.)
router.post("/", async (req, res) => {
  try {
    let { addressId, name, phone, address } = req.body;

    if (addressId !== undefined) {
      if (!mongoose.isValidObjectId(addressId)) {
        return res.status(400).json({ error: "Please choose a delivery address" });
      }
      // user: req.user.id means people can only use their own addresses
      const saved = await Address.findOne({ _id: addressId, user: req.user.id });
      if (!saved) {
        return res.status(404).json({ error: "Delivery address not found. Please choose another one." });
      }
      name = saved.fullName;
      phone = saved.phone;
      address = `${saved.house}, ${saved.street}, ${saved.city}, ${saved.state} - ${saved.pincode}`;
    }

    // anything that is not text counts as missing
    [name, phone, address] = [name, phone, address].map((v) => (typeof v === "string" ? v : ""));
    if (!name.trim() || !phone.trim() || !address.trim()) {
      return res.status(400).json({ error: "A delivery address is required" });
    }

    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
    const validItems = cart ? cart.items.filter((i) => i.product) : [];
    if (validItems.length === 0) {
      return res.status(400).json({ error: "Your cart is empty" });
    }

    const items = validItems.map((i) => ({
      product: i.product._id,
      name: i.product.name,
      price: i.product.price,
      quantity: i.quantity,
      image: i.product.image,
    }));
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({
      user: req.user.id,
      items,
      total,
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
    });

    cart.items = []; // clear the cart after a successful order
    await cart.save();

    res.status(201).json({ message: "Order placed successfully", orderId: order._id, total });
  } catch (err) {
    res.status(500).json({ error: "Could not place order" });
  }
});

// GET /api/orders  -> the logged-in user's past orders
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate("items.product", "image");
    res.json(orders.map(formatOrder));
  } catch (err) {
    res.status(500).json({ error: "Could not load orders" });
  }
});

// PUT /api/orders/:id/cancel  -> cancel an order (only while it is still "Processing")
router.put("/:id/cancel", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid order" });
    }
    // user: req.user.id means people can only cancel their own orders
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) return res.status(404).json({ error: "Order not found" });

    if ((order.status || "Processing") !== "Processing") {
      return res.status(400).json({ error: "Only orders that are still processing can be cancelled" });
    }

    order.status = "Cancelled";
    await order.save();
    res.json({ order: formatOrder(order) });
  } catch (err) {
    res.status(500).json({ error: "Could not cancel the order" });
  }
});

module.exports = router;
