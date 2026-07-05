import React from "react";
import { Card } from "./ui/card";
import type { Task } from "../lib/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface TaskStatsChartProps {
  tasks: Task[];
  filter?: string;
  priorityFilter?: "all" | "low" | "medium" | "high";
  search?: string;
  selectedTagsFilter?: string[];
}

// Helper: lấy 7 ngày gần nhất
function getLast7Days(): Date[] {
  const days: Date[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d);
  }
  return days;
}

const TaskStatsChart: React.FC<TaskStatsChartProps> = ({ tasks, filter = 'all', priorityFilter = 'all', search = '', selectedTagsFilter = [] }) => {
  const days: Date[] = getLast7Days();
  // Áp dụng filter cho tasks
  const filteredTasks: Task[] = tasks.filter(t => {
    let match = true;
    if (filter === 'active' && t.status !== 'active') match = false;
    if (filter === 'completed' && t.status !== 'complete') match = false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) match = false;
    if (search.trim() && !t.title.toLowerCase().includes(search.trim().toLowerCase())) match = false;
    if (selectedTagsFilter.length > 0 && (!t.tags || !selectedTagsFilter.some(tag => t.tags && t.tags.includes(tag)))) match = false;
    return match;
  });
  // Chu?n b? data cho bi?u d?
  type ChartData = { day: string; 'Đang làm': number; 'Hoàn thành': number; 'Quá hạn': number };
  const data: ChartData[] = days.map(day => {
    const dayStr = day.toLocaleDateString();
    // Đang làm (active, chưa quá hạn)
    const doing = filteredTasks.filter(t => t.status === 'active' && (!t.deadline || new Date(t.deadline).getTime() >= Date.now()) && new Date(t.createdAt).toLocaleDateString() === dayStr).length;
    // Hoàn thành (complete)
    const completed = filteredTasks.filter(t => t.status === 'complete' && t.completedAt && new Date(t.completedAt).toLocaleDateString() === dayStr).length;
    // Quá hạn (active đã quá hạn hoặc complete nhưng hoàn thành trễ)
    const overdue = filteredTasks.filter(t => (
      (t.status === 'active' && t.deadline && new Date(t.deadline).toLocaleDateString() === dayStr && new Date(t.deadline).getTime() < Date.now()) ||
      (t.status === 'complete' && t.completedAt && t.deadline && new Date(t.completedAt).toLocaleDateString() === dayStr && new Date(t.completedAt).getTime() > new Date(t.deadline).getTime())
    )).length;
    return {
      day: dayStr,
      'Đang làm': doing,
      'Hoàn thành': completed,
      'Quá hạn': overdue,
    };
  });

  return (
    <Card className="p-4 mb-4">
      <h2 className="text-lg font-bold mb-2">Thống kê nhiệm vụ 7 ngày gần nhất</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
          <XAxis dataKey="day" fontSize={12} />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Bar dataKey="Đang làm" fill="#3b82f6" />
          <Bar dataKey="Hoàn thành" fill="#10b981" />
          {/* <Bar dataKey="Quá hạn" fill="#ef4444" /> */}
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};

export default TaskStatsChart;
