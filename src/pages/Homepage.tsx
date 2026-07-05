import AddTask from "../components/AddTask";
import DateTimeFilter from "../components/DateTimeFilter";
import Footer from "../components/Footer";
import { Header } from "../components/Header";
import StatsAndFilters from "../components/StatsAndFilters";
import TaskList from "../components/TaskList";
import TaskListPagination from "../components/TaskListPagination";
import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { visibleTaskLimit, FilterType } from "../lib/data";
import { getTasks } from "../lib/localTaskApi";
import type { Task } from "../lib/types";
import TagManager from "../components/TagManager";
import TaskStatsChart from "../components/TaskStatsChart";
import TaskCalendar from "../components/TaskCalendar";
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

const defaultTagsKey = "todo_tags";

const driverSteps = [
  {
    element: '#add-task-section',
    popover: {
      title: 'Tạo nhiệm vụ mới',
      description: 'Nhập nội dung và deadline, sau đó bấm Thêm để tạo nhiệm vụ.',
      position: 'bottom-start',
    },
  },
  {
    element: '#tag-manager-section',
    popover: {
      title: 'Quản lý Tag',
      description: 'Thêm/xóa tag và gắn tag cho nhiệm vụ để dễ lọc.',
      position: 'bottom-start',
    },
  },
  {
    element: '#stats-filters-section',
    popover: {
      title: 'Bộ lọc & Thống kê',
      description: 'Lọc nhiệm vụ theo trạng thái, tag, độ ưu tiên, tìm kiếm, v.v.',
      position: 'bottom-start',
    },
  },
  {
    element: '#task-list-section',
    popover: {
      title: 'Danh sách nhiệm vụ',
      description: 'Xem, chỉnh sửa, hoàn thành, tạm dừng hoặc xóa nhiệm vụ tại đây.',
      position: 'top-start',
    },
  },
  {
    element: '#view-switch-section',
    popover: {
      title: 'Chuyển đổi chế độ xem',
      description: 'Chuyển giữa danh sách, thống kê, và lịch nhiệm vụ.',
      position: 'top-start',
    },
  },
];

