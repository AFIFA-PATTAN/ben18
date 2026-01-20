# GreyMatter Connect - Frontend

React frontend for the GreyMatter Connect peer learning platform.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- Backend server running on port 5000

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment:**
Edit `.env` file if needed:
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

3. **Start development server:**
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable components
│   │   ├── Modal.jsx
│   │   ├── Modal.css
│   │   └── ProtectedRoute.jsx
│   ├── contexts/         # React Context providers
│   │   ├── AuthContext.jsx
│   │   └── SocketContext.jsx
│   ├── pages/            # Page components
│   │   ├── HomePage.jsx
│   │   ├── HomePage.css
│   │   ├── Login.jsx
│   │   ├── Login.css
│   │   ├── Signup.jsx
│   │   ├── Signup.css
│   │   ├── Profile.jsx
│   │   ├── Profile.css
│   │   ├── Peers.jsx
│   │   ├── Peers.css
│   │   ├── Chat.jsx
│   │   └── Chat.css
│   ├── utils/            # Utility functions
│   │   └── api.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── package.json
└── .env
```

## 🎨 Features

- ✅ JWT Authentication
- ✅ Real-time Chat (Socket.io)
- ✅ User Profiles
- ✅ Peer Discovery
- ✅ Connection Requests
- ✅ Responsive Design
- ✅ Neon/Futuristic Theme

## 🔌 API Integration

The frontend connects to the backend API endpoints:

- `/api/auth/*` - Authentication
- `/api/users/*` - User management
- `/api/chat/*` - Messaging
- `/api/sessions/*` - Learning sessions
- `/api/connections/*` - Peer connections

## 🛠️ Build for Production

```bash
npm run build
```

Output will be in `dist/` directory.

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| VITE_API_URL | Backend API URL | http://localhost:5000 |
| VITE_SOCKET_URL | Socket.io server URL | http://localhost:5000 |

## 🎯 Development Tips

1. **Hot Module Replacement**: Changes are reflected instantly
2. **API Proxy**: Vite proxies `/api/*` requests to backend
3. **Protected Routes**: Use `<ProtectedRoute>` for authenticated pages
4. **Contexts**: Use `useAuth()` and `useSocket()` hooks globally

## 🐛 Troubleshooting

### Backend Connection Issues
- Ensure backend is running on port 5000
- Check `.env` file configuration
- Verify CORS is enabled on backend

### Socket.io Not Connecting
- Check `VITE_SOCKET_URL` in `.env`
- Ensure user is authenticated
- Check browser console for errors

## 📄 License

MIT License
