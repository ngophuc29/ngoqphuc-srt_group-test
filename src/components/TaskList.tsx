import React from "react";
import TaskEmptyState from "./TaskEmptyState";
import TaskCard from "./TaskCard";
import type { Task } from "../lib/types";

interface TaskListProps {
    filteredTasks: Task[];
    filter: string;
    handleTaskChanged: () => void;
    allTags?: string[];
}

const TaskList: React.FC<TaskListProps> = ({ filteredTasks, filter, handleTaskChanged, allTags }) => {
    // Nếu muốn filter riêng task đang làm:
    // if (filter === 'doing') {
    //     filteredTasks = filteredTasks.filter(task => task.isDoing);
    // }
    if (!filteredTasks || filteredTasks.length === 0) {
        return <TaskEmptyState filter={filter} />;
    }

    return (
        <div className="space-y-2">
            {filteredTasks
                .slice()
                .sort((a, b) => {
                    // Task chưa hoàn thành lên trên, hoàn thành xuống dưới
                    if (a.status === "complete" && b.status !== "complete") return 1;
                    if (a.status !== "complete" && b.status === "complete") return -1;
                    // Nếu đều chưa hoàn thành, sort theo deadline gần nhất
                    if (a.status !== "complete" && b.status !== "complete") {
                        const aDeadline = a.deadline ? new Date(a.deadline).getTime() : Infinity;
                        const bDeadline = b.deadline ? new Date(b.deadline).getTime() : Infinity;
                        return aDeadline - bDeadline;
                    }
                    // Nếu đều hoàn thành, giữ nguyên thứ tự
                    return 0;
                })
                .map((task, index) => (
                    <TaskCard
                        key={task._id ?? index}
                        task={task}
                        index={index}
                        handleTaskChanged={handleTaskChanged}
                        allTags={allTags}
                    />
                ))}
        </div>
    );
};

export default TaskList;