const HomePage: React.FC = () => {
  const [taskBuffer, setTaskBuffer] = useState<Task[]>([]);
  const [activeTaskCount, setActiveTaskCount] = useState<number>(0);
  const [completeTaskCount, setCompleteTaskCount] = useState<number>(0);
  const [filter, setFilter] = useState<keyof typeof FilterType>("all");
  const [dateQuery, setDateQuery] = useState<string>("today");
  const [page, setPage] = useState<number>(1);
  const [allTags, setAllTags] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(defaultTagsKey) || "[]");
    } catch {
      return [];
    }
  });
  const [priorityFilter, setPriorityFilter] = useState<"all" | "low" | "medium" | "high">("all");
  const [search, setSearch] = useState<string>("");
  const [selectedTagsFilter, setSelectedTagsFilter] = useState<string[]>([]);
  const [view, setView] = useState<'list' | 'stats' | 'calendar'>('list');
  const driverRef = useRef<ReturnType<typeof driver> | null>(null);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);

  useEffect(() => {
    const visited = localStorage.getItem("onboarding_visited");
    if (!visited) {
      const timer = setTimeout(() => {
        setShowOnboardingModal(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);


  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line
  }, [dateQuery]);



  useEffect(() => {
    setPage(1);
     
  }, [filter, dateQuery]);

  // logic
  const fetchTasks = () => {
    try {
      let tasks: Task[] = getTasks();
      // L?c theo dateQuery
      if (dateQuery === "today") {
        const today = new Date();
        tasks = tasks.filter((task) => {
          const created = new Date(task.createdAt);
          return (
            created.getDate() === today.getDate() &&
            created.getMonth() === today.getMonth() &&
            created.getFullYear() === today.getFullYear()
          );
        });
      } else if (dateQuery === "yesterday") {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        tasks = tasks.filter((task) => {
          const created = new Date(task.createdAt);
          return (
            created.getDate() === yesterday.getDate() &&
            created.getMonth() === yesterday.getMonth() &&
            created.getFullYear() === yesterday.getFullYear()
          );
        });
      }
      setTaskBuffer(tasks);
      setActiveTaskCount(tasks.filter((t) => t.status === "active").length);
      setCompleteTaskCount(tasks.filter((t) => t.status === "complete").length);
    } catch (error) {
      console.error("Lỗi xảy ra khi truy xuất tasks:", error);
      toast.error("Lỗi xảy ra khi truy xuất tasks.");
    }
  };

  const handleTaskChanged = () => {
    fetchTasks();
  };

  const handleNext = () => {
    if (page < totalPages) {
      setPage((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (page > 1) {
      setPage((prev) => prev - 1);
    }
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  // TagManager handlers
  const handleAddTag = (tag: string) => {
    const newTags = [...allTags, tag];
    setAllTags(newTags);
    localStorage.setItem(defaultTagsKey, JSON.stringify(newTags));
  };
  const handleRemoveTag = (tag: string) => {
    const newTags = allTags.filter((t) => t !== tag);
    setAllTags(newTags);
    localStorage.setItem(defaultTagsKey, JSON.stringify(newTags));
  };

  // Tính số lượng cho từng loại
  const doingTasks: Task[] = taskBuffer.filter(t => t.status === "active" && t.isDoing === true);
  // s?a pausedTasks
  const pausedTasks: Task[] = taskBuffer.filter(
    t => t.status === "active" && t.isDoing === false && (Number(t.progress || 0) > 0 || t.lastAction === "pause")
  );

  const completedTasks: Task[] = taskBuffer.filter(t => t.status === "complete");
  const overdueTasks: Task[] = taskBuffer.filter(
    t => (
      (t.status === "active" && t.deadline && new Date(t.deadline).getTime() < Date.now()) ||
      (t.status === "complete" && t.deadline && t.completedAt && new Date(t.completedAt).getTime() > new Date(t.deadline).getTime())
    )
  );

  // Filter đúng theo từng loại
  const filteredTasks: Task[] = taskBuffer.filter((task: Task) => {
    let match: boolean = true;
    switch (filter) {
      case "active":
        match = task.status === "active" && task.isDoing === true;
        break;
      case "paused":
        match = task.status === "active" && task.isDoing === false && ((typeof task.progress === "number" && task.progress > 0) || task.lastAction === "pause");
        break;
      case "completed":
        match = task.status === "complete";
        break;
      default:
        match = true;
    }
    if (priorityFilter !== "all") {
      match = match && task.priority === priorityFilter;
    }
    if (search.trim()) {
      match = match && task.title.toLowerCase().includes(search.trim().toLowerCase());
    }
    if (selectedTagsFilter.length > 0) {
      // Chỉ cần task có ít nhất 1 tag trùng là được
      match = match && !!task.tags && selectedTagsFilter.some(tag => task.tags && task.tags.includes(tag));
    }
    return match;
  });

  const visibleTasks: Task[] = filteredTasks.slice(
    (page - 1) * visibleTaskLimit,
    page * visibleTaskLimit
  );

  const totalPages: number = Math.ceil(filteredTasks.length / visibleTaskLimit) || 1;

  // Nếu không còn task ở trang hiện tại, tự động lùi về trang trước
  useEffect(() => {
    if (page > 1 && visibleTasks.length === 0) {
      setPage(page - 1);
    }
    // eslint-disable-next-line
  }, [filteredTasks.length]);



  // T? d?ng c?p nh?t count khi taskBuffer thay d?i
  useEffect(() => {
    setActiveTaskCount(taskBuffer.filter((t) => t.status === "active").length);
    setCompleteTaskCount(taskBuffer.filter((t) => t.status === "complete").length);
  }, [taskBuffer]);

  const startTour = () => {
    if (!driverRef.current) {
      driverRef.current = driver({
        showProgress: true,
        nextBtnText: 'Tiếp',
        prevBtnText: 'Trước',
        doneBtnText: 'Xong',
        steps: driverSteps
      });
    } else {
      driverRef.current.setSteps(driverSteps);
    }
    driverRef.current.drive();
  };

  return (
    <div className="min-h-screen w-full bg-white relative overflow-hidden">
      {/* Green Center Glow */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `
            radial-gradient(circle at center, #10b981, transparent)
          `,
          backgroundSize: `100% 100%`
        }}
      />
      {/* Your Content/Components */}
      <div className="container relative z-10 mx-auto">
        <div className="w-full max-w-4xl p-6 mx-auto space-y-4">
          {/* Đầu Trang */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-3 bg-primary/5 rounded-xl border border-primary/10 text-center sm:text-left">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              👋 Bạn là người mới? Hãy xem qua hướng dẫn nhanh để làm quen nhé!
            </span>
            <button onClick={startTour} className="w-full sm:w-auto px-4 py-2 rounded bg-primary text-white font-semibold shadow hover:bg-primary-dark transition-all hover:scale-105 active:scale-95 cursor-pointer text-sm shrink-0" type="button">Hướng dẫn</button>
          </div>
          <div className="flex justify-center items-center">
            <Header />
          </div>

          {/* Quản lý Tag */}
          <div id="tag-manager-section">
            <TagManager tags={allTags} onAdd={handleAddTag} onRemove={handleRemoveTag} />
          </div>

          {/* T?o Nhi?m V? */}
          <div id="add-task-section">
            <AddTask handleNewTaskAdded={handleTaskChanged} allTags={allTags} setTaskBuffer={setTaskBuffer} />
          </div>

          {/* Thống Kê và Bộ lọc */}
          <div id="stats-filters-section">
            <StatsAndFilters
              filter={filter}
              setFilter={setFilter}
              activeTasksCount={doingTasks.length}
              pausedTasksCount={pausedTasks.length}
              completedTasksCount={completedTasks.length}
              overdueTasksCount={overdueTasks.length}
              priorityFilter={priorityFilter}
              setPriorityFilter={setPriorityFilter}
              search={search}
              setSearch={setSearch}
              allTags={allTags}
              selectedTagsFilter={selectedTagsFilter}
              setSelectedTagsFilter={setSelectedTagsFilter}
              totalTasksCount={taskBuffer.length}
            />
          </div>

          {/* Chuy?n d?i view */}
          <div id="view-switch-section" className="flex gap-2 justify-center mb-2">
            <button className={`px-3 py-1 rounded ${view === 'list' ? 'bg-primary text-white' : 'bg-gray-100'}`} onClick={() => setView('list')}>Danh sách</button>
            <button className={`px-3 py-1 rounded ${view === 'stats' ? 'bg-primary text-white' : 'bg-gray-100'}`} onClick={() => setView('stats')}>Thống kê</button>
            <button className={`px-3 py-1 rounded ${view === 'calendar' ? 'bg-primary text-white' : 'bg-gray-100'}`} onClick={() => setView('calendar')}>Lịch</button>
          </div>

          {/* Danh Sách Nhiệm Vụ */}
          <div id="task-list-section">
            {view === 'list' && (
              <TaskList
                filteredTasks={
                  [...visibleTasks].sort((a, b) => {
                    // Ưu tiên task từng bị hoàn thành trễ
                    const aLate = a.completedAt && a.deadline && new Date(a.completedAt).getTime() > new Date(a.deadline).getTime();
                    const bLate = b.completedAt && b.deadline && new Date(b.completedAt).getTime() > new Date(b.deadline).getTime();
                    if (aLate && !bLate) return -1;
                    if (!aLate && bLate) return 1;
                    // S?p x?p deadline g?n nh?t
                    const aDeadline = a.deadline ? new Date(a.deadline).getTime() : Infinity;
                    const bDeadline = b.deadline ? new Date(b.deadline).getTime() : Infinity;
                    return aDeadline - bDeadline;
                  })
                }
                filter={filter}
                handleTaskChanged={handleTaskChanged}
                allTags={allTags}
              />
            )}
            {view === 'stats' && (
              <TaskStatsChart tasks={taskBuffer} />
            )}
            {view === 'calendar' && (
              <TaskCalendar
                tasks={taskBuffer}
                filter={filter}
                priorityFilter={priorityFilter}
                search={search}
                selectedTagsFilter={selectedTagsFilter}
              />
            )}
          </div>

          {/* Phân Trang và Lọc Theo Date */}
          {view === 'list' && (
            <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
              <TaskListPagination
                handleNext={handleNext}
                handlePrev={handlePrev}
                handlePageChange={handlePageChange}
                page={page}
                totalPages={totalPages}
              />
              <DateTimeFilter
                dateQuery={dateQuery}
                setDateQuery={setDateQuery}
              />
            </div>
          )}

          {/* Chân Trang */}
          <Footer
            activeTasksCount={activeTaskCount}
            completedTasksCount={completeTaskCount}
          />
        </div>
      </div>
      {showOnboardingModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl p-6 shadow-custom-lg border border-slate-100 dark:border-slate-800 transform transition-all duration-300 animate-scale-in">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                <span className="text-3xl animate-bounce">👋</span>
              </div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                Chào mừng bạn đến với To-Do App!
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Chào bạn! Đây là lần đầu tiên bạn ghé thăm ứng dụng. Bạn có muốn bắt đầu một chuyến tham quan nhanh (tour hướng dẫn) để làm quen với giao diện và các tính năng không?
              </p>
              
              <div className="flex items-center gap-3 w-full pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowOnboardingModal(false);
                    localStorage.setItem("onboarding_visited", "true");
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
                >
                  Để sau
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowOnboardingModal(false);
                    localStorage.setItem("onboarding_visited", "true");
                    startTour();
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-primary hover:opacity-90 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  Bắt đầu ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
