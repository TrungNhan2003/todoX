# 🔐 User Permissions Guide

## Current Setup (Shared Tasks)

**Default**: All users see all tasks in the database.

This is suitable for university demo where:
- Everyone collaborates on the same tasks
- Easy to demo features without creating multiple accounts
- Shared project environment

---

## Option 1: Private Tasks Per User

To make each user only see their own tasks:

### Backend Change

Edit `backend/src/repositories/taskRepository.js`:

```javascript
buildQuery(filters, userId) {
  const query = { deletedAt: null };

  // UNCOMMENT this block to enable private tasks:
  if (userId) {
    query.$or = [
      { createdBy: userId },
      { 'assignees.user': userId }
    ];
  }

  // ... rest of the filters
}
```

**Result:**
- Users only see tasks they created
- Users also see tasks they're assigned to
- Admins can still see all tasks (if you add role check)

---

## Option 2: Project-Based Permissions

Keep current setup where project members see all tasks in their projects.

**Current Logic:**
- User creates task → Must be project member
- User sees tasks → All tasks in projects they're member of
- User assigned to task → Gets notification

---

## Option 3: Role-Based Access

Add different permission levels:

```javascript
// In taskService.js
export const getTasks = async (filters, userId) => {
  const user = await userRepository.findById(userId);
  
  // Admin sees all tasks
  if (user.role === 'ADMIN') {
    return await taskRepository.find({ deletedAt: null });
  }
  
  // Regular user sees only their tasks
  const query = taskRepository.buildQuery(filters, userId);
  return await taskRepository.findWithPagination(query, filters);
};
```

---

## Current Implementation

### Task Creation
```javascript
// ✅ Correctly sets creator
const task = await taskRepository.create({
  ...rest,
  project: projectId,
  creator: userId,  // ← Current user ID
  assignees: [...],
});
```

### Task Visibility
```javascript
// 📢 Currently: All tasks visible
const query = taskRepository.buildQuery(filters, userId);
// No user filter applied (commented out)
```

---

## Recommendation for University Project

**Keep it SHARED** (current setup) because:
1. ✅ Easier to demo
2. ✅ Multiple test accounts can see same data
3. ✅ Looks like a collaborative tool
4. ✅ Less complexity in report

**Mention in report:**
> "The system currently uses a shared task model where all users can view all tasks. This is suitable for collaborative environments. For production use, user-based filtering can be enabled by uncommenting the permission check in `taskRepository.js`."

---

## Quick Test

### Shared Tasks (Current)
1. Login as user1 → Create task
2. Logout
3. Login as user2 → See user1's task ✅

### Private Tasks (If enabled)
1. Login as user1 → Create task
2. Logout
3. Login as user2 → Don't see user1's task ✅

---

## Database Structure

All users share the same collections:
- `users` - All registered users
- `tasks` - All tasks (with `createdBy` field)
- `projects` - All projects
- `taskstatuses` - Status definitions
- `priorities` - Priority definitions

**Key Fields:**
```javascript
Task {
  createdBy: ObjectId,  // Who created the task
  assignees: [{
    user: ObjectId,     // Who is assigned
    assignedBy: ObjectId // Who assigned them
  }]
}
```

---

## Summary

| Mode | Pros | Cons |
|------|------|------|
| **Shared** (current) | Easy demo, collaborative | Less privacy |
| **Private** | User isolation | Need multiple accounts to test |
| **Project-based** | Realistic team workflow | More complex setup |

**For university report**: Use **Shared** mode and mention private mode as a future enhancement.
