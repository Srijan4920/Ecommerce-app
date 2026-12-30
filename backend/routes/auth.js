const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

const createToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

// The user details we are allowed to send to the browser (never the password)
const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  dateOfBirth: user.dateOfBirth || "",
  gender: user.gender || "",
});

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ error: "An account with this email already exists" });

    const hashed = await bcrypt.hash(password, 10); // never store the plain password
    const user = await User.create({ name, email, password: hashed });

    res.status(201).json({
      token: createToken(user._id),
      user: publicUser(user),
    });
  } catch (err) {
    res.status(500).json({ error: "Signup failed" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    // same message for both cases so attackers can't tell which part was wrong
    const invalid = () => res.status(400).json({ error: "Invalid email or password" });
    if (!user) return invalid();

    const match = await bcrypt.compare(password, user.password);
    if (!match) return invalid();

    res.json({
      token: createToken(user._id),
      user: publicUser(user),
    });
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
});

// GET /api/auth/me  -> who is logged in (used to restore a session)
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(401).json({ error: "User not found" });
    res.json({ user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ error: "Could not load user" });
  }
});

// PUT /api/auth/profile  -> update the logged-in user's personal information
// body: { firstName, lastName, email, phone, dateOfBirth, gender }
router.put("/profile", auth, async (req, res) => {
  try {
    // read a field safely: anything that is not text becomes ""
    const text = (value) => (typeof value === "string" ? value.trim() : "");

    const firstName = text(req.body.firstName);
    const lastName = text(req.body.lastName);
    const email = text(req.body.email).toLowerCase();
    const dateOfBirth = text(req.body.dateOfBirth);
    const gender = text(req.body.gender);
    // accept "98765 43210", "+91 98765-43210" etc. and keep just the 10 digits
    let phone = text(req.body.phone).replace(/[\s-]/g, "");
    if (phone.startsWith("+91")) phone = phone.slice(3);

    if (!firstName) return res.status(400).json({ error: "First name is required" });
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address" });
    }
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ error: "Please enter a valid 10-digit mobile number" });
    }
    if (!["", "male", "female", "other"].includes(gender)) {
      return res.status(400).json({ error: "Invalid gender value" });
    }
    if (dateOfBirth) {
      const dob = new Date(dateOfBirth);
      const valid = /^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) && !isNaN(dob);
      if (!valid || dob > new Date() || dob.getFullYear() < 1900) {
        return res.status(400).json({ error: "Please enter a valid date of birth" });
      }
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ error: "User not found" });

    // the email must stay unique across all accounts
    if (email !== user.email) {
      const taken = await User.findOne({ email });
      if (taken) return res.status(400).json({ error: "That email is already used by another account" });
    }

    user.name = `${firstName} ${lastName}`.trim();
    user.email = email;
    user.phone = phone;
    user.dateOfBirth = dateOfBirth;
    user.gender = gender;
    await user.save();

    res.json({ user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ error: "Could not update profile" });
  }
});

module.exports = router;
