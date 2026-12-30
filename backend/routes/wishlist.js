const express = require("express");
const mongoose = require("mongoose");
const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth); // every wishlist route needs a logged-in user

// Always answer with the full wishlist: [{ ...full product }], newest saved first.
async function sendWishlist(userId, res) {
  const wishlist = await Wishlist.findOne({ user: userId }).populate("products");
  const items = (wishlist ? wishlist.products : [])
    .filter((p) => p) // skip products that were deleted from the store
    .reverse(); // products are stored oldest-first
  res.json({ items });
}

// GET /api/wishlist
router.get("/", async (req, res) => {
  try {
    await sendWishlist(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not load your wishlist" });
  }
});

// POST /api/wishlist/:productId  -> save a product
router.post("/:productId", async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ error: "Invalid product" });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: "Product not found" });

    // $addToSet adds the id only if it is not already there, so double clicks are harmless
    await Wishlist.findOneAndUpdate(
      { user: req.user.id },
      { $addToSet: { products: productId } },
      { upsert: true, new: true }
    );
    await sendWishlist(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not save to your wishlist" });
  }
});

// DELETE /api/wishlist/:productId  -> remove a product
router.delete("/:productId", async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ error: "Invalid product" });

    await Wishlist.updateOne({ user: req.user.id }, { $pull: { products: productId } });
    await sendWishlist(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not remove from your wishlist" });
  }
});

module.exports = router;
