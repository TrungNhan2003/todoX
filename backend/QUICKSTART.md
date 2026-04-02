# 🚀 Quick Start Guide

## Step 1: Install Dependencies

```bash
cd /Users/khoi/NNUD/todoX/backend
npm install
```

## Step 2: Configure Environment

The `.env` file is already configured with your MongoDB Atlas connection.

## Step 3: Run Development Server

```bash
npm run dev
```

Server will start on: `http://localhost:5001`

## Step 4: Test API

### Health Check
```bash
curl http://localhost:5001/api/health
```

### Register User
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123",
    "fullName": "Test User"
  }'
```

### Login
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

Save the token from the response.

### Create Task (with token)
```bash
curl -X POST http://localhost:5001/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "My First Task",
    "description": "Testing the new API",
    "project": "PROJECT_ID_HERE",
    "priority": "HIGH",
    "status": "TODO"
  }'
```

## Step 5: Run with Docker (Optional)

```bash
# Start all services (MongoDB, Redis, Backend)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## 📝 New Features Checklist

- [ ] **Authentication** - Register/Login with JWT
- [ ] **Task CRUD** - Create, Read, Update, Delete tasks
- [ ] **Project Management** - Create projects with members
- [ ] **Comments** - Add comments to tasks
- [ ] **Notifications** - Get notified about task events
- [ ] **Activity Log** - View task history
- [ ] **Advanced Filtering** - Filter by status, priority, date, assignee
- [ ] **Search** - Full-text search in tasks
- [ ] **Soft Delete** - Recover deleted items
- [ ] **Background Jobs** - Auto reminders for overdue tasks

---

## 🔧 Troubleshooting

### Port already in use
```bash
lsof -ti:5001 | xargs kill
```

### MongoDB connection error
- Check your internet connection
- Verify MongoDB Atlas whitelist IP
- Check `.env` file configuration

### Token expired
- Tokens expire after 7 days by default
- Login again to get a new token

---

## 📚 Documentation

- Full API Docs: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- Architecture: [README.md](./README.md)

---

## 🎯 Next Steps

1. **Test all endpoints** using Postman or curl
2. **Connect frontend** to the new API
3. **Configure CORS** for your frontend URL
4. **Set up Docker** for production deployment
5. **Enable monitoring** and logging

Happy coding! 🚀
