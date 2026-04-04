import { Badge } from "./ui/badge";
import { FilterType } from "@/lib/data";
import { Filter, Star, Folder } from "lucide-react";
import { Button } from "./ui/button";

const StatsAndFilters = ({
  completedTasksCount = 0,
  activeTasksCount = 0,
  filter = "all",
  setFilter,
  sortBy,
  setSortBy,
  filterPriority,
  setFilterPriority,
  selectedProject,
  setSelectedProject,
  projects = [],
}) => {
  return (
    <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      {/* phần thống kê */}
      <div className="flex gap-3">
        <Badge
          variant="secondary"
          className="bg-white/50 text-accent-foreground border-info/20"
        >
          {activeTasksCount} {FilterType.active}
        </Badge>
        <Badge
          variant="secondary"
          className="bg-white/50 text-success border-success/20"
        >
          {completedTasksCount} {FilterType.completed}
        </Badge>
      </div>

      {/* phần filter */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center w-full sm:w-auto">
        {/* Filter buttons */}
        <div className="flex gap-2">
          {Object.keys(FilterType).map((type) => (
            <Button
              key={type}
              variant={filter === type ? "gradient" : "ghost"}
              size="sm"
              className="capitalize"
              onClick={() => setFilter(type)}
            >
              <Filter className="size-4" />
              {FilterType[type]}
            </Button>
          ))}
        </div>

        {/* Sort options - only show when filter is 'active' */}
        {filter === "active" && (
          <div className="flex gap-2 items-center">
            <Button
              variant={filterPriority ? "gradient" : "ghost"}
              size="sm"
              onClick={() => setFilterPriority(!filterPriority)}
            >
              <Star className="size-3 mr-1" />
              Ưu tiên
            </Button>

            {/* Project filter dropdown */}
            <div className="relative">
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="h-9 px-3 text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 border-0 rounded-md gap-1.5 px-3 pr-8 appearance-none cursor-pointer"
              >
                <option value="" className="bg-white text-gray-900">Tất cả nhóm</option>
                {projects.map((project) => (
                  <option key={project._id} value={project._id} className="bg-white text-gray-900">
                    {project.name}
                  </option>
                ))}
              </select>
              <Folder className="absolute right-2 top-1/2 -translate-y-1/2 size-4 pointer-events-none" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsAndFilters;