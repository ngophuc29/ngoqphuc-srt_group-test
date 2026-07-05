import { Badge } from "./ui/badge";
import { FilterType } from "../lib/data";
import { Filter } from "lucide-react";
import { Button } from "./ui/button";
import Select from "react-select";

interface StatsAndFiltersProps {
    completedTasksCount?: number;
    activeTasksCount?: number;
    overdueTasksCount?: number;
    pausedTasksCount?: number;
    filter?: keyof typeof FilterType;
    setFilter: (filter: keyof typeof FilterType) => void;
    priorityFilter: "all" | "low" | "medium" | "high";
    setPriorityFilter: (p: "all" | "low" | "medium" | "high") => void;
    search: string;
    setSearch: (s: string) => void;
    allTags: string[];
    selectedTagsFilter: string[];
    setSelectedTagsFilter: (tags: string[]) => void;
}

const StatsAndFilters = ({
    completedTasksCount = 0,
    activeTasksCount = 0,
    overdueTasksCount,
    pausedTasksCount = 0,
    totalTasksCount,
    filter = "all",
    setFilter,
    priorityFilter,
    setPriorityFilter,
    search,
    setSearch,
    allTags,
    selectedTagsFilter,
    setSelectedTagsFilter,
}: StatsAndFiltersProps & { totalTasksCount?: number }) => {
    return (
        <div className="flex flex-col gap-2 w-full">
            <div className="flex items-center gap-2 w-full">
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên..."
                    className="border border-border/50 rounded px-2.5 py-1.5 text-sm bg-white flex-1 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <select
                    className="border rounded px-2 py-1 text-sm bg-white min-w-[120px]"
                    value={priorityFilter}
                    onChange={e => setPriorityFilter(e.target.value as "all" | "low" | "medium" | "high")}
                >
                    <option value="all">Độ ưu tiên</option>
                    <option value="high">Cao</option>
                    <option value="medium">Trung bình</option>
                    <option value="low">Thấp</option>
                </select>
                <div className="min-w-[140px] max-w-[200px]">
                    <Select
                        isMulti
                        options={allTags.map(tag => ({ value: tag, label: tag }))}
                        value={selectedTagsFilter.map(tag => ({ value: tag, label: tag }))}
                        onChange={selected => setSelectedTagsFilter(selected.map(opt => opt.value))}
                        placeholder="Chọn tag..."
                        classNamePrefix="react-select"
                        styles={{
                            control: (base) => ({ ...base, minHeight: '36px', height: '36px', fontSize: '14px', minWidth: 140, maxWidth: 200 }),
                            valueContainer: (base) => ({
                                ...base,
                                padding: '0 4px',
                                display: 'flex',
                                flexWrap: 'nowrap',
                                overflowX: 'auto',
                                maxWidth: 200,
                                whiteSpace: 'nowrap',
                                alignItems: 'center',
                                gap: '2px',
                                scrollbarWidth: 'none',
                                msOverflowStyle: 'none',
                                '&::-webkit-scrollbar': {
                                    display: 'none',
                                },
                            }),
                            multiValue: (base) => ({ ...base, backgroundColor: '#e0f2fe', color: '#0369a1', minWidth: '40px', maxWidth: '70px', marginRight: 1, fontSize: '12px' }),
                            menu: (base) => ({ ...base, zIndex: 9999 }),
                        }}
                    />
                </div>
            </div>

            <div className="flex flex-row items-center justify-between gap-4 w-full">
                <div className="flex gap-3">
                    <Badge
                        variant="secondary"
                        className="bg-white/50 text-accent-foreground border-info/20"
                    >
                        {activeTasksCount} {FilterType.active}
                    </Badge>
                    <Badge
                        variant="secondary"
                        className="bg-white/50 text-blue-700 border-blue-200"
                    >
                        {pausedTasksCount} Tạm dừng
                    </Badge>
                    <Badge
                        variant="secondary"
                        className="bg-white/50 text-success border-success/20"
                    >
                        {completedTasksCount} {FilterType.completed}
                    </Badge>
                    {typeof overdueTasksCount === 'number' && overdueTasksCount > 0 && (
                        <Badge
                            variant="secondary"
                            className="hidden bg-white/50 text-destructive border-destructive/20"
                        >
                            {overdueTasksCount} Quá hạn
                        </Badge>
                    )}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                    {(Object.keys(FilterType) as Array<keyof typeof FilterType>).map((type) => {
                        let count = 0;
                        if (type === 'all') count = totalTasksCount || 0;
                        else if (type === 'active') count = activeTasksCount;
                        else if (type === 'paused') count = pausedTasksCount;
                        else if (type === 'completed') count = completedTasksCount;
                        return (
                            <Button
                                key={type}
                                variant={filter === type ? "default" : "ghost"}
                                size="sm"
                                className={
                                    "capitalize" + (filter === type ? " shadow-[0_0_0_2px_rgba(16,185,129,0.5)]" : "")
                                }
                                onClick={() => setFilter(type)}
                            >
                                <Filter className="size-4" />
                                {FilterType[type]}{type === 'all' ? (count > 0 ? ` (${count})` : '') : ` (${count})`}
                            </Button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default StatsAndFilters;
