const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // stored as a bcrypt hash, never plain text
    phone: { type: String, default: "" }, // 10-digit Indian mobile number
    dateOfBirth: { type: String, default: "" }, // "YYYY-MM-DD" (optional)
    gender: { type: String, enum: ["", "male", "female", "other"], default: "" }, // optional
    // which emails the user wants (these only store the choice; the demo sends no emails)
    notifications: {
      orderUpdates: { type: Boolean, default: true },
      offers: { type: Boolean, default: false },
      newsletter: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
