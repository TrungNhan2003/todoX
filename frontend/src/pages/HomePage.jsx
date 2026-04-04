import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import AddTask from "@/components/AddTask";
import DateTimeFilter from "@/components/DateTimeFilter";
import Footer from "@/components/Footer";
import { Header } from "@/components/Header";
import StatsAndFilters from "@/components/StatsAndFilters";
import TaskList from "@/components/TaskList";
import TaskListPagination from "@/components/TaskListPagination";
import { useProjects } from "@/hooks/useData";
import api from "@/lib/axios";

const HomePage = () => {
  const { user, logout } = useAuth();
  const { projects, refreshProjects } = useProjects();
  const [taskBuffer, setTaskBuffer] = useState([]);
  const [activeTaskCount, setActiveTaskCount] = useState(0);
  const [completeTaskCount, setCompleteTaskCount] = useState(0);
  const [filter, setFilter] = useState("active");
  const [sortBy, setSortBy] = useState(""); // Default no sort
  const [filterPriority, setFilterPriority] = useState(false); // Filter by priority toggle
  const [selectedProject, setSelectedProject] = useState(""); // Filter by project
  const [dateQuery, setDateQuery] = useState("all"); // Default: show all tasks
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const visibleTaskLimit = 5;

  useEffect(() => {
    fetchTasks();
  }, [dateQuery, selectedProject]);

  useEffect(() => {
    setPage(1);
  }, [filter, dateQuery, sortBy, filterPriority, selectedProject]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ filter: dateQuery });
      if (selectedProject) {
        params.append('project', selectedProject);
      }
      const res = await api.get(`/tasks?${params.toString()}`);
      const tasks = res.data.data || [];

      setTaskBuffer(tasks);

      // Calculate stats from tasks
      const activeCount = tasks.filter(t => t.status?.name !== 'DONE').length;
      const completedCount = tasks.filter(t => t.status?.name === 'DONE').length;

      setActiveTaskCount(activeCount);
      setCompleteTaskCount(completedCount);
    } catch (error) {
      toast.error("Lỗi xảy ra khi truy xuất tasks.");
    } finally {
      setLoading(false);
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

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const filteredTasks = taskBuffer.filter((task) => {
    // First filter by status
    let matchFilter = true;
    switch (filter) {
      case "active":
        matchFilter = task.status?.name !== 'DONE';
        break;
      case "completed":
        matchFilter = task.status?.name === 'DONE';
        break;
      default:
        matchFilter = true;
    }

    // Then filter by priority if filterPriority is true
    if (matchFilter && filter === 'active' && filterPriority) {
      const priorityName = task.priority?.name || '';
      const priorityLevel = task.priority?.level || 0;
      matchFilter = priorityName === 'HIGH' || priorityName === 'URGENT' || priorityLevel >= 3;
    }

    return matchFilter;
  }).sort((a, b) => {
    // Only apply sorting when filter is 'active' and sortBy is not 'priority'
    if (filter === 'active') {
      switch (sortBy) {
        case 'category':
          // Sort by project/category name
          return (a.project?.name || '').localeCompare(b.project?.name || '');
        case 'alphabetical':
          // Sort alphabetically by task title
          return (a.title || '').localeCompare(b.title || '');
        default:
          return 0;
      }
    }
    return 0;
  });

  const visibleTasks = filteredTasks.slice(
    (page - 1) * visibleTaskLimit,
    page * visibleTaskLimit
  );

  const totalPages = Math.ceil(filteredTasks.length / visibleTaskLimit) || 1;

  return (
    <div className="min-h-screen w-full bg-[#fefcff] relative">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 30% 70%, rgba(173, 216, 230, 0.35), transparent 60%),
            radial-gradient(circle at 70% 30%, rgba(255, 182, 193, 0.4), transparent 60%)`,
        }}
      />
      <div className="container relative z-10 pt-8 mx-auto">
        <div className="w-full max-w-2xl p-6 mx-auto space-y-6">
          <Header user={user} onLogout={logout} />

          <AddTask 
            handleNewTaskAdded={handleTaskChanged} 
            onProjectCreated={refreshProjects}
            onTaskCreated={() => setSelectedProject("")}
          />

          <StatsAndFilters
            filter={filter}
            setFilter={setFilter}
            sortBy={sortBy}
            setSortBy={setSortBy}
            filterPriority={filterPriority}
            setFilterPriority={setFilterPriority}
            selectedProject={selectedProject}
            setSelectedProject={setSelectedProject}
            projects={projects}
            activeTasksCount={activeTaskCount}
            completedTasksCount={completeTaskCount}
          />

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-lg text-muted-foreground">Loading...</div>
            </div>
          ) : (
            <>
              <TaskList
                filteredTasks={visibleTasks}
                filter={filter}
                handleTaskChanged={handleTaskChanged}
              />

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
            </>
          )}

          <Footer
            completedTasksCount={completeTaskCount}
            activeTasksCount={activeTaskCount}
          />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
