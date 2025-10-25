# Full-Stack Blog Site

A modern, responsive blog application with user authentication, post creation, and real-time comments.

## Features

- **User Authentication**: Secure signup and login with password hashing
- **Blog Posts**: Create, read, and delete blog posts
- **Comments**: Add and delete comments on posts
- **Real-time Updates**: Auto-refresh posts and comments every 5-10 seconds
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Session Management**: Secure session-based authentication

## Tech Stack

### Frontend
- HTML5
- CSS3 (Responsive Design)
- Vanilla JavaScript (ES6+)
- Fetch API for HTTP requests

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- bcryptjs for password hashing
- express-session for authentication

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)

### Steps

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd fullstack-blog
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   \`\`\`
   MONGODB_URI=mongodb://localhost:27017/blog
   SESSION_SECRET=your-secret-key-here
   NODE_ENV=development
   PORT=5000
   \`\`\`

4. **Start MongoDB**
   \`\`\`bash
   # If using local MongoDB
   mongod
   \`\`\`

5. **Start the server**
   \`\`\`bash
   npm start
   # or for development with auto-reload
   npm run dev
   \`\`\`

6. **Open in browser**
   Navigate to `http://localhost:5000`

## Project Structure

\`\`\`
fullstack-blog/
├── server.js              # Express server setup
├── models/
│   ├── User.js           # User schema with password hashing
│   ├── Post.js           # Blog post schema
│   └── Comment.js        # Comment schema
├── routes/
│   ├── auth.js           # Authentication endpoints
│   ├── posts.js          # Post CRUD endpoints
│   └── comments.js       # Comment endpoints
├── public/
│   ├── index.html        # Main HTML file
│   ├── app.js            # Frontend application logic
│   └── styles.css        # Styling
├── package.json          # Dependencies
└── .env.example          # Environment variables template
\`\`\`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create new post (requires auth)
- `PUT /api/posts/:id` - Update post (requires auth, author only)
- `DELETE /api/posts/:id` - Delete post (requires auth, author only)

### Comments
- `GET /api/comments?postId=<id>` - Get comments for a post
- `POST /api/comments` - Create comment (requires auth)
- `DELETE /api/comments/:id` - Delete comment (requires auth, author only)

## Usage

### Creating an Account
1. Click "Sign Up" on the navigation bar
2. Enter username, email, and password
3. Click "Sign Up" button
4. Login with your credentials

### Creating a Post
1. Login to your account
2. Click "New Post" in the navigation
3. Enter title and content
4. Click "Publish Post"

### Commenting on Posts
1. Click on any post to view details
2. Scroll to the comments section
3. Enter your comment and click "Post Comment"
4. Comments appear in real-time

### Deleting Content
- Click "Delete Post" on your own posts
- Click "Delete" on your own comments
- Confirm the deletion when prompted

## Security Features

- **Password Hashing**: Passwords are hashed using bcryptjs with salt rounds
- **Session Management**: Secure HTTP-only cookies for session storage
- **Authorization**: Users can only delete their own posts and comments
- **Input Validation**: All inputs are validated on both frontend and backend
- **XSS Protection**: HTML escaping on frontend to prevent XSS attacks

## Real-time Updates

- Posts refresh every 10 seconds
- Comments refresh every 5 seconds
- Updates only trigger re-renders if data has changed
- Smooth user experience without constant page reloads

## Future Enhancements

- WebSocket integration for true real-time updates
- User profiles and follow system
- Post categories and tags
- Search functionality
- Email notifications
- Rich text editor for posts
- Image uploads
- User roles and admin panel

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- Verify MongoDB is accessible at the specified URL

### Session Not Persisting
- Clear browser cookies
- Ensure SESSION_SECRET is set in .env
- Check that connect-mongo is properly configured

### Posts/Comments Not Updating
- Check browser console for errors
- Verify API endpoints are accessible
- Ensure you're logged in for authenticated actions

## License

MIT License - feel free to use this project for learning and development.

## Support

For issues or questions, please open an issue on the repository.
