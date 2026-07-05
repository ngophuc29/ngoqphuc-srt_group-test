import React, { useState } from "react";
import { Card } from "./ui/card";
import type { Task } from "../lib/types";
import Calendar from "react-calendar";
import 'react-calendar/dist/Calendar.css';

interface TaskCalendarProps {
  tasks: Task[];
  filter?: string;
  priorityFilter?: "all" | "low" | "medium" | "high";
  search?: string;
  selectedTagsFilter?: string[];
}

const TaskCalendar: React.FC<TaskCalendarProps> = ({ tasks, filter = 'all', priorityFilter = 'all', search = '', selectedTagsFilter = [] }) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Lấy các task theo ngày và filter
  const tasksByDate = (date: Date) => {
    const dayStr = date.toLocaleDateString();
    return tasks.filter(t => {
      // So sánh createdAt hoặc deadline cùng ngày
      const match = (t.createdAt && new Date(t.createdAt).toLocaleDateString() === dayStr) ||
        (t.deadline && new Date(t.deadline).toLocaleDateString() === dayStr);
      if (!match) return false;
      // Áp dụng filter trạng thái
      if (filter === 'active' && t.status !== 'active') return false;
      if (filter === 'completed' && t.status !== 'complete') return false;
      // Áp dụng filter độ ưu tiên
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      // Áp dụng search
      if (search.trim() && !t.title.toLowerCase().includes(search.trim().toLowerCase())) return false;
      // Áp dụng tag
      if (selectedTagsFilter.length > 0 && (!t.tags || !selectedTagsFilter.some(tag => t.tags && t.tags.includes(tag)))) return false;
      return true;
    });
  };

  return (
    <Card className="p-4 mb-4">
      <h2 className="text-lg font-bold mb-2">Lịch nhiệm vụ</h2>
      <div className="flex flex-col md:flex-row gap-4">
        <Calendar
          onChange={date => setSelectedDate(date as Date)}
          value={selectedDate}
          tileContent={({ date, view }) => {
            if (view === 'month') {
              const count = tasksByDate(date).length;
              return count > 0 ? <span className="block text-xs text-primary font-bold">•</span> : null;
            }
            return null;
          }}
        />
        <div className="flex-1">
          {selectedDate && (
            <div>
              <div className="font-semibold mb-2">Nhiệm vụ ngày {selectedDate.toLocaleDateString()}:</div>
              {/* Đang làm */}
              <div className="font-medium text-blue-600 mt-2">Đang làm</div>
              <ul className="list-disc pl-5 mb-2">
                {tasksByDate(selectedDate).filter(task => task.status === 'active' && (!task.deadline || new Date(task.deadline).getTime() >= Date.now())).length === 0 && <li className="text-muted-foreground text-sm">Không có nhiệm vụ.</li>}
                {tasksByDate(selectedDate).filter(task => task.status === 'active' && (!task.deadline || new Date(task.deadline).getTime() >= Date.now())).map((task, idx) => (
                  <li key={task._id ?? idx} className="text-sm">
                    <span className="font-medium">{task.title}</span>
                    {task.deadline && (() => {
                      const d = new Date(task.deadline);
                      let deadlineStr = '';
                      if (d.getHours() !== 0 || d.getMinutes() !== 0 || d.getSeconds() !== 0) {
                        deadlineStr = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      } else {
                        deadlineStr = d.toLocaleDateString();
                      }
                      return (
                        <span className="ml-2 text-xs text-info">(Deadline: {deadlineStr})</span>
                      );
                    })()}
                  </li>
                ))}
              </ul>
              {/* Hoàn thành */}
              <div className="font-medium text-green-600 mt-2">Hoàn thành</div>
              <ul className="list-disc pl-5 mb-2">
                {tasksByDate(selectedDate).filter(task => task.status === 'complete').length === 0 && <li className="text-muted-foreground text-sm">Không có nhiệm vụ.</li>}
                {tasksByDate(selectedDate).filter(task => task.status === 'complete').map((task, idx) => (
                  <li key={task._id ?? idx} className="text-sm">
                    <span className="font-medium">{task.title}</span>
                    {task.deadline && (() => {
                      const d = new Date(task.deadline);
                      let deadlineStr = '';
                      if (d.getHours() !== 0 || d.getMinutes() !== 0 || d.getSeconds() !== 0) {
                        deadlineStr = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      } else {
                        deadlineStr = d.toLocaleDateString();
                      }
                      return (
                        <span className="ml-2 text-xs text-info">(Deadline: {deadlineStr})</span>
                      );
                    })()}
                  </li>
                ))}
              </ul>
              {/* Quá hạn */}
              <div className="hidden font-medium text-red-600 mt-2">Quá hạn</div>
              <ul className="hidden list-disc pl-5 mb-2">
                {tasksByDate(selectedDate).filter(task => (
                  (task.status === 'active' && task.deadline && new Date(task.deadline).getTime() < Date.now()) ||
                  (task.status === 'complete' && task.completedAt && task.deadline && new Date(task.completedAt).getTime() > new Date(task.deadline).getTime())
                )).length === 0 && <li className="text-muted-foreground text-sm">Không có nhiệm vụ.</li>}
                {tasksByDate(selectedDate).filter(task => (
                  (task.status === 'active' && task.deadline && new Date(task.deadline).getTime() < Date.now()) ||
                  (task.status === 'complete' && task.completedAt && task.deadline && new Date(task.completedAt).getTime() > new Date(task.deadline).getTime())
                )).map((task, idx) => (
                  <li key={task._id ?? idx} className="text-sm">
                    <span className="font-medium">{task.title}</span>
                    {task.deadline && (() => {
                      const d = new Date(task.deadline);
                      let deadlineStr = '';
                      if (d.getHours() !== 0 || d.getMinutes() !== 0 || d.getSeconds() !== 0) {
                        deadlineStr = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      } else {
                        deadlineStr = d.toLocaleDateString();
                      }
                      return (
                        <span className="ml-2 text-xs text-info">(Deadline: {deadlineStr})</span>
                      );
                    })()}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default TaskCalendar;
