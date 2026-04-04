# 🚀 Frontend Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Update Vite Config (if needed)
Make sure `vite.config.js` has the correct settings:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
})
```

### 3. Run Development Server
```bash
npm run dev
```

Frontend runs on: **http://localhost:5173**

---

## 📝 Test Credentials

After running the backend seed script:

```
Email: demo@example.com
Password: Demo1234
```

---

## 🎨 New Features

### Authentication
- ✅ Login page (`/login`)
- ✅ Register page (`/register`)
- ✅ Protected routes
- ✅ JWT token management
- ✅ Auto-redirect to login if not authenticated

### Task Management
- ✅ Create tasks with priority selection
- ✅ View task status (TODO, DOING, DONE, etc.)
- ✅ View task priority (LOW, MEDIUM, HIGH, URGENT)
- ✅ Update task status by clicking circle icon
- ✅ Edit task title
- ✅ Delete tasks
- ✅ Filter by active/completed

### UI Improvements
- ✅ Status badges with colors
- ✅ Priority badges with colors
- ✅ User info in header
- ✅ Logout button
- ✅ Loading states
- ✅ Toast notifications

---

## 📁 New Files

```
frontend/src/
├── context/
│   └── AuthContext.jsx          ✅ NEW
├── pages/
│   ├── LoginPage.jsx            ✅ NEW
│   └── RegisterPage.jsx         ✅ NEW
├── hooks/
│   └── useData.js               ✅ NEW
├── components/
│   ├── AddTask.jsx              ✏️ UPDATED
│   ├── TaskCard.jsx             ✏️ UPDATED
│   ├── Header.jsx               ✏️ UPDATED
│   └── HomePage.jsx             ✏️ UPDATED
├── lib/
│   ├── axios.js                 ✏️ UPDATED
│   └── utils.js                 ✏️ UPDATED
└── App.jsx                      ✏️ UPDATED
```

---

## 🔧 Troubleshooting

### Login not working
- Check if backend is running on port 5001
- Check CORS settings in backend
- Clear browser localStorage

### Tasks not loading
- Check if you're logged in
- Check network tab for API errors
- Make sure you have a project created

### Build errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 🎯 Usage Flow

1. **Register/Login**
   - Go to http://localhost:5173
   - Click "Đăng ký" or use demo credentials

2. **Create a Project** (via API for now)
   - Or use the seeded "Default Project"

3. **Create Tasks**
   - Enter title
   - Select project
   - Select priority (optional)
   - Click "Thêm"

4. **Manage Tasks**
   - Click circle to mark complete/incomplete
   - Click edit icon to change title
   - Click delete icon to remove

5. **Logout**
   - Click "Đăng xuất" button in header

---

## 📡 API Integration

The frontend now uses these backend endpoints:

### Auth
- `POST /api/auth/login`
- `POST /api/auth/register`

### Tasks
- `GET /api/tasks?filter=today`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `PATCH /api/tasks/:id/status`

### Reference Data
- `GET /api/task-statuses`
- `GET /api/priorities`
- `GET /api/projects`

---

## 🎨 Styling

The frontend uses:
- **Tailwind CSS** for styling
- **Shadcn/ui** components
- **Lucide React** icons
- **Sonner** for toast notifications

---

## ✅ Ready to Use!

Your frontend is now fully integrated with the upgraded backend! 🎉

**Frontend**: http://localhost:5173
**Backend**: http://localhost:5001
