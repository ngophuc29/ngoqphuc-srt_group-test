import React, { useState } from "react";
import { Card } from "./ui/card";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";
import { Calendar, CheckCircle2, Circle, SquarePen, Trash2 } from "lucide-react";
import { Input } from "./ui/input";
import { toast } from "sonner";
import { updateTask, deleteTask as deleteTaskLocal } from "../lib/localTaskApi";
import type { Task } from "../lib/types";

interface TaskCardProps {
    task: Task;
    index: number;
    handleTaskChanged: () => void;
    allTags?: string[];
}

const TaskCard: React.FC<TaskCardProps> = ({ task, index, handleTaskChanged, allTags }) => {
    const [isEditting, setIsEditting] = useState(false);
    const [updateTaskTitle, setUpdateTaskTitle] = useState(task.title || "");
    const [updateDescription, setUpdateDescription] = useState(task.description || "");
    const [updateTags, setUpdateTags] = useState<string[]>(task.tags ? [...task.tags] : []);
    const [updatePriority, setUpdatePriority] = useState<"low" | "medium" | "high">(task.priority || "medium");
    const [updateDeadline, setUpdateDeadline] = useState(task.deadline || "");
    const [customMins, setCustomMins] = useState("");
    const [isUndoActive, setIsUndoActive] = useState(false);
    const [undoSeconds, setUndoSeconds] = useState(5);
    const deleteIntervalRef = React.useRef<any>(null);

    const handleUndoDelete = () => {
        if (deleteIntervalRef.current) {
            clearInterval(deleteIntervalRef.current);
            deleteIntervalRef.current = null;
        }
        setIsUndoActive(false);
        setUndoSeconds(5);
        toast.success(`Nhiệm vụ "${task.title}" đã được khôi phục.`);
    };

    const handleQuickDeadline = (minutes: number) => {
        const date = new Date(Date.now() + minutes * 60000);
        const tzOffset = date.getTimezoneOffset() * 60000;
        const localISOTime = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
        setUpdateDeadline(localISOTime);
    };

    const handleCustomMinsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const valStr = e.target.value;
        setCustomMins(valStr);
        const val = parseInt(valStr);
        if (!isNaN(val) && val > 0) {
            handleQuickDeadline(val);
        }
    };
    const [updateProgress, setUpdateProgress] = useState<number>(typeof task.progress === 'number' ? task.progress : 0);
    // Force re-render m?i 5s d? c?p nh?t m?u v? countdown deadline
    const [, setTick] = useState(0);
    const activeIntervalsRef = React.useRef<any[]>([]);

    React.useEffect(() => {
        const interval = setInterval(() => setTick(t => t + 1), 5000);
        return () => {
            clearInterval(interval);
            activeIntervalsRef.current.forEach(id => clearInterval(id));
            if (deleteIntervalRef.current) {
                clearInterval(deleteIntervalRef.current);
            }
        };
    }, []);

    const deleteTask = async (taskId: string) => {
        setIsUndoActive(true);
        setUndoSeconds(5);

        let secondsLeft = 5;
        deleteIntervalRef.current = setInterval(() => {
            secondsLeft -= 1;
            if (secondsLeft > 0) {
                setUndoSeconds(secondsLeft);
            } else {
                clearInterval(deleteIntervalRef.current);
                deleteIntervalRef.current = null;
                deleteTaskLocal(taskId);
                handleTaskChanged();
            }
        }, 1000);
    };

    const updateTaskHandler = async () => {
        try {
            const trimmedTitle = updateTaskTitle.trim();
            if (!trimmedTitle) {
                toast.error("Bạn cần nhập nội dung của nhiệm vụ.");
                return;
            }

            setIsEditting(false);
            updateTask(task._id, {
                title: trimmedTitle,
                description: updateDescription || undefined,
                tags: updateTags.length > 0 ? updateTags : undefined,
                priority: updatePriority,
                deadline: updateDeadline || undefined,
                progress: Math.max(0, Math.min(100, updateProgress)),
            });
            toast.success("Nhiệm vụ đã được cập nhật");
            handleTaskChanged();
        } catch (error) {
            console.error("Lỗi xảy ra khi update task.", error);
            toast.error("Lỗi xảy ra khi cập nhật nhiệm vụ.");
        }
    };

    const toggleTaskCompleteButton = async () => {
        try {
            if (task.status === "active") {
                updateTask(task._id, {
                    status: "complete",
                    completedAt: new Date().toISOString(),
                    progress: 100,
                    isDoing: false,
                });
                toast.success(`${task.title} đã hoàn thành.`);
            } else {
                updateTask(task._id, {
                    status: "active",
                    completedAt: null,
                    progress: typeof task.progress === 'number' && task.progress < 100 ? task.progress : 0,
                    isDoing: false,
                });
                toast.success(`${task.title} đã đổi sang chưa hoàn thành.`);
            }
            handleTaskChanged();
        } catch (error) {
            console.error("Lỗi xảy ra khi update task.", error);
            toast.error("Lỗi xảy ra khi cập nhật nhiệm vụ.");
        }
    };


    // Bắt đầu hoặc tiếp tục task
    const handleStartOrResumeDoing = async () => {
        try {
            const tasks: Task[] = JSON.parse(localStorage.getItem("tasks") || "[]");
            const otherDoing = tasks.find(t => t.isDoing && t._id !== task._id);
            if (otherDoing) {
                toast.warning(
                  `Bạn đang thực hiện task "${otherDoing.title}". Bạn muốn dừng task đó để làm task này, hay làm cả hai?`,
                  {
                    action: {
                      label: "Dừng task cũ",
                      onClick: () => {
                        const updatedTasks = tasks.map(t => t._id === task._id
                          ? { ...t, isDoing: true, lastAction: t.lastAction === 'start' ? 'resume' : 'start' }
                          : { ...t, isDoing: false });
                        localStorage.setItem("tasks", JSON.stringify(updatedTasks));
                        handleTaskChanged();
                        toast.success(`Đang làm: ${task.title}`);
                      }
                    },
                    cancel: {
                      label: "Làm cả hai",
                      onClick: () => {
                        const updatedTasks = tasks.map(t => t._id === task._id
                          ? { ...t, isDoing: true, lastAction: t.lastAction === 'start' ? 'resume' : 'start' }
                          : t);
                        localStorage.setItem("tasks", JSON.stringify(updatedTasks));
                        handleTaskChanged();
                        toast.success(`Đang làm: ${task.title}`);
                      }
                    },
                    duration: 8000
                  }
                );
                return;
            }
            // N?u kh?ng c? task kh?c dang l?m, ch? set task n?y isDoing=true
            const updatedTasks = tasks.map(t => t._id === task._id
              ? { ...t, isDoing: true, lastAction: t.lastAction === 'start' ? 'resume' : 'start' }
              : { ...t, isDoing: false });
            localStorage.setItem("tasks", JSON.stringify(updatedTasks));
            handleTaskChanged();
            toast.success(`Đang làm: ${task.title}`);
        } catch {
            toast.error("Không thể cập nhật trạng thái đang làm.");
        }
    };

    // Tạm dừng task đang làm
    const handlePauseDoing = async () => {
        try {
            const updatedTask = updateTask(task._id, { isDoing: false, lastAction: 'pause' });
            if (!updatedTask) {
                throw new Error("Task not found");
            }
            handleTaskChanged();
            toast.info(`Đã tạm dừng: ${task.title}`);
        } catch (error) {
            console.error("Cannot pause task:", error);
            toast.error("Không thể tạm dừng task.");
        }
    };

    const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (event.key === "Enter") {
            updateTaskHandler();
        }
    };

    const handleSelectTag = (tag: string) => {
        if (!updateTags.includes(tag)) setUpdateTags([...updateTags, tag]);
    };
    const handleDeselectTag = (tag: string) => {
        setUpdateTags(updateTags.filter((t) => t !== tag));
    };

    return (
        <Card
            className={cn(
                "p-4 bg-gradient-card border-0 shadow-custom-md hover:shadow-custom-lg transition-all duration-200 animate-fade-in group",
                isUndoActive && "border border-red-200 bg-red-50/10 dark:bg-red-950/5",
                task.status === "complete" && "opacity-75",
                (() => {
                    // ??i m?u bg theo % th?i gian c?n l?i d?n deadline
                    if (task.deadline && task.status === 'active' && !isUndoActive) {
                        const now = Date.now();
                        const deadlineTime = new Date(task.deadline).getTime();
                        const createdTime = new Date(task.createdAt).getTime();
                        const total = deadlineTime - createdTime;
                        const left = deadlineTime - now;
                        if (total > 0) {
                            const percent = left / total;
                            if (left <= 0) return 'bg-red-200';
                            if (percent <= 0.1) return 'bg-red-100';
                            if (percent <= 0.3) return 'bg-orange-100';
                            if (percent <= 0.5) return 'bg-yellow-100';
                        }
                    }
                    return '';
                })()
            )}
            style={{ animationDelay: `${index * 50}ms` }}
        >
            {isUndoActive ? (
                <div className="flex items-center justify-between w-full py-1 animate-pulse-slow">
                    <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center text-red-600 dark:text-red-400">
                            <Trash2 className="size-4 animate-bounce" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                Đã xóa: <span className="italic font-normal">"{task.title}"</span>
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Hoàn tác trong <span className="font-bold text-red-500 text-sm">{undoSeconds}</span> giây...
                            </p>
                        </div>
                    </div>
                    <Button
                        size="sm"
                        variant="outline"
                        className="border-primary/30 hover:border-primary text-primary hover:bg-primary/5 transition-all hover:scale-105 active:scale-95 cursor-pointer font-medium"
                        onClick={handleUndoDelete}
                    >
                        Hoàn tác
                    </Button>
                </div>
            ) : (
                <div className="flex items-center gap-4">
                {/* n?t tr?n */}
                <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                        "flex-shrink-0 size-8 rounded-full transition-all duration-200",
                        task.status === "complete"
                            ? "text-success hover:text-success/80"
                            : "text-muted-foreground hover:text-primary"
                    )}
                    onClick={toggleTaskCompleteButton}
                >
                    {task.status === "complete" ? (
                        <CheckCircle2 className="size-5" />
                    ) : (
                        <Circle className="size-5" />
                    )}
                </Button>

                {/* hi?n th? ho?c ch?nh s?a ti?u d?, m? t?, tag */}
                <div className="flex-1 min-w-0">
                    {isEditting ? (
                        <>
                            <Input
                                placeholder="Công việc hôm nay là ?"
                                className="flex-1 h-12 text-base border-border/50 focus:border-primary/50 focus:ring-primary/20 mb-2"
                                type="text"
                                value={updateTaskTitle}
                                onChange={(e) => setUpdateTaskTitle(e.target.value)}
                                onKeyPress={handleKeyPress}
                            />
                            <textarea
                                placeholder="Mô tả chi tiết (không bắt buộc)"
                                className="h-16 w-full text-base bg-slate-50 border border-border/50 focus:border-primary/50 focus:ring-primary/20 rounded px-3 py-2 resize-none mb-2"
                                value={updateDescription}
                                onChange={(e) => setUpdateDescription(e.target.value)}
                                onKeyDown={handleKeyPress}
                            />
                            <div className="flex flex-col gap-2 mb-2 bg-slate-50/50 p-2 rounded-lg border border-slate-100 dark:bg-slate-900/30 dark:border-slate-800">
                                <div className="flex items-center gap-2">
                                    <label className="text-sm">Mức độ ưu tiên:</label>
                                    <select
                                        className="border rounded px-2 py-1 text-sm bg-white dark:bg-slate-800 dark:border-slate-700 focus:outline-none"
                                        value={updatePriority}
                                        onChange={e => setUpdatePriority(e.target.value as "low" | "medium" | "high")}
                                    >
                                        <option value="low">Thấp</option>
                                        <option value="medium">Trung bình</option>
                                        <option value="high">Cao</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <label className="text-sm">Deadline:</label>
                                        <input
                                            type="datetime-local"
                                            className="border rounded px-2.5 py-1 text-sm bg-white dark:bg-slate-800 dark:border-slate-700 focus:outline-none"
                                            value={updateDeadline}
                                            onChange={e => {
                                                setUpdateDeadline(e.target.value);
                                                setCustomMins("");
                                            }}
                                        />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1 mt-0.5">
                                        <span className="text-[10px] font-medium text-muted-foreground mr-1">Tạo nhanh:</span>
                                        {[5, 10, 20, 30, 60, 120].map((mins) => (
                                            <button
                                                key={mins}
                                                type="button"
                                                onClick={() => {
                                                    handleQuickDeadline(mins);
                                                    setCustomMins("");
                                                }}
                                                className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-primary/5 hover:bg-primary/10 text-primary border border-primary/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                                            >
                                                +{mins >= 60 ? `${mins / 60}h` : `${mins} phút`}
                                            </button>
                                        ))}
                                        <div className="flex items-center gap-1 ml-1 border-l pl-1.5 border-slate-200 dark:border-slate-700">
                                            <input
                                                type="number"
                                                min="1"
                                                placeholder="Số phút..."
                                                value={customMins}
                                                onChange={handleCustomMinsChange}
                                                className="w-16 px-1.5 py-0.5 text-[10px] border rounded bg-white dark:bg-slate-800 dark:border-slate-700 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                                <label className="text-sm">Ti?n d? (%):</label>
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={updateProgress}
                                    onChange={e => setUpdateProgress(Math.max(0, Math.min(100, Number(e.target.value))))}
                                    className="border rounded px-2 py-1 text-sm w-20"
                                />
                                <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={updateProgress}
                                    onChange={e => setUpdateProgress(Number(e.target.value))}
                                    className="ml-2 w-32"
                                />
                                <span className="ml-2 text-xs">{updateProgress}%</span>
                            </div>
                            {allTags && (
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {allTags.length === 0 && (
                                        <span className="text-xs text-muted-foreground">Chưa có tag nào.</span>
                                    )}
                                    {allTags.map((tag) => (
                                        <button
                                            key={tag}
                                            type="button"
                                            className={`px-2 py-1 rounded text-xs border ${updateTags.includes(tag) ? "bg-primary text-white border-primary" : "bg-primary/10 text-primary border-primary/30"}`}
                                            onClick={() => updateTags.includes(tag) ? handleDeselectTag(tag) : handleSelectTag(tag)}
                                        >
                                            {tag}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <div className="flex items-center gap-2 mb-1">
                                <p
                                    className={cn(
                                        "text-base transition-all duration-200",
                                        task.status === "complete"
                                            ? "line-through text-muted-foreground"
                                            : "text-foreground"
                                    )}
                                >
                                    {task.title}
                                </p>
                                {task.priority && (
                                    <span className={
                                        task.priority === "high"
                                            ? "px-2 py-0.5 rounded text-xs bg-red-100 text-red-600 border border-red-300 font-semibold"
                                            : task.priority === "medium"
                                            ? "px-2 py-0.5 rounded text-xs bg-yellow-100 text-yellow-700 border border-yellow-300 font-semibold"
                                            : "px-2 py-0.5 rounded text-xs bg-green-100 text-green-700 border border-green-300 font-semibold"
                                    }>
                                        {task.priority === "high" ? "Cao" : task.priority === "medium" ? "Trung bình" : "Thấp"}
                                    </span>
                                )}
                            </div>
                            {task.description && (
                                <p className="text-xs text-muted-foreground mt-1 whitespace-pre-line">{task.description}</p>
                            )}
                            <div className="w-full h-2 bg-gray-200 rounded mt-2">
                                <div className={cn("h-2 rounded transition-all duration-300", updateProgress === 100 ? "bg-green-500" : updateProgress >= 70 ? "bg-yellow-400" : "bg-blue-400")}
                                    style={{ width: `${typeof task.progress === 'number' ? task.progress : 0}%` }}
                                />
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">Tiến độ {typeof task.progress === 'number' ? task.progress : 0}%</div>
                        </>
                    )}
                    {/* ng?y t?o, ng?y ho?n th?nh, ng?y h?t h?n, deadline c?n bao nhi?u */}
                    <div className="flex flex-col gap-1 mt-1">
                        <div className="flex items-center gap-2">
                            <Calendar className="size-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Ngày tạo: {new Date(task.createdAt).toLocaleString()}</span>
                        </div>
                        {task.completedAt && (
                            <div className="flex items-center gap-2">
                                <Calendar className="size-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">Ngày hoàn thành: {new Date(task.completedAt).toLocaleString()}</span>
                            </div>
                        )}
                        {task.deadline && (
                            <div className="flex items-center gap-2">
                                <Calendar className="size-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">Ngày hết hạn: {new Date(task.deadline).toLocaleString()}</span>
                            </div>
                        )}
                        {/* Lu?n hi?n th? deadline c?n l?i ho?c d? qu? h?n */}
                        {task.deadline && task.status !== 'complete' && (() => {
                            const deadlineDate = new Date(task.deadline);
                            const now = new Date();
                            const diffMs = deadlineDate.getTime() - now.getTime();
                            if (diffMs > 0) {
                                let remaining = Math.floor(diffMs / 1000);
                                const days = Math.floor(remaining / 86400);
                                remaining %= 86400;
                                const hours = Math.floor(remaining / 3600);
                                remaining %= 3600;
                                const mins = Math.floor(remaining / 60);
                                const secs = remaining % 60;
                                let timeStr = '';
                                if (days > 0) {
                                    timeStr = `${days} ngày${hours > 0 ? ' ' + hours + ' giờ' : ''}`;
                                } else if (hours > 0) {
                                    timeStr = `${hours} giờ${mins > 0 ? ' ' + mins + ' phút' : ''}`;
                                } else {
                                    timeStr = `${mins > 0 ? mins + ' phút ' : ''}${secs} giây`;
                                }
                                return (
                                    <span className="text-xs text-info font-medium mt-1">
                                        Deadline: Còn {timeStr}
                                    </span>
                                );
                            } else {
                                return (
                                    <span className="text-xs text-destructive font-medium mt-1">Deadline: Đã quá hạn</span>
                                );
                            }
                        })()}
                        {/* N?u d? ho?n th?nh th? hi?n th? th?m d?ng n?y */}
                        {task.status === 'complete' && (
                            <span className="text-xs text-success font-medium mt-1">Đã hoàn thành</span>
                        )}
                    </div>
                    {/* Hi?n th? tr?ng th?i dang l?m */}
                    {task.status !== "complete" && !isEditting && (
                    <div className="mt-1 flex items-center gap-2">
                        {task.isDoing ? (
                            <Button
                                size="sm"
                                variant="outline"
                                className="text-xs px-2 py-0.5 border-red-400 text-red-700 hover:bg-red-50"
                                onClick={handlePauseDoing}
                            >
                                Tạm dừng
                            </Button>
                        ) : (
                            task.lastAction === 'start' ? (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-xs px-2 py-0.5 border-info text-info hover:bg-info/10"
                                    onClick={handleStartOrResumeDoing}
                                >
                                    Bắt đầu làm
                                </Button>
                            ) : (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-xs px-2 py-0.5 border-blue-400 text-blue-700 hover:bg-blue-50"
                                    onClick={handleStartOrResumeDoing}
                                >
                                    Tiếp tục làm
                                </Button>
                            )
                        )}
                        <Button
                            size="sm"
                            variant="outline"
                            className="text-xs px-2 py-0.5 border-green-500 text-green-700 hover:bg-green-50/50 transition-all hover:scale-105 active:scale-95 cursor-pointer font-medium"
                            onClick={toggleTaskCompleteButton}
                        >
                            Hoàn thành
                        </Button>
                    </div>
                    )}
                </div>

                {/* v?ng n?t ch?nh v? xo? */}
                <div className="flex flex-col gap-2 items-end ml-2">
                    <div className="flex gap-2">
                        {/* n?t edit/luu */}
                        {isEditting ? (
                            <Button
                                variant="ghost"
                                size="icon"
                                className="flex-shrink-0 transition-colors size-8 text-success hover:text-success/80"
                                onClick={updateTaskHandler}
                            >
                                <CheckCircle2 className="size-4" />
                            </Button>
                        ) : (
                            <Button
                                variant="ghost"
                                size="icon"
                                className="flex-shrink-0 transition-colors size-8 text-muted-foreground hover:text-info"
                                onClick={() => {
                                    setIsEditting(true);
                                    setUpdateTaskTitle(task.title || "");
                                    setUpdateDescription(task.description || "");
                                    setUpdateTags(task.tags ? [...task.tags] : []);
                                    setUpdatePriority(task.priority || "medium");
                                    setUpdateProgress(typeof task.progress === 'number' ? task.progress : 0);
                                    setCustomMins("");
                                }}
                            >
                                <SquarePen className="size-4" />
                            </Button>
                        )}
                        {/* n?t xo? */}
                        {!isEditting && (
                            <Button
                                variant="ghost"
                                size="icon"
                                className="flex-shrink-0 transition-colors size-8 text-muted-foreground hover:text-destructive"
                                onClick={() => deleteTask(task._id)}
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        )}
                    </div>
                </div>
            </div>
            )}
        </Card>
    );
};

export default TaskCard;
