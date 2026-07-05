// localTaskApi.ts
// Helper functions for CRUD operations on tasks using localStorage
import type { Task } from "./types";

const TASKS_KEY = "tasks";

function getTasks(): Task[] {
  try {
    const tasks = JSON.parse(localStorage.getItem(TASKS_KEY) || "[]");
    return Array.isArray(tasks) ? tasks as Task[] : [];
  } catch {
    localStorage.setItem(TASKS_KEY, "[]");
    return [];
  }
}

function saveTasks(tasks: Task[]): void {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

function addTask(task: Partial<Task>): Task {
  const tasks = getTasks();
  const newTask: Task = {
    ...task,
    _id: Date.now().toString(),
    status: "active",
    createdAt: new Date().toISOString(),
    completedAt: null,
  } as Task;
  tasks.unshift(newTask);
  saveTasks(tasks);
  return newTask;
}

function updateTask(id: string, updates: Partial<Task>): Task | null {
  const tasks = getTasks();
  const idx = tasks.findIndex((t) => t._id === id);
  if (idx !== -1) {
    tasks[idx] = { ...tasks[idx], ...updates };
    saveTasks(tasks);
    return tasks[idx];
  }
  return null;
}

function deleteTask(id: string): void {
  let tasks = getTasks();
  tasks = tasks.filter((t) => t._id !== id);
  saveTasks(tasks);
}

export { getTasks, addTask, updateTask, deleteTask };