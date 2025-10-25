const state = {
  currentUser: null,
  currentPage: "home",
  posts: [],
  currentPost: null,
  comments: [],
  loading: false,
  error: null,
}

const refreshIntervals = {}

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  checkAuth()
  render()
})

// Check if user is authenticated
async function checkAuth() {
  try {
    const response = await fetch("/api/auth/me")
    if (response.ok) {
      state.currentUser = await response.json()
    }
  } catch (err) {
    console.error("Auth check failed:", err)
  }
}

// Render app
function render() {
  const app = document.getElementById("app")

  if (state.currentPage === "signup") {
    app.innerHTML = renderSignup()
  } else if (state.currentPage === "login") {
    app.innerHTML = renderLogin()
  } else if (state.currentPage === "home") {
    app.innerHTML = renderHome()
  } else if (state.currentPage === "post") {
    app.innerHTML = renderPost()
  } else if (state.currentPage === "add-post") {
    app.innerHTML = renderAddPost()
  }

  attachEventListeners()
}

// Navigation
function navigateTo(page) {
  state.currentPage = page
  state.error = null
  render()
}

// Render navigation
function renderNav() {
  const navLinks = state.currentUser
    ? `
    <li><a onclick="navigateTo('add-post')" style="cursor: pointer;">New Post</a></li>
    <li><span style="color: #95a5a6;">|</span></li>
    <li><span style="color: #7f8c8d;">${state.currentUser.username}</span></li>
    <li><a onclick="logout()" style="cursor: pointer;">Logout</a></li>
  `
    : `
    <li><a onclick="navigateTo('login')" style="cursor: pointer;">Login</a></li>
    <li><a onclick="navigateTo('signup')" style="cursor: pointer;">Sign Up</a></li>
  `

  return `
    <nav>
      <div class="container">
        <h1>📝 Blog</h1>
        <ul>
          <li><a onclick="navigateTo('home')" style="cursor: pointer;">Home</a></li>
          ${navLinks}
        </ul>
      </div>
    </nav>
  `
}

// Render signup page
function renderSignup() {
  return `
    ${renderNav()}
    <div class="container">
      <form id="signup-form">
        <h2>Create Your Account</h2>
        ${state.error ? `<div class="alert alert-error">${state.error}</div>` : ""}
        <div id="signup-message"></div>
        <div class="form-group">
          <label for="signup-username">Username</label>
          <input type="text" id="signup-username" placeholder="Choose a username" required>
        </div>
        <div class="form-group">
          <label for="signup-email">Email</label>
          <input type="email" id="signup-email" placeholder="your@email.com" required>
        </div>
        <div class="form-group">
          <label for="signup-password">Password</label>
          <input type="password" id="signup-password" placeholder="At least 6 characters" required>
        </div>
        <button type="submit" ${state.loading ? "disabled" : ""}>
          ${state.loading ? "Creating Account..." : "Sign Up"}
        </button>
        <p style="margin-top: 1rem; text-align: center; color: #7f8c8d;">
          Already have an account? <a onclick="navigateTo('login')" style="color: #3498db; cursor: pointer; text-decoration: underline;">Login here</a>
        </p>
      </form>
    </div>
  `
}

// Render login page
function renderLogin() {
  return `
    ${renderNav()}
    <div class="container">
      <form id="login-form">
        <h2>Welcome Back</h2>
        ${state.error ? `<div class="alert alert-error">${state.error}</div>` : ""}
        <div id="login-message"></div>
        <div class="form-group">
          <label for="login-email">Email</label>
          <input type="email" id="login-email" placeholder="your@email.com" required>
        </div>
        <div class="form-group">
          <label for="login-password">Password</label>
          <input type="password" id="login-password" placeholder="Your password" required>
        </div>
        <button type="submit" ${state.loading ? "disabled" : ""}>
          ${state.loading ? "Logging in..." : "Login"}
        </button>
        <p style="margin-top: 1rem; text-align: center; color: #7f8c8d;">
          Don't have an account? <a onclick="navigateTo('signup')" style="color: #3498db; cursor: pointer; text-decoration: underline;">Sign up here</a>
        </p>
      </form>
    </div>
  `
}

