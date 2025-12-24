# Real-Time Chat System

Professional WebSocket-based messaging platform with MongoDB, Redis, and Socket.io for real-time communication.

## 🚀 Features

- Real-time messaging with Socket.io
- Private & group chats
- Online/offline status tracking
- Typing indicators
- Message read receipts
- File/image sharing
- Message history & pagination
- Redis for pub/sub and caching
- MongoDB for data persistence
- User presence detection
- Push notifications ready

## 📁 Project Structure

```
realtime-chat-system/
├── src/
│   ├── config/
│   │   ├── database.js
│   │   ├── redis.js
│   │   └── socket.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── chatController.js
│   │   ├── messageController.js
│   │   └── userController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Conversation.js
│   │   └── Message.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── socketAuth.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── chat.routes.js
│   │   └── message.routes.js
│   ├── socket/
│   │   └── handlers.js
│   ├── utils/
│   │   └── logger.js
│   └── app.js
├── client/
│   └── index.html (demo client)
├── .env.example
├── package.json
└── README.md
```

## 🛠️ Installation

### Prerequisites
- Node.js 18+
- MongoDB 6+
- Redis 6+

### Setup

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your configuration

# Start MongoDB (if not running)
mongod

# Start Redis (if not running)
redis-server

# Run development server
npm run dev
```

## ⚙️ Configuration

### .env
```env
NODE_ENV=development
PORT=3000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/chat_system

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d

# File Upload
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf

# CORS
CLIENT_URL=http://localhost:3000
```

## 📋 API Endpoints

### Authentication
```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login user
GET    /api/auth/me          - Get current user
```

### Chats/Conversations
```
GET    /api/chats            - Get all conversations
POST   /api/chats            - Create new conversation
GET    /api/chats/:id        - Get conversation details
DELETE /api/chats/:id        - Delete conversation
POST   /api/chats/group      - Create group chat
```

### Messages
```
GET    /api/messages/:conversationId  - Get messages
POST   /api/messages                  - Send message (HTTP fallback)
PUT    /api/messages/:id/read         - Mark as read
```

## 🔌 Socket Events

### Client → Server
```javascript
- message:send        - Send new message
- typing              - User typing indicator
- message:read        - Mark message as read
- conversation:join   - Join conversation room
```

### Server → Client
```javascript
- message:received    - New message received
- message:sent        - Message sent confirmation
- message:read        - Message read by recipient
- user:typing         - User typing status
- user:online         - User came online
- user:offline        - User went offline
- conversations:list  - User's conversations
- messages:history    - Message history
```

## 🧪 Testing

Test with multiple clients:

```bash
# Terminal 1 - Start server
npm run dev

# Open browser to http://localhost:3000
# Register/login with different accounts in different tabs
```

## 🚀 Deployment

### Docker Support

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

## 📚 Key Features Demonstrated

- ✅ Real-time WebSocket communication
- ✅ Socket.io event handling
- ✅ Redis pub/sub for scaling
- ✅ MongoDB for persistence
- ✅ User presence tracking
- ✅ Message read receipts
- ✅ Typing indicators
- ✅ Conversation management
- ✅ Efficient caching strategy
- ✅ JWT authentication
- ✅ RESTful API design

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Helmet.js for security headers
- CORS configuration
- Input validation
- Error handling

## 📝 License

ISC

---

**Created by:** Senior Backend Developer  
**Tech Stack:** Node.js, Express, Socket.io, MongoDB, Redis

