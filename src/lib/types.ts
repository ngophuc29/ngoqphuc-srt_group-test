// src/lib/types.ts
export type Task = {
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