// Render home page (MODIFIED to show login prompt when logged out)
function renderHome() {
  const postsHtml = state.posts
    .map(
      (post) => `
    <div class="post-card" onclick="viewPost('${post._id}')" style="cursor: pointer;">
      <h3>${escapeHtml(post.title)}</h3>
      <div class="meta">By <strong>${escapeHtml(post.author.username)}</strong> on ${formatDate(post.createdAt)}</div>
      <p>${escapeHtml(post.content.substring(0, 150))}...</p>
      <div style="margin-top: 1rem; color: #3498db; font-size: 0.9rem;">Read more →</div>
    </div>
  `,
    )
    .join("")

  let mainContent = "";

  if (state.currentUser) {
    // Content for logged-in users
    mainContent = `
        <div style="margin: 2rem 0; padding: 2rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; text-align: center;">
            <h2 style="margin-bottom: 0.5rem;">Welcome, ${escapeHtml(state.currentUser.username)}!</h2>
            <p>Share your thoughts, read amazing stories, and connect with our community</p>
        </div>
        <h2 style="margin: 2rem 0;">Latest Posts</h2>
        <div class="posts-container">
            ${postsHtml || "<p style='text-align: center; color: #7f8c8d; padding: 2rem;'>No posts yet. Be the first to create one!</p>"}
        </div>
    `;
  } else {
    // Content for non-logged-in users (the "empty" state with a prompt)
    mainContent = `
        <div style="margin: 4rem 0; padding: 4rem 2rem; background: #ecf0f1; color: #7f8c8d; border-radius: 8px; text-align: center;">
            <h2 style="margin-bottom: 1rem; color: #34495e;">Welcome to Our Blog!</h2>
            <p style="font-size: 1.1rem;">Please <a onclick="navigateTo('login')" style="color: #3498db; cursor: pointer; text-decoration: underline; font-weight: bold;">Login</a> or <a onclick="navigateTo('signup')" style="color: #3498db; cursor: pointer; text-decoration: underline; font-weight: bold;">Sign Up</a> to view posts, comment, and contribute.</p>
            <p style="margin-top: 1.5rem; font-size: 0.9rem;">The home feed is currently restricted to signed-in members.</p>
        </div>
    `;
  }

  return `
    ${renderNav()}
    <div class="container">
      ${mainContent}
    </div>
  `
}

// Render single post page
function renderPost() {
  if (!state.currentPost) return renderHome()

  const commentsHtml = state.comments
    .map(
      (comment) => `
    <div class="comment">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div class="author">${escapeHtml(comment.author.username)}</div>
          <div class="date">${formatDate(comment.createdAt)}</div>
        </div>
        ${state.currentUser && state.currentUser._id === comment.author._id ? `<button onclick="deleteComment('${comment._id}')" style="background-color: #e74c3c; padding: 0.5rem 1rem; font-size: 0.85rem;">Delete</button>` : ""}
      </div>
      <div class="text" style="margin-top: 0.5rem;">${escapeHtml(comment.content)}</div>
    </div>
  `,
    )
    .join("")

  const commentForm = state.currentUser
    ? `
    <form id="comment-form" style="max-width: 100%; margin: 1.5rem 0;">
      <div class="form-group">
        <label for="comment-text">Add a Comment</label>
        <textarea id="comment-text" placeholder="Share your thoughts..." required></textarea>
      </div>
      <button type="submit" ${state.loading ? "disabled" : ""}>
        ${state.loading ? "Posting..." : "Post Comment"}
      </button>
    </form>
  `
    : '<p style="text-align: center; padding: 1rem; background: #ecf0f1; border-radius: 4px;"><a onclick="navigateTo(\'login\')" style="color: #3498db; cursor: pointer; text-decoration: underline;">Login</a> to comment</p>'

  return `
    ${renderNav()}
    <div class="container">
      <button onclick="navigateTo('home')" style="background-color: #95a5a6; margin: 1rem 0;">← Back to Posts</button>
      <div class="post-detail">
        <h1>${escapeHtml(state.currentPost.title)}</h1>
        <div class="meta">By <strong>${escapeHtml(state.currentPost.author.username)}</strong> on ${formatDate(state.currentPost.createdAt)}</div>
        ${state.currentUser && state.currentUser._id === state.currentPost.author._id ? `<button onclick="deletePost('${state.currentPost._id}')" style="background-color: #e74c3c; margin-top: 1rem;">Delete Post</button>` : ""}
        <div class="content">${escapeHtml(state.currentPost.content)}</div>
      </div>
      <div class="comments-section">
        <h3>Comments (${state.comments.length})</h3>
        ${commentForm}
        <div id="comments-list">
          ${commentsHtml || "<p style='text-align: center; color: #7f8c8d;'>No comments yet. Be the first to comment!</p>"}
        </div>
      </div>
    </div>
  `
}

