const express = require("express");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth);

// POST /api/orders  { name, phone, address }
// The order is built from the cart stored in the database, so the
// total can't be faked by the browser.
router.post("/", async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    if (!name?.trim() || !phone?.trim() || !address?.trim()) {
      return res.status(400).json({ error: "Name, phone and address are required" });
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
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Could not load orders" });
  }
});

module.exports = router;
