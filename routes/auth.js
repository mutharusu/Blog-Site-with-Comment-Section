const express = require("express")
const User = require("../models/User")
const router = express.Router()

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session.userId) {
    next()
  } else {
    res.status(401).json({ message: "Not authenticated" })
  }
}

// Sign up
router.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" })
    }

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] })
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" })
    }

    // Create new user
    const user = new User({ username, email, password })
    await user.save()

    res.status(201).json({ message: "User created successfully" })
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" })
    }

    // Find user
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    // Set session
    req.session.userId = user._id
    req.session.username = user.username

    res.json({
      message: "Login successful",
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
      },
    })
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Get current user
router.get("/me", (req, res) => {
  if (req.session.userId) {
    res.json({
      _id: req.session.userId,
      username: req.session.username,
    })
  } else {
    res.status(401).json({ message: "Not authenticated" })
  }
})

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: "Logout failed" })
    }
    res.json({ message: "Logout successful" })
  })
})

module.exports = router
