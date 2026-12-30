const mongoose = require("mongoose");

// One saved delivery address. A user can have several; exactly one is the default.
const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true }, // 10-digit mobile number
    house: { type: String, required: true, trim: true }, // house / flat number
    street: { type: String, required: true, trim: true }, // street / area
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true }, // 6 digits
    type: { type: String, enum: ["Home", "Work"], default: "Home" },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Address", addressSchema);
