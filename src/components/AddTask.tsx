import React, { useState, type KeyboardEvent, type ChangeEvent } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { addTask } from "../lib/localTaskApi";
import type { Task } from "../lib/types";

interface AddTaskProps {
    handleNewTaskAdded: () => void;
    allTags: string[];
    setTaskBuffer?: (tasks: Task[]) => void;
}

const AddTask: React.FC<AddTaskProps> = ({ handleNewTaskAdded, allTags, setTaskBuffer }) => {
    const [newTaskTitle, setNewTaskTitle] = useState<string>("");
    const [showDescription, setShowDescription] = useState(false);
    const [description, setDescription] = useState("");
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
    const [deadline, setDeadline] = useState<string>("");
    const [customMins, setCustomMins] = useState<string>("");

    const handleQuickDeadline = (minutes: number) => {
        const date = new Date(Date.now() + minutes * 60000);
        const tzOffset = date.getTimezoneOffset() * 60000;
        const localISOTime = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
        setDeadline(localISOTime);
    };

    const handleCustomMinsChange = (e: ChangeEvent<HTMLInputElement>) => {
        const valStr = e.target.value;
        setCustomMins(valStr);
        const val = parseInt(valStr);
        if (!isNaN(val) && val > 0) {
            handleQuickDeadline(val);
        }
    };

    const addTaskLocal = async (force = false) => {
        if (!deadline) {
            toast.error("Bạn cần chọn deadline cho nhiệm vụ.");
            return;
        }
        if (newTaskTitle.trim()) {
            if (deadline) {
                const deadlineTime = new Date(deadline).getTime();
                if (deadlineTime < Date.now()) {
                    toast.error("Deadline không được ở quá khứ!");
                    return;
                }
                // Kiểm tra trùng/gần deadline theo %
                try {
                    const tasks: Task[] = JSON.parse(localStorage.getItem("tasks") || "[]");
                    let collision = null;
                    let collisionLevel = '';
                    for (const t of tasks) {
                        if (!t.deadline) continue;
                        const tDeadline = new Date(t.deadline).getTime();
                        const diff = Math.abs(tDeadline - deadlineTime);
                        const total = Math.abs(deadlineTime - Date.now());
                        if (total === 0) continue;
                        const percent = 1 - diff / total;
                        if (percent >= 0.7) {
                            collision = t;
                            collisionLevel = '🔴 Rất gần';
                            break;
                        } else if (percent >= 0.4) {
                            collision = t;
                            collisionLevel = '⚠️ Gần';
                        }
                    }
                    if (collision && !force) {
                        toast.warning(
                          `${collisionLevel}: Bạn có chắc muốn tạo task "${newTaskTitle}" với deadline này, vì đã có task "${collision.title}" gần cùng thời gian!`,
                          {
                            action: {
                              label: "Tạo task",
                              onClick: () => addTaskLocal(true)
                            },
                            cancel: {
                              label: "Hủy",
                              onClick: () => {}
                            },
                            duration: 7000
                          }
                        );
                        return;
                    }
                } catch (error) {
                    console.error("Cannot check deadline collision:", error);
                }
            }
            try {
                addTask({
                    title: newTaskTitle,
                    description: showDescription ? description : undefined,
                    tags: selectedTags.length > 0 ? selectedTags : undefined,
                    priority,
                    deadline: deadline || undefined,
                    lastAction: "start",
                    status: "active",
                    isDoing: false,
                    createdAt: new Date().toISOString(),
                } as Partial<Task>);
                if (setTaskBuffer) {
                    const tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
                    setTaskBuffer(tasks);
                    // Gọi lại handleNewTaskAdded để cập nhật count
                    handleNewTaskAdded();
                } else {
                    handleNewTaskAdded();
                }
                toast.success(`Nhiệm vụ ${newTaskTitle} đã được thêm vào.`);

            } catch (error) {
                console.error("Lỗi xảy ra khi thêm task.", error);
                toast.error("Lỗi xảy ra khi thêm nhiệm vụ mới.");
            }
            setNewTaskTitle("");
            setDescription("");
            setSelectedTags([]);
            setShowDescription(false);
            setPriority("medium");
            setDeadline("");
            setCustomMins("");
        } else {
            toast.error("Bạn cần nhập nội dung của nhiệm vụ.");
        }
    };

    const handleKeyPress = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") {
            addTaskLocal();
        }
    };

    const handleSelectTag = (tag: string) => {
        if (!selectedTags.includes(tag)) setSelectedTags([...selectedTags, tag]);
    };
    const handleDeselectTag = (tag: string) => {
        setSelectedTags(selectedTags.filter((t) => t !== tag));
    };

    // Wrapper để tránh truyền event vào addTaskLocal
    const handleAddTaskClick = () => addTaskLocal();

    return (
        <Card className="p-4 border-0 bg-gradient-card shadow-custom-lg">
            <div className="flex flex-col gap-3">
                <Input
                    type="text"
                    placeholder="Công việc hôm nay là ?"
                    className="h-12 text-base bg-slate-50 border-border/50 focus:border-primary/50 focus:ring-primary/20"
                    value={newTaskTitle}
                    onChange={(even: ChangeEvent<HTMLInputElement>) => setNewTaskTitle(even.target.value)}
                    onKeyPress={handleKeyPress}
                />
                <div className="flex flex-col md:flex-row md:items-center gap-4 bg-slate-50/50 p-3 rounded-lg border border-slate-100 dark:bg-slate-900/30 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Mức độ ưu tiên:</label>
                        <select
                            className="border rounded px-2.5 py-1.5 text-sm bg-white dark:bg-slate-800 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                            value={priority}
                            onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
                        >
                            <option value="low">Thấp</option>
                            <option value="medium">Trung bình</option>
                            <option value="high">Cao</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Hạn chót (Deadline):</label>
                            <input
                                type="datetime-local"
                                className="border rounded px-2.5 py-1.5 text-sm bg-white dark:bg-slate-800 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                value={deadline}
                                onChange={e => {
                                    setDeadline(e.target.value);
                                    setCustomMins("");
                                }}
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="text-[11px] font-medium text-muted-foreground mr-1">Tạo nhanh:</span>
                            {[5, 10, 20, 30, 60, 120].map((mins) => (
                                <button
                                    key={mins}
                                    type="button"
                                    onClick={() => {
                                        handleQuickDeadline(mins);
                                        setCustomMins("");
                                    }}
                                    className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-primary/5 hover:bg-primary/10 text-primary border border-primary/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                                >
                                    +{mins >= 60 ? `${mins / 60}h` : `${mins} phút`}
                                </button>
                            ))}
                            <div className="flex items-center gap-1.5 ml-1 border-l pl-2 border-slate-200 dark:border-slate-700">
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="Số phút khác..."
                                    value={customMins}
                                    onChange={handleCustomMinsChange}
                                    className="w-24 px-2 py-0.5 text-[11px] border rounded bg-white dark:bg-slate-800 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                        </div>
                    </div>
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                    <input
                        type="checkbox"
                        checked={showDescription}
                        onChange={() => setShowDescription((v) => !v)}
                    />
                    Thêm mô tả cho nhiệm vụ?
                </label>
                {showDescription && (
                    <textarea
                        placeholder="Mô tả chi tiết (không bắt buộc)"
                        className="h-20 text-base bg-slate-50 border border-border/50 focus:border-primary/50 focus:ring-primary/20 rounded px-3 py-2 resize-none"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                )}
                <div className="flex flex-col gap-2">
                    <div className="font-medium text-sm">Gắn tag cho nhiệm vụ (nếu chưa có tag mong muốn,thêm ở trên nhé 🙄):</div>
                    <div className="flex flex-wrap gap-2">
                        {allTags.length === 0 && (
                            <span className="text-xs text-muted-foreground">
                                Chưa có tag nào, hãy tạo tag ở phần quản lý tag.
                            </span>
                        )}
                        {allTags.map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                className={`px-2 py-1 rounded text-xs border ${
                                    selectedTags.includes(tag)
                                        ? "bg-primary text-white border-primary"
                                        : "bg-primary/10 text-primary border-primary/30"
                                }`}
                                onClick={() =>
                                    selectedTags.includes(tag) ? handleDeselectTag(tag) : handleSelectTag(tag)
                                }
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>
                <Button
                    variant="default"
                    size="lg"
                    className="px-6 self-end"
                    onClick={handleAddTaskClick}
                    disabled={!newTaskTitle.trim()}
                >
                    <Plus className="size-5" />
                    Thêm
                </Button>
            </div>
        </Card>
    );
};

export default AddTask;
