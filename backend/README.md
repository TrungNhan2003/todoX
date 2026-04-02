# 🚀 TODOX Backend - Production Ready

Task Management System API built with Node.js, Express, and MongoDB.

---

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Docker Deployment](#docker-deployment)
- [Scalability](#scalability)
- [Testing](#testing)

---

## ✨ Features

### Core Features
- ✅ **Authentication & Authorization** - JWT-based with role management (USER/ADMIN)
- ✅ **Task Management** - Full CRUD with status workflow (TODO → DOING → REVIEW → DONE)
- ✅ **Project Management** - Organize tasks into projects with members
- ✅ **Comments System** - Threaded comments with mentions
- ✅ **Notifications** - Real-time notifications for task events
- ✅ **Activity Logging** - Complete audit trail of all actions
- ✅ **File Uploads** - Attach files to tasks and comments
- ✅ **Advanced Filtering** - Search, filter by status/priority/date/assignee
- ✅ **Pagination** - Efficient data loading
- ✅ **Soft Delete** - Data recovery support

### Advanced Features
- 🔄 **Background Jobs** - Cron jobs for overdue checking and reminders
- 🔒 **Rate Limiting** - DDoS and brute force protection
- ✅ **Request Validation** - express-validator for input sanitization
- 📊 **Statistics** - Real-time task statistics
- 🏷️ **Tags & Labels** - Categorize tasks with custom tags
- 👥 **Task Assignment** - Multiple assignees per task
- ⏰ **Due Date Reminders** - Automated notifications

---

## 🏗️ Architecture

### Clean Architecture Pattern

```
┌─────────────────────────────────────────────────┐
│              HTTP Layer (Routes)                │
├─────────────────────────────────────────────────┤
│              Controllers (Thin)                 │
├─────────────────────────────────────────────────┤
│           Services (Business Logic)             │
├─────────────────────────────────────────────────┤
│          Repositories (Data Access)             │
├─────────────────────────────────────────────────┤
│              Models (Mongoose)                  │
└─────────────────────────────────────────────────┘
```

### Folder Structure

```
backend/
├── src/
│   ├── config/          # App configuration
│   ├── controllers/     # Request handlers
│   ├── services/        # Business logic
│   ├── repositories/    # Data access layer
│   ├── models/          # Mongoose schemas
│   ├── middlewares/     # Auth, validation, error handling
│   ├── routes/          # API routes
│   ├── validators/      # express-validator rules
│   ├── utils/           # Helpers and utilities
│   ├── jobs/            # Cron jobs
│   └── server.js        # Entry point
├── uploads/             # File uploads
├── tests/               # Test files
├── Dockerfile
├── docker-compose.yml
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- MongoDB >= 6.0 (local or Atlas)
- npm >= 9.0.0

### Installation

```bash
# Clone repository
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# MONGODB_CONNECTIONSTRING=your-mongodb-uri
# JWT_SECRET=your-secret-key

# Development mode
npm run dev

# Production mode
npm start
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `5001` |
| `MONGODB_CONNECTIONSTRING` | MongoDB URI | - |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRES_IN` | Token expiration | `7d` |
| `CORS_ORIGIN` | Allowed origin | `http://localhost:5173` |
| `REDIS_URL` | Redis connection | `redis://localhost:6379` |

---

## 📡 API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete API reference.

**Quick Reference:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/tasks` | Get tasks (with filters) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| POST | `/api/projects` | Create project |
| GET | `/api/projects` | Get projects |
| POST | `/api/tasks/:id/comments` | Add comment |
| GET | `/api/notifications` | Get notifications |

---

## 🐳 Docker Deployment

### Build and Run

```bash
# Build image
docker build -t todox-backend .

# Run with Docker Compose (includes MongoDB + Redis)
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop
docker-compose down
```

### Docker Compose Services

| Service | Port | Description |
|---------|------|-------------|
| `mongo` | 27017 | MongoDB database |
| `redis` | 6379 | Redis cache |
| `backend` | 5001 | Node.js API |
| `frontend` | 80 | React app (optional) |

---

## 📈 Scalability Recommendations

### 1. Database Optimization

#### Indexing Strategy
All models have strategic indexes:
```javascript
// Task indexes
taskSchema.index({ project: 1, status: 1, deletedAt: 1 });
taskSchema.index({ assignees: 1 });
taskSchema.index({ creator: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ title: 'text', description: 'text' }); // Full-text search
```

#### Aggregation Pipeline
Use aggregation for complex queries:
```javascript
// Get tasks with stats in single query
Task.aggregate([
  { $match: { project: projectId, deletedAt: null } },
  {
    $facet: {
      tasks: [{ $sort: { createdAt: -1 } }],
      stats: [{ $group: { _id: '$status', count: { $sum: 1 } } }]
    }
  }
]);
```

### 2. Caching Strategy (Redis)

```javascript
// Cache frequently accessed data
const cache = {
  // Cache user projects for 5 minutes
  getUserProjects: async (userId) => {
    const cached = await redis.get(`projects:${userId}`);
    if (cached) return JSON.parse(cached);
    
    const projects = await projectRepository.getUserProjects(userId);
    await redis.setex(`projects:${userId}`, 300, JSON.stringify(projects));
    return projects;
  }
};
```

**Cache Invalidation:**
- Invalidate on write operations
- Use cache tags for bulk invalidation
- Set appropriate TTL based on data volatility

### 3. Queue System (BullMQ)

For background processing:

```javascript
// Install: npm install bullmq
import { Queue, Worker } from 'bullmq';

const notificationQueue = new Queue('notifications', {
  connection: redisConnection
});

// Add job
await notificationQueue.add('send-email', {
  userId,
  type: 'TASK_ASSIGNED',
  data: task
});

// Process job
const worker = new Worker('notifications', async (job) => {
  await sendNotification(job.data);
}, { connection: redisConnection });
```

**Use Cases:**
- Email notifications
- PDF generation
- Image processing
- Bulk operations
- Webhook delivery

### 4. Load Balancing

```
                    ┌──────────────┐
                    │   Nginx/HA   │
                    │  Load Balancer│
                    └──────┬───────┘
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
   ┌─────▼─────┐    ┌─────▼─────┐    ┌─────▼─────┐
   │  API #1   │    │  API #2   │    │  API #3   │
   │  (Port    │    │  (Port    │    │  (Port    │
   │   5001)   │    │   5001)   │    │   5001)   │
   └─────┬─────┘    └─────┬─────┘    └─────┬─────┘
         │                │                │
         └────────────────┼────────────────┘
                          │
                   ┌──────▼──────┐
                   │  MongoDB    │
                   │  (Replica   │
                   │   Set)      │
                   └─────────────┘
```

### 5. Microservices Migration Path

**Phase 1: Modular Monolith (Current)**
```
┌─────────────────────────────────────┐
│         Single Application          │
│  ┌─────────┬─────────┬─────────┐   │
│  │  Auth   │  Task   │ Project │   │
│  │ Module  │ Module  │ Module  │   │
│  └─────────┴─────────┴─────────┘   │
└─────────────────────────────────────┘
```

**Phase 2: Extract Services**
```
┌──────────┐   ┌──────────┐   ┌──────────┐
│   Auth   │   │   Task   │   │  Project │
│ Service  │   │ Service  │   │ Service  │
│  (JWT)   │   │  (CRUD)  │   │  (CRUD)  │
└────┬─────┘   └────┬─────┘   └────┬─────┘
     │              │              │
     └──────────────┼──────────────┘
                    │
              ┌─────▼──────┐
              │ API Gateway │
              │  (Kong)     │
              └─────────────┘
```

**Phase 3: Full Microservices**
- Auth Service (JWT, OAuth)
- Task Service
- Project Service
- Notification Service (Email, Push)
- Activity Service (Audit logs)
- File Service (S3, Cloudinary)
- Search Service (Elasticsearch)

### 6. Monitoring & Logging

**ELK Stack (Elasticsearch, Logstash, Kibana)**
```javascript
// Winston logger for production
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});
```

**Application Metrics:**
- Request rate
- Response time (p50, p95, p99)
- Error rate
- Database query time
- Cache hit rate

### 7. Security Hardening

```javascript
// Helmet for security headers
import helmet from 'helmet';
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
}));