// Render add post page
function renderAddPost() {
  if (!state.currentUser) {
    navigateTo("login")
    return ""
  }

  return `
    ${renderNav()}
    <div class="container">
      <form id="add-post-form">
        <h2>Create New Post</h2>
        ${state.error ? `<div class="alert alert-error">${state.error}</div>` : ""}
        <div id="post-message"></div>
        <div class="form-group">
          <label for="post-title">Title</label>
          <input type="text" id="post-title" placeholder="Enter post title" required>
        </div>
        <div class="form-group">
          <label for="post-content">Content</label>
          <textarea id="post-content" placeholder="Write your post content here..." required></textarea>
        </div>
        <div style="display: flex; gap: 1rem;">
          <button type="submit" ${state.loading ? "disabled" : ""}>
            ${state.loading ? "Publishing..." : "Publish Post"}
          </button>
          <button type="button" onclick="navigateTo('home')" style="background-color: #95a5a6;">Cancel</button>
        </div>
      </form>
    </div>
  `
}

// Attach event listeners
function attachEventListeners() {
  const signupForm = document.getElementById("signup-form")
  const loginForm = document.getElementById("login-form")
  const addPostForm = document.getElementById("add-post-form")
  const commentForm = document.getElementById("comment-form")

  if (signupForm) signupForm.addEventListener("submit", handleSignup)
  if (loginForm) loginForm.addEventListener("submit", handleLogin)
  if (addPostForm) addPostForm.addEventListener("submit", handleAddPost)
  if (commentForm) commentForm.addEventListener("submit", handleAddComment)

  // Clear existing intervals
  if (refreshIntervals.posts) clearInterval(refreshIntervals.posts)
  if (refreshIntervals.comments) clearInterval(refreshIntervals.comments)

  // Load posts on home page with auto-refresh
  if (state.currentPage === "home") {
    loadPosts()
    // Refresh posts every 10 seconds
    refreshIntervals.posts = setInterval(loadPosts, 10000)
  }

  // Load post details and comments with auto-refresh
  if (state.currentPage === "post") {
    loadComments()
    // Refresh comments every 5 seconds
    refreshIntervals.comments = setInterval(loadComments, 5000)
  }
}

// API calls
async function handleSignup(e) {
  e.preventDefault()
  state.loading = true
  state.error = null

  const username = document.getElementById("signup-username").value
  const email = document.getElementById("signup-email").value
  const password = document.getElementById("signup-password").value

  try {
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    })

    const data = await response.json()

    if (response.ok) {
      state.loading = false
      render()
      setTimeout(() => navigateTo("login"), 1000)
    } else {
      state.error = data.message || "Signup failed"
      state.loading = false
      render()
    }
  } catch (err) {
    state.error = err.message
    state.loading = false
    render()
  }
}

async function handleLogin(e) {
  e.preventDefault()
  state.loading = true
  state.error = null

  const email = document.getElementById("login-email").value
  const password = document.getElementById("login-password").value

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (response.ok) {
      state.currentUser = data.user
      state.loading = false
      render()
      setTimeout(() => navigateTo("home"), 1000)
    } else {
      state.error = data.message || "Login failed"
      state.loading = false
      render()
    }
  } catch (err) {
    state.error = err.message
    state.loading = false
    render()
  }
}

