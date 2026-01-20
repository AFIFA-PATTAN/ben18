# GreyMatter Connect Backend

Backend API for GreyMatter Connect - A peer learning platform built with MERN stack.

## Features

- 🔐 JWT Authentication
- 👥 User Management & Profiles
- 💬 Real-time Messaging with Socket.io
- 📅 Session Scheduling & Management
- 🤝 Peer Connections System
- 🔍 Advanced Search & Filtering
- 📊 Activity Tracking & Stats
- 🛡️ Security & Error Handling

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env` file in the root directory with the following:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/greymatter
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
JWT_EXPIRE=30d
FRONTEND_URL=http://localhost:3000
```

3. Make sure MongoDB is running on your system:
```bash
# Windows (if MongoDB is installed as a service)
net start MongoDB

# Or run mongod manually
mongod
```

4. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)
- `PUT /api/auth/profile` - Update profile (Protected)
- `POST /api/auth/logout` - Logout user (Protected)

### Users
- `GET /api/users/search` - Search users with filters (Protected)
- `GET /api/users/:id` - Get user by ID (Protected)
- `GET /api/users/peers/:userId` - Get user's connections (Protected)

### Chat
- `GET /api/chat/conversations/:userId` - Get user's conversations (Protected)
- `GET /api/chat/messages/:chatId` - Get messages for a chat (Protected)
- `POST /api/chat/messages` - Send a message (Protected)
- `PUT /api/chat/messages/read` - Mark messages as read (Protected)

### Sessions
- `GET /api/sessions` - Get all sessions with filters (Protected)
- `GET /api/sessions/user/:userId` - Get user's sessions (Protected)
- `POST /api/sessions/create` - Create new session (Protected)
- `PUT /api/sessions/:sessionId/join` - Join a session (Protected)
- `PUT /api/sessions/:sessionId/update` - Update session (Protected)
- `DELETE /api/sessions/:sessionId` - Delete session (Protected)

### Connections
- `POST /api/connections/request` - Send connection request (Protected)
- `PUT /api/connections/accept` - Accept connection (Protected)
- `PUT /api/connections/reject` - Reject connection (Protected)
- `GET /api/connections/:userId` - Get user's connections (Protected)
- `DELETE /api/connections/:connectionId` - Remove connection (Protected)

## Project Structure

```
Ben18/
├── config/
│   └── database.js          # Database configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── chatController.js    # Chat functionality
│   ├── connectionsController.js
│   ├── sessionsController.js
│   └── usersController.js
├── middleware/
│   ├── auth.js              # JWT authentication middleware
│   └── errorHandler.js      # Global error handler
├── models/
│   ├── User.js              # User schema
│   ├── Message.js           # Message schema
│   ├── Session.js           # Session schema
│   └── Connection.js        # Connection schema
├── routes/
│   ├── auth.js              # Auth routes
│   ├── chat.js              # Chat routes
│   ├── connections.js       # Connection routes
│   ├── sessions.js          # Session routes
│   └── users.js             # User routes
├── uploads/                 # File upload directory
├── .env                     # Environment variables
├── .gitignore
├── package.json
└── server.js                # Entry point

```

## Socket.io Events

### Client to Server
- `join-user` - Join user's personal room
- `send-message` - Send a message
- `typing` - User typing indicator

### Server to Client
- `receive-message` - Receive new message
- `user-typing` - Another user is typing

## Security Features

- JWT token authentication
- Password hashing with bcryptjs
- Input validation
- Error handling middleware
- CORS configuration
- Rate limiting ready

## Development

```bash
# Run in development mode with nodemon
npm run dev

# Run in production mode
npm start
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment mode | development |
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/greymatter |
| JWT_SECRET | Secret for JWT signing | - |
| JWT_EXPIRE | JWT expiration time | 30d |
| FRONTEND_URL | Frontend URL for CORS | http://localhost:3000 |

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License

## Author

GreyMatter Connect Team
