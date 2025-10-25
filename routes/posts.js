const express = require("express")
const Post = require("../models/Post")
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

// Get all posts
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find().populate("author", "username email").sort({ createdAt: -1 })
    res.json(posts)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Get single post
router.get("/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate("author", "username email")
    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }
    res.json(post)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Create post
router.post("/", isAuthenticated, async (req, res) => {
  try {
    const { title, content } = req.body

    // Validation
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" })
    }

    const post = new Post({
      title,
      content,
      author: req.session.userId,
    })

    await post.save()
    await post.populate("author", "username email")

    res.status(201).json(post)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Update post
router.put("/:id", isAuthenticated, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    // Check if user is the author
    if (post.author.toString() !== req.session.userId) {
      return res.status(403).json({ message: "Not authorized to update this post" })
    }

    const { title, content } = req.body
    if (title) post.title = title
    if (content) post.content = content
    post.updatedAt = Date.now()

    await post.save()
    await post.populate("author", "username email")

    res.json(post)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Delete post
router.delete("/:id", isAuthenticated, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    // Check if user is the author
    if (post.author.toString() !== req.session.userId) {
      return res.status(403).json({ message: "Not authorized to delete this post" })
    }

    await Post.findByIdAndDelete(req.params.id)
    res.json({ message: "Post deleted successfully" })
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

module.exports = router