async function handleAddPost(e) {
  e.preventDefault()
  state.loading = true
  state.error = null

  const title = document.getElementById("post-title").value
  const content = document.getElementById("post-content").value

  try {
    const response = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    })

    const data = await response.json()

    if (response.ok) {
      state.loading = false
      render()
      setTimeout(() => navigateTo("home"), 1000)
    } else {
      state.error = data.message || "Failed to publish post"
      state.loading = false
      render()
    }
  } catch (err) {
    state.error = err.message
    state.loading = false
    render()
  }
}

async function handleAddComment(e) {
  e.preventDefault()
  state.loading = true

  const content = document.getElementById("comment-text").value

  try {
    const response = await fetch(`/api/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, postId: state.currentPost._id }),
    })

    if (response.ok) {
      document.getElementById("comment-text").value = ""
      state.loading = false
      loadComments()
    } else {
      state.error = "Failed to post comment"
      state.loading = false
      render()
    }
  } catch (err) {
    state.error = err.message
    state.loading = false
    render()
  }
}

async function loadPosts() {
  try {
    // Only fetch posts if the user is logged in OR if you want to allow public viewing.
    // If you want to strictly enforce "empty without sign in," you might set state.posts = []
    // and return if (!state.currentUser). For this setup, we assume public access to the API 
    // but restrict the rendering in renderHome() as requested.

    const response = await fetch("/api/posts")
    const newPosts = await response.json()

    // Only re-render if posts have changed
    if (JSON.stringify(newPosts) !== JSON.stringify(state.posts)) {
      state.posts = newPosts
      if (state.currentPage === "home") {
        render()
      }
    }
  } catch (err) {
    state.error = "Failed to load posts"
  }
}

async function loadComments() {
  try {
    const response = await fetch(`/api/comments?postId=${state.currentPost._id}`)
    const newComments = await response.json()

    // Only re-render if comments have changed
    if (JSON.stringify(newComments) !== JSON.stringify(state.comments)) {
      state.comments = newComments
      if (state.currentPage === "post") {
        render()
      }
    }
  } catch (err) {
    state.error = "Failed to load comments"
  }
}

function viewPost(postId) {
  const post = state.posts.find((p) => p._id === postId)
  if (post) {
    state.currentPost = post
    state.currentPage = "post"
    render()
  }
}

async function deletePost(postId) {
  if (!confirm("Are you sure you want to delete this post?")) return

  try {
    const response = await fetch(`/api/posts/${postId}`, {
      method: "DELETE",
    })

    if (response.ok) {
      navigateTo("home")
    } else {
      state.error = "Failed to delete post"
      render()
    }
  } catch (err) {
    state.error = err.message
    render()
  }
}

async function deleteComment(commentId) {
  if (!confirm("Are you sure you want to delete this comment?")) return

  try {
    const response = await fetch(`/api/comments/${commentId}`, {
      method: "DELETE",
    })

    if (response.ok) {
      loadComments()
    } else {
      state.error = "Failed to delete comment"
      render()
    }
  } catch (err) {
    state.error = err.message
    render()
  }
}

async function logout() {
  try {
    await fetch("/api/auth/logout", { method: "POST" })
    state.currentUser = null
    state.currentPage = "home"
    render()
  } catch (err) {
    state.error = err.message
    render()
  }
}

// Utility functions
function escapeHtml(text) {
  const div = document.createElement("div")
  div.textContent = text
  return div.innerHTML
}

function formatDate(dateString) {
  const options = { year: "numeric", month: "short", day: "numeric" }
  return new Date(dateString).toLocaleDateString(undefined, options)
}

document.addEventListener("keydown", (e) => {
  // Ctrl/Cmd + K to focus search (future feature)
  if ((e.ctrlKey || e.metaKey) && e.key === "k") {
    e.preventDefault()
    // Future: focus search input
  }

  // Escape to go back
  if (e.key === "Escape" && state.currentPage === "post") {
    navigateTo("home")
  }
})