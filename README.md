# To-Do App – Preliminary Assignment Submission

## 🚀 Project Setup & Usage

### Method 1: Local Node.js environment
```bash
npm install
npm run dev
```

### Method 2: Docker containerization (Encouraged requirement)
```bash
# Build and run using Docker Compose
docker compose up --build -d

# Open the app in your browser at: http://localhost:3000
```

## 🔗 Deployed Web URL or APK file
https://web-track-naver-todoapp-ngophuc29.vercel.app/

## 🎥 Demo Video
https://youtu.be/sMWVqYQuUic

## 💻 Project Introduction

### a. Overview
This is a modern To-Do List application that helps users manage daily tasks efficiently: add, edit, delete, complete, pause/resume, prioritize, set deadlines, tag, filter, search, paginate, view statistics, calendar, and receive notifications. The app uses localStorage for data persistence in the browser, with no backend required.

### b. Key Features & Function Manual
- **Add task:** Enter content, set priority, deadline, tags, and click "Add" to create a new task.
- **Edit task:** Click the pencil icon to edit the task title, description, priority, deadline, progress, and tags inline.
- **Delete task:** Click the trash icon to remove a task. Undo deletion within 5 seconds with an interactive inline countdown display.
- **Mark as complete:** Click the circle icon to toggle between complete/incomplete status. Completed tasks are timestamped.
- **Pause/Resume/Start task:** Temporarily pause or resume a task in progress. Only one task can be "doing" at a time, with warnings if switching.
- **Set priority:** Assign priority (low/medium/high) to each task for better organization and filtering.
- **Set deadline:** Add a deadline for each task. The UI color changes as the deadline approaches.
- **Tag management:** Add, remove, and assign tags to tasks. Removing a tag will also remove it from all tasks.
- **Filter tasks:** Filter by status (all, active, paused, completed), by date (today, yesterday, week, month, all), by priority, by tag, and by keyword.
- **Search:** Instantly search tasks by title.
- **Pagination:** Display up to 4 tasks per page, with navigation controls and ellipsis for large lists.
- **Statistics:** Show the number of completed, active, paused, and overdue tasks.
- **Statistics chart:** Visualize task statistics over the last 7 days with a bar chart (doing, completed, overdue).
- **Calendar view:** View tasks by date in a calendar interface, see tasks for each day.
- **Real-time interaction feedback:** Get toast notifications for user interactions (add, edit, status change, restore).
- **Undo delete:** Restore a deleted task within 5 seconds using an inline countdown overlay directly on the task card.
- **Progress tracking:** Update and display task progress (0-100%) with a progress bar.
- **Responsive UI:** Works well on both desktop and mobile.
- **Onboarding tour:** Step-by-step guide for new users.

### c. Unique Features (What’s special about this app?)
- Modern, responsive UI with smooth glassmorphism, animations, and color feedback.
- Data is stored entirely in localStorage, no login or backend required.
- Advanced filtering by date, status, priority, tag, and keyword.
- Tag management and tag-based filtering.
- Calendar view for task overview by date.
- Statistics chart for productivity tracking.
- Pause/resume tasks and track progress.
- Undo delete with a single click and an interactive inline countdown display.
- Interactive onboarding tour for first-time users.
- Docker container support (multi-stage production builds with Nginx).

### d. Technology Stack and Implementation Methods
- **Frontend:** React, TypeScript, TailwindCSS
- **State:** React useState/useEffect
- **UI:** TailwindCSS, Lucide Icons, Radix UI, Recharts, React-Select, Driver.js
- **Data:** localStorage (CRUD via helper functions)

### e. Service Architecture & Database structure
- The app uses only client-side localStorage to store the task list.
- No backend or database server is used.
- Task data structure:
```ts
type Task = {
  _id: string;
  title: string;
  description?: string;
  tags?: string[];
  status: "active" | "complete";
  createdAt: string;
  completedAt: string | null;
  priority?: "low" | "medium" | "high";
  deadline?: string; // ISO date string (yyyy-mm-dd or full ISO)
  progress?: number;
  isDoing?: boolean;
  lastAction?: "start" | "resume" | "pause";
};
```

## 🧠 Reflection
### a. If you had more time, what would you expand?
- Add authentication and sync data with a backend.
- Add recurring tasks and richer reminder settings.
- Support drag-and-drop to reorder tasks.
- Add dark mode, multi-language support, and unit tests for core task logic.

### b. If you integrate AI APIs more for your app, what would you do?
- Suggest tasks automatically based on user history.
- Analyze habits and provide smart reminders.
- Automatically categorize tasks based on content.
- Predict realistic deadlines and procrastination patterns.

## ✅ Checklist
- [x] Code runs without errors
- [x] All required features implemented (add/edit/delete/complete tasks)
- [x] All ✍️ sections are filled
- [x] Tag management, priority, deadline, pause/resume, statistics, calendar, notification, undo delete, onboarding features