// Input sanitization
import mongoSanitize from 'express-mongo-sanitize';
app.use(mongoSanitize());

// XSS protection
import xss from 'xss-clean';
app.use(xss());
```

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Structure

```
tests/
├── unit/
│   ├── services/
│   └── repositories/
├── integration/
│   ├── auth.test.js
│   ├── tasks.test.js
│   └── projects.test.js
└── fixtures/
    └── index.js
```

---

## 📊 Performance Benchmarks

| Metric | Target | Current |
|--------|--------|---------|
| Avg Response Time | < 100ms | - |
| P95 Response Time | < 250ms | - |
| Error Rate | < 0.1% | - |
| Uptime | 99.9% | - |
| Concurrent Users | 1000+ | - |

---

## 🔧 Troubleshooting

### Common Issues

**MongoDB Connection Failed:**
```bash
# Check connection string
# Ensure MongoDB is running
# Check network/firewall rules
```

**JWT Token Errors:**
```bash
# Verify JWT_SECRET matches
# Check token expiration
# Ensure Bearer prefix in Authorization header
```

**Port Already in Use:**
```bash
# Change PORT in .env
# Or kill process: lsof -ti:5001 | xargs kill
```

---

## 📝 License

ISC

---

## 👥 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 🚀 Next Steps

1. **Implement WebSocket** for real-time updates
2. **Add GraphQL** API alongside REST
3. **Set up CI/CD** pipeline (GitHub Actions)
4. **Deploy to cloud** (AWS, GCP, Azure)
5. **Add analytics** dashboard
6. **Implement full-text search** with Elasticsearch
7. **Add export** functionality (PDF, Excel)
8. **Create mobile app** (React Native)
