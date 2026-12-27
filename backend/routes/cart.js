const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth); // every cart route needs a logged-in user

// Always send the cart back in the same shape the frontend uses:
// [{ product: {...full product}, quantity }]
async function sendCart(userId, res) {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  const items = (cart ? cart.items : [])
    .filter((i) => i.product) // skip products that were deleted
    .map((i) => ({ product: i.product, quantity: i.quantity }));
  res.json({ items });
}

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

// GET /api/cart
router.get("/", async (req, res) => {
  try {
    await sendCart(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not load cart" });
  }
});

// POST /api/cart  { productId, quantity }  -> add item (or increase quantity)
router.post("/", async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: "Invalid product" });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: "Product not found" });

    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const cart = await getOrCreateCart(req.user.id);
    const existing = cart.items.find((i) => i.product.toString() === productId);

    if (existing) existing.quantity += qty;
    else cart.items.push({ product: productId, quantity: qty });

    await cart.save();
    await sendCart(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not add to cart" });
  }
});

// PUT /api/cart/:productId  { quantity }  -> set quantity
router.put("/:productId", async (req, res) => {
  try {
    const qty = parseInt(req.body.quantity, 10);
    if (!qty || qty < 1) return res.status(400).json({ error: "Quantity must be at least 1" });

    const cart = await getOrCreateCart(req.user.id);
    const item = cart.items.find((i) => i.product.toString() === req.params.productId);
    if (!item) return res.status(404).json({ error: "Item not in cart" });

    item.quantity = qty;
    await cart.save();
    await sendCart(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not update cart" });
  }
});

// DELETE /api/cart/:productId  -> remove one item
router.delete("/:productId", async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
    await cart.save();
    await sendCart(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not remove item" });
  }
});

// DELETE /api/cart  -> empty the cart
router.delete("/", async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    cart.items = [];
    await cart.save();
    res.json({ items: [] });
  } catch (err) {
    res.status(500).json({ error: "Could not clear cart" });
  }
});

module.exports = router;
