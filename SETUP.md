# Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Environment Variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and update the following:
   - `JWT_SECRET` - Use a strong random string
   - `MONGODB_URI` - Your MongoDB connection string
   - `REDIS_HOST` and `REDIS_PORT` - Your Redis configuration

3. **Start MongoDB**
   ```bash
   # macOS (if installed via Homebrew)
   brew services start mongodb-community

   # Or run directly
   mongod
   ```

4. **Start Redis**
   ```bash
   # macOS (if installed via Homebrew)
   brew services start redis

   # Or run directly
   redis-server
   ```

5. **Run the Application**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

6. **Access the Demo Client**
   Open your browser to: `http://localhost:3000`

## Testing

Run the test suite:
```bash
npm test
```

## VS Code Setup

The project includes VS Code configuration:
- Launch configurations for debugging
- Settings for code formatting

To debug:
1. Set breakpoints in your code
2. Press F5 or go to Run > Start Debugging
3. Select "Launch Server" from the dropdown

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongosh` or `mongo` should connect
- Check the connection string in `.env`
- Default MongoDB URI: `mongodb://localhost:27017/chat_system`

### Redis Connection Issues
- Ensure Redis is running: `redis-cli ping` should return `PONG`
- Check Redis host and port in `.env`
- Default Redis: `localhost:6379`

### Port Already in Use
- Change the `PORT` in `.env` to a different port (e.g., 3001)
- Or stop the process using port 3000

## Next Steps

1. Register a user account via the demo client
2. Open multiple browser tabs/windows to test real-time messaging
3. Test group chats by creating conversations with multiple participants
4. Explore the API endpoints using Postman or curl

## API Testing Examples

### Register a User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Conversations (requires auth token)
```bash
curl -X GET http://localhost:3000/api/chats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

