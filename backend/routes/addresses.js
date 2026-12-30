const express = require("express");
const mongoose = require("mongoose");
const Address = require("../models/Address");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth); // every address route needs a logged-in user

const MAX_ADDRESSES = 10;

// Read a field safely: anything that is not text becomes ""
const text = (value) => (typeof value === "string" ? value.trim() : "");

// Check the request body. Returns { data } when it is fine, or { error } when it is not.
function validateAddress(body) {
  const data = {
    fullName: text(body.fullName),
    house: text(body.house),
    street: text(body.street),
    city: text(body.city),
    state: text(body.state),
    pincode: text(body.pincode),
    type: text(body.type) || "Home",
  };

  // accept "98765 43210" or "+91 98765-43210" and keep the 10 digits
  let phone = text(body.phone).replace(/[\s-]/g, "");
  if (phone.startsWith("+91")) phone = phone.slice(3);
  data.phone = phone;

  if (!data.fullName) return { error: "Full name is required" };
  if (!/^[6-9]\d{9}$/.test(data.phone)) return { error: "Please enter a valid 10-digit mobile number" };
  if (!data.house) return { error: "House / flat number is required" };
  if (!data.street) return { error: "Street / area is required" };
  if (!data.city) return { error: "City is required" };
  if (!data.state) return { error: "State is required" };
  if (!/^[1-9]\d{5}$/.test(data.pincode)) return { error: "Please enter a valid 6-digit PIN code" };
  if (!["Home", "Work"].includes(data.type)) return { error: "Address type must be Home or Work" };

  const tooLong = [data.fullName, data.house, data.street, data.city, data.state].some((v) => v.length > 100);
  if (tooLong) return { error: "One of the fields is too long" };

  return { data };
}

// Always answer with the user's full list (default first, then newest),
// so the frontend can simply replace what it has.
async function sendList(userId, res, status = 200) {
  const addresses = await Address.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 });
  res.status(status).json({ addresses });
}

// Make one address the default and clear the flag on all the others
async function makeDefault(userId, address) {
  await Address.updateMany({ user: userId, _id: { $ne: address._id } }, { isDefault: false });
  address.isDefault = true;
  await address.save();
}

// GET /api/addresses
router.get("/", async (req, res) => {
  try {
    await sendList(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not load addresses" });
  }
});

// POST /api/addresses  -> add a new address
router.post("/", async (req, res) => {
  try {
    const { data, error } = validateAddress(req.body);
    if (error) return res.status(400).json({ error });

    const count = await Address.countDocuments({ user: req.user.id });
    if (count >= MAX_ADDRESSES) {
      return res.status(400).json({ error: `You can save up to ${MAX_ADDRESSES} addresses` });
    }

    const address = await Address.create({ ...data, user: req.user.id, isDefault: false });
    // the very first address is always the default; later ones only if asked
    if (count === 0 || req.body.isDefault === true) await makeDefault(req.user.id, address);

    await sendList(req.user.id, res, 201);
  } catch (err) {
    res.status(500).json({ error: "Could not save the address" });
  }
});

// PUT /api/addresses/:id/default  -> set as default
// (declared before "/:id" so "default" is not mistaken for part of an id)
router.put("/:id/default", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid address" });
    const address = await Address.findOne({ _id: req.params.id, user: req.user.id });
    if (!address) return res.status(404).json({ error: "Address not found" });

    await makeDefault(req.user.id, address);
    await sendList(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not set the default address" });
  }
});

// PUT /api/addresses/:id  -> edit an address
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid address" });
    const { data, error } = validateAddress(req.body);
    if (error) return res.status(400).json({ error });

    // user: req.user.id means people can only touch their own addresses
    const address = await Address.findOne({ _id: req.params.id, user: req.user.id });
    if (!address) return res.status(404).json({ error: "Address not found" });

    Object.assign(address, data);
    await address.save();
    if (req.body.isDefault === true && !address.isDefault) await makeDefault(req.user.id, address);

    await sendList(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not update the address" });
  }
});

// DELETE /api/addresses/:id
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid address" });
    const address = await Address.findOne({ _id: req.params.id, user: req.user.id });
    if (!address) return res.status(404).json({ error: "Address not found" });

    const wasDefault = address.isDefault;
    await address.deleteOne();

    // if the default was deleted, promote the newest remaining address
    if (wasDefault) {
      const next = await Address.findOne({ user: req.user.id }).sort({ createdAt: -1 });
      if (next) await makeDefault(req.user.id, next);
    }

    await sendList(req.user.id, res);
  } catch (err) {
    res.status(500).json({ error: "Could not delete the address" });
  }
});

module.exports = router;
