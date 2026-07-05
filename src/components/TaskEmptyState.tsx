import React from "react";
import { Card } from "./ui/card";
import { CalendarCheck2 } from "lucide-react";

interface TaskEmptyStateProps {
    filter: string;
}

const TaskEmptyState: React.FC<TaskEmptyStateProps> = ({ filter }) => {
    return (
        <Card className="p-8 text-center border-0 bg-gradient-card shadow-custom-md">
            <div className="space-y-3">
                <CalendarCheck2 className="mx-auto size-12 text-muted-foreground" />
                <div>
                    <h3 className="font-medium text-foreground">
                        {filter === "active"
                            ? "Không có nhiệm vụ nào đang làm."
                            : filter === "completed"
                                ? "Chưa có nhiệm vụ nào hoàn thành."
                                : "Chưa có nhiệm vụ."}
                    </h3>

                    <p className="text-sm text-muted-foreground">
                        {filter === "all"
                            ? "Thêm nhiệm vụ đầu tiên để bắt đầu!"
                            : `Chuyển sang "tất cả" để thấy những nhiệm vụ ${filter === "active" ? "đã hoàn thành." : "đang làm."
                            }`}
                    </p>
                </div>
            </div>
        </Card>
    );
};

export default TaskEmptyState;
