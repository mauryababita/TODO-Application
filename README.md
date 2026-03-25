# taskOS Pro ✦ — Full Stack Productivity Dashboard

**Frontend:** Pure HTML + CSS + JS (no framework, no build step)
**Backend:** Node.js + Express + MongoDB

---

## Features

### Frontend
- 🎨 Pink + Blue + Purple gradient theme
- 🌙 Dark / Light mode toggle (persists)
- ☰ List View + ⊞ Board (Kanban) View
- ⌘K Command Palette
- ✦ Emoji picker for each task
- ⭐ Star / favorite tasks
- ✅ Subtasks with progress bar
- ⏱ Per-task time tracker
- 📊 Weekly completion chart
- 🔥 Streak counter
- 🎉 Confetti on task completion
- 🔴 Overdue date detection
- 🏷️ Tags, Due dates, Categories
- Count-up stat animations
- Motivational quotes (random)

### Backend (REST API)
- Full CRUD for tasks
- Subtask management
- Status cycling (Todo → In Progress → Done)
- Star toggle
- Time tracking log
- Streak calculation
- Weekly chart data
- Search + filter by category/status/priority

---

## Quick Start

### 1. MongoDB
```bash
brew services start mongodb-community   # macOS
sudo systemctl start mongod             # Linux
```

### 2. Backend
```bash
cd backend
npm install
npm run dev
# → http://localhost:5000
```

### 3. Frontend
```bash
# Just open frontend/index.html in Chrome
open frontend/index.html
```

---

## API Endpoints

| Method | Route | Action |
|--------|-------|--------|
| GET | /api/tasks | Get all (filter: category, status, priority, search, starred, view) |
| GET | /api/tasks/stats | Stats + streak + weekly chart |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| PATCH | /api/tasks/:id/status | Cycle status |
| PATCH | /api/tasks/:id/star | Toggle star |
| PATCH | /api/tasks/:id/time | Log time (seconds) |
| POST | /api/tasks/:id/subtasks | Add subtask |
| PATCH | /api/tasks/:id/subtasks/:sid | Toggle subtask |
| DELETE | /api/tasks/:id/subtasks/:sid | Delete subtask |
| DELETE | /api/tasks/completed | Clear all done |
| GET | /api/health | Health check |

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| ⌘K | Open Command Palette |
| ⌘N | New Task |
| ⌘↵ | Save (in modal) |
| Esc | Close modal |
| 1 | List View |
| 2 | Board View |
| D | Toggle Dark Mode |

---

## Folder Structure
```
taskos-pro/
├── frontend/
│   └── index.html       ← Complete app (1 file)
└── backend/
    ├── .env
    ├── package.json
    └── src/
        ├── server.js
        ├── models/Task.js
        ├── controllers/taskController.js
        └── routes/taskRoutes.js
```
