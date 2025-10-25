const express = require("express")
const Comment = require("../models/Comment")
const Post = require("../models/Post")
const router = express.Router()

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session.userId) {
    next()
  } else {
    res.status(401).json({ message: "Not authenticated" })
  }
}

// Get comments for a post
router.get("/", async (req, res) => {
  try {
    const { postId } = req.query

    if (!postId) {
      return res.status(400).json({ message: "Post ID is required" })
    }

    const comments = await Comment.find({ post: postId }).populate("author", "username email").sort({ createdAt: -1 })

    res.json(comments)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Create comment
router.post("/", isAuthenticated, async (req, res) => {
  try {
    const { content, postId } = req.body

    // Validation
    if (!content || !postId) {
      return res.status(400).json({ message: "Content and post ID are required" })
    }

    // Check if post exists
    const post = await Post.findById(postId)
    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    const comment = new Comment({
      content,
      author: req.session.userId,
      post: postId,
    })

    await comment.save()
    await comment.populate("author", "username email")

    res.status(201).json(comment)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Delete comment
router.delete("/:id", isAuthenticated, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" })
    }

    // Check if user is the author
    if (comment.author.toString() !== req.session.userId) {
      return res.status(403).json({ message: "Not authorized to delete this comment" })
    }

    await Comment.findByIdAndDelete(req.params.id)
    res.json({ message: "Comment deleted successfully" })
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

module.exports = router
