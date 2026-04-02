import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { cn, getStatusColor, getPriorityColor } from "@/lib/utils";
import { Calendar, CheckCircle2, Circle, SquarePen, Trash2, Users, Star, Clock } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { useTaskStatuses } from "@/hooks/useData";

const TaskCard = ({ task, index, handleTaskChanged }) => {
  const [isEditting, setIsEditting] = useState(false);
  const [updateTaskTitle, setUpdateTaskTitle] = useState(task.title || "");
  const [isPriority, setIsPriority] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false); // ✅ Guard for race condition
  const { statuses, loading: statusesLoading } = useTaskStatuses();

  // Check if task is high priority
  const isHighPriority = task.priority?.name === 'HIGH' || task.priority?.name === 'URGENT';
  
  // Sync priority state when task changes
  React.useEffect(() => {
    setIsPriority(isHighPriority);
  }, [task.priority, isHighPriority]);
  
  // Debug log
  React.useEffect(() => {
    if (statuses && statuses.length > 0) {
      console.log('Statuses loaded:', statuses);
    }
  }, [statuses]);

  // Delete task
  const deleteTask = async (taskId) => {
    if (!confirm("Bạn có chắc chắn muốn xoá nhiệm vụ này?")) return;
    
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success("Nhiệm vụ đã xoá.");
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi xoá task.", error);
      toast.error("Lỗi xảy ra khi xoá nhiệm vụ.");
    }
  };

  // Update task status
  const updateTaskStatus = async (newStatusId) => {
    if (isUpdating) return; // ✅ Prevent race condition
    if (!newStatusId) {
      toast.error("Không tìm thấy status");
      return;
    }

    if (statusesLoading) {
      toast.error("Đang tải danh sách status...");
      return;
    }

    setIsUpdating(true); // ✅ Set updating flag

    try {
      console.log('Updating task status:', {
        taskId: task._id,
        newStatusId: newStatusId,
        statusType: typeof newStatusId
      });

      const response = await api.patch(`/tasks/${task._id}/status`, {
        statusId: newStatusId
      });

      console.log('Status update response:', response.data);
      toast.success("Đã cập nhật trạng thái.");
      handleTaskChanged(); // ✅ Call directly, no setTimeout

    } catch (error) {
      console.error("Lỗi xảy ra khi cập nhật status:", error);
      console.error('Error response:', error.response?.data);
      const message = error.response?.data?.message || "Lỗi xảy ra khi cập nhật trạng thái.";
      toast.error(message);
    } finally {
      setIsUpdating(false); // ✅ Reset updating flag
    }
  };

  // Save edit
  const saveEdit = async () => {
    if (!updateTaskTitle.trim()) {
      toast.error("Tiêu đề không được để trống.");
      return;
    }
    try {
      await api.put(`/tasks/${task._id}`, {
        title: updateTaskTitle,
        isPriority: isPriority,
      });
      toast.success("Nhiệm vụ đã được cập nhật.");
      setIsEditting(false);
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi sửa task.", error);
      toast.error("Lỗi xảy ra khi sửa nhiệm vụ.");
    }
  };

  // Toggle priority
  const togglePriority = async () => {
    try {
      const newPriority = !isPriority;
      await api.put(`/tasks/${task._id}`, {
        isPriority: newPriority,
      });
      setIsPriority(newPriority);
      toast.success(newPriority ? "Đã bật ưu tiên" : "Đã tắt ưu tiên");
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xảy ra khi cập nhật priority.", error);
      toast.error("Lỗi xảy ra khi cập nhật ưu tiên.");
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter") {
      saveEdit();
    }
  };

  const isDone = task.status?.name === 'DONE';

  return (
    <Card
      className={cn(
        "p-4 bg-gradient-card border-0 shadow-custom-md hover:shadow-custom-lg transition-all duration-200 animate-fade-in group",
        isDone && "opacity-75",
        isHighPriority && "ring-2 ring-yellow-400 ring-offset-2 bg-gradient-to-r from-yellow-50 to-orange-50"
      )}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="space-y-3">
        {/* Header: Title + Status + Priority */}
        <div className="flex items-start gap-3">
          {/* Toggle complete button */}
          <Button
            variant="ghost"
            size="icon"
            disabled={isUpdating} // ✅ Disable during update
            className={cn(
              "flex-shrink-0 size-8 rounded-full transition-all duration-200",
              isDone
                ? "text-green-600 hover:text-green-700"
                : "text-muted-foreground hover:text-primary",
              isUpdating && "opacity-50 cursor-not-allowed"
            )}
            onClick={() => {
              if (!statuses || statuses.length === 0) {
                toast.error("Đang tải danh sách status...");
                return;
              }
              const doneStatus = statuses.find(s => s.name === 'DONE');
              const todoStatus = statuses.find(s => s.name === 'TODO');
              updateTaskStatus(isDone ? todoStatus?._id : doneStatus?._id);
            }}
          >
            {isDone ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <Circle className="w-5 h-5" />
            )}
          </Button>

          {/* Title */}
          <div className="flex-1 min-w-0">
            {isEditting ? (
              <Input
                placeholder="Tiêu đề nhiệm vụ"
                className="flex-1 h-10 text-base border-border/50 focus:border-primary/50 focus:ring-primary/20"
                type="text"
                value={updateTaskTitle}
                onChange={(e) => setUpdateTaskTitle(e.target.value)}
                onKeyDown={handleKeyPress} // ✅ Replace onKeyPress with onKeyDown
                onBlur={() => {
                  setIsEditting(false);
                  setUpdateTaskTitle(task.title || "");
                }}
                autoFocus
              />
            ) : (
              <p
                className={cn(
                  "text-base font-medium transition-all duration-200",
                  isDone
                    ? "line-through text-muted-foreground"
                    : "text-foreground"
                )}
              >
                {task.title}
              </p>
            )}

            {/* Description */}
            {task.description && (
              <p className="mt-1 text-sm text-muted-foreground">
                {task.description}
              </p>
            )}
          </div>

          {/* Badges */}
          <div className="flex gap-2 items-center">
            {task.status && (
              <span className={cn(
                "px-2 py-1 text-xs font-medium rounded-full",
                getStatusColor(task.status.name)
              )}>
                {task.status.name}
              </span>
            )}
            {isPriority && (
              <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800 border border-yellow-300">
                <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                Ưu tiên
              </span>
            )}
            {/* Priority toggle button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                togglePriority();
              }}
              className={cn(
                "p-1.5 rounded-full transition-colors",
                isPriority 
                  ? "bg-yellow-100 text-yellow-600 hover:bg-yellow-200" 
                  : "bg-gray-100 text-gray-400 hover:bg-gray-200"
              )}
              title={isPriority ? "Tắt ưu tiên" : "Bật ưu tiên"}
            >
              <Star className={cn("w-4 h-4", isPriority && "fill-yellow-500")} />
            </button>
          </div>
        </div>

        {/* Footer: Meta info + Actions */}
        <div className="flex items-center justify-between pl-11">
          {/* Meta info */}
          <div className="flex items-center gap-4 flex-wrap">
            {/* Created date */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              <span>{new Date(task.createdAt).toLocaleDateString('vi-VN')}</span>
            </div>

            {/* Assignees count */}
            {task.assignees && task.assignees.length > 0 && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="w-3 h-3" />
                <span>{task.assignees.length}</span>
              </div>
            )}

            {/* Due date / Deadline */}
            {task.dueDate && (
              <div className={cn(
                "flex items-center gap-1 text-xs font-medium",
                new Date(task.dueDate) < new Date() && !isDone
                  ? "text-red-600 bg-red-50 px-2 py-0.5 rounded-full"
                  : "text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full"
              )}>
                <Clock className="w-3 h-3" />
                <span>
                  {new Date(task.dueDate).toLocaleDateString('vi-VN', {
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
                {new Date(task.dueDate) < new Date() && !isDone && (
                  <span className="text-xs">(Trễ hạn)</span>
                )}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="hidden gap-2 group-hover:inline-flex animate-slide-up">
            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0 transition-colors size-8 text-muted-foreground hover:text-blue-600"
              onClick={() => {
                setIsEditting(true);
                setUpdateTaskTitle(task.title || '');
              }}
            >
              <SquarePen className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0 transition-colors size-8 text-muted-foreground hover:text-red-600"
              onClick={() => deleteTask(task._id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default TaskCard;
