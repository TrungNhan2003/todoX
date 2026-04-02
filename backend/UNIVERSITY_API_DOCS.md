# 📡 TODOX API Documentation - University Project

## Quick Reference

### Base URL
```
http://localhost:5001/api
```

---

## 🔐 Authentication Endpoints

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123",
  "fullName": "Nguyen Van A"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "data": {
    "user": {
      "id": "65abc123...",
      "email": "user@example.com",
      "fullName": "Nguyen Van A"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

## 📋 Task Endpoints

### Create Task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Implement login feature",
  "description": "Create JWT authentication",
  "project": "65abc456...",
  "status": "65status1...",
  "priority": "65priority2...",
  "dueDate": "2026-04-15"
}
```

### Get All Tasks (with filters)
```http
GET /api/tasks?status=65status1...&priority=65priority2...&project=65abc456...
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` - Filter by status ID
- `priority` - Filter by priority ID
- `project` - Filter by project ID
- `assignee` - Filter by assignee user ID
- `search` - Search by keyword
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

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
  "description": "Updated description",
  "status": "65status2...",
  "priority": "65priority3..."
}
```

### Delete Task
```http
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

---

## 👥 Task Assignment Endpoints

### Assign User to Task
```http
POST /api/tasks/:taskId/assign
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "65user123..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Gán user thành công",
  "data": {
    "id": "65assign1...",
    "task": "65task1...",
    "user": {
      "id": "65user1...",
      "fullName": "Nguyen Van A",
      "email": "a@example.com"
    },
    "assignedBy": {
      "id": "65user2...",
      "fullName": "Tran Thi B"
    },
    "role": "ASSIGNEE",
    "status": "PENDING"
  }
}
```

### Remove User from Task
```http
DELETE /api/tasks/:taskId/assign/:userId
Authorization: Bearer <token>
```

### Get Task Assignments
```http
GET /api/tasks/:taskId/assignments
Authorization: Bearer <token>
```

### Get My Assigned Tasks
```http
GET /api/task-assignments/my-assignments
Authorization: Bearer <token>
```

---

## 📊 Task Status Endpoints

### Get All Statuses
```http
GET /api/task-statuses
```

**Response:**
```json
{
  "success": true,
  "message": "Lấy danh sách status thành công",
  "data": [
    {
      "id": "65status1...",
      "name": "TODO",
      "description": "Chưa bắt đầu",
      "color": "#6B7280",
      "order": 1,
      "isDefault": true
    },
    {
      "id": "65status2...",
      "name": "DOING",
      "description": "Đang làm",
      "color": "#3B82F6",
      "order": 2
    },
    {
      "id": "65status3...",
      "name": "DONE",
      "description": "Hoàn thành",
      "color": "#10B981",
      "order": 3
    }
  ]
}
```

### Update Task Status
```http
PATCH /api/tasks/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "statusId": "65status2..."
}
```

---

## 🎯 Priority Endpoints

### Get All Priorities
```http
GET /api/priorities
```

**Response:**
```json
{
  "success": true,
  "message": "Lấy danh sách priority thành công",
  "data": [
    {
      "id": "65priority1...",
      "name": "LOW",
      "description": "Thấp",
      "color": "#10B981",
      "level": 1
    },
    {
      "id": "65priority2...",
      "name": "MEDIUM",
      "description": "Trung bình",
      "color": "#3B82F6",
      "level": 2
    },
    {
      "id": "65priority3...",
      "name": "HIGH",
      "description": "Cao",
      "color": "#F59E0B",
      "level": 3
    }
  ]
}
```

---

## 🗄️ Database Models

### TaskStatus Model
```javascript
{
  name: String,          // TODO, DOING, DONE, BLOCKED
  description: String,
  color: String,         // Hex color code
  order: Number,         // Display order
  isDefault: Boolean     // Default status for new tasks
}
```

**Purpose:** Defines the workflow states for tasks.

### Priority Model
```javascript
{
  name: String,          // LOW, MEDIUM, HIGH, URGENT
  description: String,
  color: String,         // Hex color code
  level: Number          // Priority level (1-4)
}
```

**Purpose:** Defines task priority levels.

### TaskAssignment Model
```javascript
{
  task: ObjectId (ref: Task),
  user: ObjectId (ref: User),
  assignedBy: ObjectId (ref: User),
  role: String,          // ASSIGNEE, REVIEWER, COLLABORATOR
  status: String,        // PENDING, ACCEPTED, DECLINED, COMPLETED
  acceptedAt: Date,
  completedAt: Date
}
```

**Purpose:** Tracks which users are assigned to which tasks.

### Task Model (Updated)
```javascript
{
  title: String,
  description: String,
  project: ObjectId (ref: Project),
  status: ObjectId (ref: TaskStatus),      // NEW
  priority: ObjectId (ref: Priority),      // NEW
  createdBy: ObjectId (ref: User),         // NEW
  assignees: [{
    user: ObjectId (ref: User),
    assignedAt: Date
  }],
  tags: [ObjectId (ref: Tag)],
  dueDate: Date,
  completedAt: Date,
  estimatedHours: Number,
  attachments: [{
    url: String,
    name: String,
    uploadedAt: Date
  }],
  deletedAt: Date
}
```

---

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
Create `.env` file:
```env
NODE_ENV=development
PORT=5001
MONGODB_CONNECTIONSTRING=your-mongodb-uri
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

### 3. Seed Default Data
```bash
node src/scripts/seed.js
```

This creates:
- 5 default statuses: TODO, DOING, REVIEW, DONE, BLOCKED
- 4 default priorities: LOW, MEDIUM, HIGH, URGENT

### 4. Run Server
```bash
npm run dev
```

Server runs on: `http://localhost:5001`

---

## 📝 Example Usage Flow

### 1. Register & Login
```bash
# Register
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123","fullName":"Test User"}'

# Login - save the token
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123"}'
```

### 2. Get Statuses & Priorities
```bash
curl http://localhost:5001/api/task-statuses
curl http://localhost:5001/api/priorities
```

### 3. Create Task
```bash
curl -X POST http://localhost:5001/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "My First Task",
    "description": "Testing the API",
    "project": "PROJECT_ID",
    "status": "STATUS_ID",
    "priority": "PRIORITY_ID"
  }'
```

### 4. Assign User to Task
```bash
curl -X POST http://localhost:5001/api/tasks/TASK_ID/assign \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"userId": "USER_ID"}'
```

### 5. Update Task Status
```bash
curl -X PATCH http://localhost:5001/api/tasks/TASK_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"statusId": "NEW_STATUS_ID"}'
```

---

## 🎯 Key Features

1. **Task Status Workflow**: TODO → DOING → REVIEW → DONE (or BLOCKED)
2. **Priority Levels**: LOW, MEDIUM, HIGH, URGENT
3. **Multiple Assignees**: Assign multiple users to a task
4. **Assignment Tracking**: Track who assigned whom and when
5. **Filtering**: Filter tasks by status, priority, project, assignee
6. **Soft Delete**: Tasks are soft-deleted (can be recovered)
7. **Activity Logging**: All changes are logged

---

## 📊 API Response Format

All responses follow this standard:

```json
{
  "success": true,
  "message": "Success message",
  "data": { ... },
  "timestamp": "2026-04-01T10:00:00.000Z"
}
```

Error response:
```json
{
  "success": false,
  "message": "Error message",
  "timestamp": "2026-04-01T10:00:00.000Z"
}
```
