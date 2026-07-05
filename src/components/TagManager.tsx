import React, { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { X } from "lucide-react";
import { Card } from "./ui/card";
import type { Task } from "../lib/types";

interface TagManagerProps {
    tags: string[];
    onAdd: (tag: string) => void;
    onRemove: (tag: string) => void;
}

const TagManager: React.FC<TagManagerProps> = ({ tags, onAdd, onRemove }) => {
    const [input, setInput] = useState("");

    // Đếm số task đang dùng tag này
    const getTaskCountWithTag = (tag: string) => {
        try {
            const tasks: Task[] = JSON.parse(localStorage.getItem("tasks") || "[]");
            return tasks.filter(t => t.tags && t.tags.includes(tag)).length;
        } catch {
            return 0;
        }
    };

    const handleRemoveTag = (tag: string) => {
        const count = getTaskCountWithTag(tag);
        if (count > 0) {
            if (!window.confirm(`Tag này đang được gắn vào ${count} nhiệm vụ. Nếu xóa, tag sẽ bị gỡ khỏi tất cả các nhiệm vụ. Bạn có chắc chắn muốn xóa?`)) {
                return;
            }
            // G? tag kh?i t?t c? task
            try {
                let tasks: Task[] = JSON.parse(localStorage.getItem("tasks") || "[]");
                tasks = tasks.map(t => {
                    if (t.tags && t.tags.includes(tag)) {
                        const newTags = t.tags.filter(tg => tg !== tag);
                        return { ...t, tags: newTags.length > 0 ? newTags : undefined };
                    }
                    return t;
                });
                localStorage.setItem("tasks", JSON.stringify(tasks));
            } catch (error) {
                console.error("Cannot remove tag from tasks:", error);
            }
        }
        onRemove(tag);
    };

    const handleAdd = () => {
        const tag = input.trim();
        if (tag && !tags.includes(tag)) {
            onAdd(tag);
            setInput("");
        }
    };

    return (
        <Card className="p-4 border-0 bg-gradient-card shadow-custom-lg">
            <div className="flex flex-col gap-2">
                <div className="flex gap-2 items-center">
                    <Input
                        type="text"
                        className="h-12 text-base bg-slate-50 border-border/50 focus:border-primary/50 focus:ring-primary/20"
                        placeholder="Add new tag"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter") handleAdd(); }}
                    />
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                    {tags.map(tag => (
                        <span key={tag} className="inline-flex items-center px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                            {tag}
                            <button type="button" className="ml-1" onClick={() => handleRemoveTag(tag)}>
                                <X className="size-3" />
                            </button>
                        </span>
                    ))}
                </div>
                <Button
                    type="button" onClick={handleAdd}
                    variant="default"
                    size="lg"
                    className="w-full sm:w-auto px-6 sm:self-end"
                    disabled={!input.trim() || tags.includes(input.trim())}
                >
                    Add Tag
                </Button>
            </div>
        </Card>
    );
};

export default TagManager;
