# 📡 TODOX API Documentation

Production-ready Task Management System API.

---

## 🔐 Authentication

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123",
  "fullName": "Nguyen Van A"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Đăng ký thành công",
  "data": {
    "user": {
      "id": "65abc123...",
      "email": "user@example.com",
      "fullName": "Nguyen Van A",
      "role": "USER"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  },
  "timestamp": "2026-04-01T10:00:00.000Z"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "data": {
    "user": {
      "id": "65abc123...",
      "email": "user@example.com",
      "fullName": "Nguyen Van A",
      "role": "USER",
      "avatar": "https://..."
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Change Password
```http
PUT /api/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "OldPass123",
  "newPassword": "NewSecurePass456"
}
```

---

## 📋 Tasks

### Create Task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Implement login feature",
  "description": "Create JWT-based authentication system",
  "project": "65abc456...",
  "priority": "HIGH",
  "status": "TODO",
  "assignees": [
    { "user": "65abc789..." },
    { "user": "65abc012..." }
  ],
  "tags": ["65abctag1"],
  "dueDate": "2026-04-15T23:59:59Z",
  "estimatedHours": 8
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Tạo task thành công",
  "data": {
    "id": "65abctask123...",
    "title": "Implement login feature",
    "description": "Create JWT-based authentication system",
    "status": "TODO",
    "priority": "HIGH",
    "project": {
      "id": "65abc456...",
      "name": "Website Redesign"
    },
    "creator": {
      "id": "65abc789...",
      "fullName": "Nguyen Van A",
      "email": "a@example.com"
    },
    "assignees": [
      {
        "user": {
          "id": "65abc012...",
          "fullName": "Tran Thi B"
        },
        "assignedAt": "2026-04-01T10:00:00Z"
      }
    ],
    "tags": [
      {
        "id": "65abctag1",
        "name": "Feature",
        "color": "#3B82F6"
      }
    ],
    "dueDate": "2026-04-15T23:59:59Z",
    "isOverdue": false,
    "createdAt": "2026-04-01T10:00:00Z",
    "updatedAt": "2026-04-01T10:00:00Z"
  }
}
```

### Get All Tasks (with filters)
```http
GET /api/tasks?status=TODO,DOING&priority=HIGH&search=login&page=1&limit=10&filter=week
Authorization: Bearer <token>
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Comma-separated: TODO, DOING, REVIEW, DONE, BLOCKED |
| `priority` | string | LOW, MEDIUM, HIGH, URGENT |
| `search` | string | Keyword search in title/description |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10, max: 100) |
| `filter` | string | today, week, month, all, overdue |
| `assignee` | string | User ID |
| `project` | string | Project ID |
| `dueDateFrom` | date | ISO 8601 format |
| `dueDateTo` | date | ISO 8601 format |
| `isOverdue` | boolean | Filter overdue tasks |

**Response (200):**
```json
{
  "success": true,
  "message": "Lấy danh sách task thành công",
  "data": [
    {
      "id": "65abctask123...",
      "title": "Implement login feature",
      "status": "TODO",
      "priority": "HIGH",
      ...
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

### Get Task by ID
```http
GET /api/tasks/:id
Authorization: Bearer <token>
```

### Update Task
```http
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated title",
  "status": "DOING",
  "priority": "URGENT",
  "dueDate": "2026-04-20T23:59:59Z"
}
```

### Delete Task
```http
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

### Update Task Status
```http
PATCH /api/tasks/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "DONE"
}
```

### Assign Task to Users
```http
POST /api/tasks/:id/assign
Authorization: Bearer <token>
Content-Type: application/json

{
  "userIds": ["65abc789...", "65abc012..."]
}
```

### Remove Assignee
```http
DELETE /api/tasks/:id/assign/:userId
Authorization: Bearer <token>
```

### Get Task Activity Log
```http
GET /api/tasks/:id/activity?page=1&limit=50
Authorization: Bearer <token>
```

---

## 📁 Projects

### Create Project
```http
POST /api/projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Website Redesign",
  "description": "Redesign company website",
  "status": "ACTIVE",
  "startDate": "2026-04-01",
  "dueDate": "2026-06-30",
  "members": [
    { "user": "65abc789...", "role": "LEAD" },
    { "user": "65abc012...", "role": "MEMBER" }
  ]
}
```

### Get User Projects
```http
GET /api/projects?status=ACTIVE
Authorization: Bearer <token>
```

### Get Project with Stats
```http
GET /api/projects/:id
Authorization: Bearer <token>
```

**Response includes task statistics:**
```json
{
  "success": true,
  "message": "Lấy project thành công",
  "data": {
    "project": { ... },
    "stats": {
      "total": 25,
      "todo": 10,
      "doing": 8,
      "done": 5,
      "blocked": 2
    }
  }
}
```

### Update Project
```http
PUT /api/projects/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Project Name",
  "status": "ARCHIVED"
}
```

### Delete Project
```http
DELETE /api/projects/:id
Authorization: Bearer <token>
```

### Add Member
```http
POST /api/projects/:id/members
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "65abc789...",
  "role": "MEMBER"
}
```

### Remove Member
```http
DELETE /api/projects/:id/members/:userId
Authorization: Bearer <token>
```

### Archive Project
```http
POST /api/projects/:id/archive
Authorization: Bearer <token>
```

---

## 💬 Comments

### Get Task Comments
```http
GET /api/tasks/:taskId/comments?page=1&limit=20
Authorization: Bearer <token>
```

### Create Comment
```http
POST /api/tasks/:taskId/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "This is a comment",
  "parentCommentId": "65abccomment..." // Optional for replies
}
```

### Update Comment
```http
PUT /api/comments/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Updated comment"
}
```

### Delete Comment
```http
DELETE /api/comments/:id
Authorization: Bearer <token>
```

### Get Comment Replies
```http
GET /api/comments/:id/replies
Authorization: Bearer <token>
```

---

## 🔔 Notifications

### Get Notifications
```http
GET /api/notifications?isRead=false&page=1&limit=20
Authorization: Bearer <token>
```

### Get Unread Count
```http
GET /api/notifications/unread-count
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Lấy số lượng unread thành công",
  "data": {
    "count": 5
  }
}
```

### Mark as Read
```http
PATCH /api/notifications/:id/read
Authorization: Bearer <token>
```

### Mark All as Read
```http
POST /api/notifications/mark-all-read
Authorization: Bearer <token>
```

---

## 👥 Users

### Search Users
```http
GET /api/users/search?q=nguyen&limit=10
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Tìm kiếm thành công",
  "data": [
    {
      "id": "65abc123...",
      "fullName": "Nguyen Van A",
      "email": "a@example.com",
      "avatar": "https://...",
      "role": "USER"
    }
  ]
}
```

### Get User Profile
```http
GET /api/users/:id
Authorization: Bearer <token>
```

### Delete User (Admin only)
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

---

## 📊 API Response Format

All responses follow this standard format:

```json
{
  "success": true,
  "message": "Success message",
  "data": { ... },
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  },
  "timestamp": "2026-04-01T10:00:00.000Z"
}
```

---

## ❌ Error Responses

```json
{
  "success": false,
  "message": "Error message",
  "data": null,
  "timestamp": "2026-04-01T10:00:00.000Z"
}
```

### Common HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

---

## 🔒 Rate Limiting

| Endpoint | Limit |
|----------|-------|
| General API | 100 requests / 15 min |
| Auth endpoints | 5 requests / 15 min |
| File uploads | 20 requests / 1 hour |

---

## 📝 Task Status Workflow

```
TODO → DOING → REVIEW → DONE
              ↓
          BLOCKED
```

---

## 🎯 Priority Levels

1. **LOW** - Can be deferred
2. **MEDIUM** - Normal priority (default)
3. **HIGH** - Important, do soon
4. **URGENT** - Critical, do immediately

---

## 🗄️ Database Models

### Task Status Enum
`TODO`, `DOING`, `REVIEW`, `DONE`, `BLOCKED`

### Priority Enum
`LOW`, `MEDIUM`, `HIGH`, `URGENT`

### Project Status Enum
`ACTIVE`, `ARCHIVED`, `COMPLETED`

### User Roles
`USER`, `ADMIN`

### Notification Types
- `TASK_ASSIGNED`
- `TASK_UPDATED`
- `TASK_COMMENTED`
- `TASK_DUE_SOON`
- `TASK_OVERDUE`
- `PROJECT_INVITE`
- `MENTION`
- `REMINDER`

---

## 🚀 Quick Start

```bash
# Clone and install
cd backend
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI

# Development
npm run dev

# Production
npm start

# Docker
docker-compose up -d
```

---

## 📦 Environment Variables

```env
NODE_ENV=development
PORT=5001
MONGODB_CONNECTIONSTRING=mongodb://localhost:27017/todox
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
REDIS_URL=redis://localhost:6379
```

---

## 🏥 Health Check

```http
GET /api/health
```

**Response:**
```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2026-04-01T10:00:00.000Z"
}
```
