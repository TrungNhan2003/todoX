import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { cn, getStatusColor, getPriorityColor } from "@/lib/utils";
import { Calendar, CheckCircle2, Circle, SquarePen, Trash2, Users, Star, Clock, Folder, Paperclip, Upload, X } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { useTaskStatuses } from "@/hooks/useData";
import EditTaskDialog from "./EditTaskDialog";

const TaskCard = ({ task, index, handleTaskChanged }) => {
  const [isPriority, setIsPriority] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const { statuses, loading: statusesLoading } = useTaskStatuses();
  const fileInputRef = React.useRef(null);

  // Check if task is high priority
  const isHighPriority = task.priority?.name === 'HIGH' || task.priority?.name === 'URGENT';

  // Sync priority state when task changes
  React.useEffect(() => {
    setIsPriority(isHighPriority);
  }, [task.priority, isHighPriority]);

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
      await api.patch(`/tasks/${task._id}/status`, {
        statusId: newStatusId
      });

      toast.success("Đã cập nhật trạng thái.");
      handleTaskChanged(); // ✅ Call directly, no setTimeout

    } catch (error) {
      const message = error.response?.data?.message || "Lỗi xảy ra khi cập nhật trạng thái.";
      toast.error(message);
    } finally {
      setIsUpdating(false); // ✅ Reset updating flag
    }
  };

  // Upload attachment
  const uploadAttachment = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File quá lớn. Tối đa 5MB");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      await api.post(`/tasks/${task._id}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success("Đã upload file đính kèm!");
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi upload attachment:", error);
      toast.error("Lỗi khi upload file.");
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // Delete attachment
  const deleteAttachment = async (attachmentId) => {
    if (!confirm("Xóa file đính kèm này?")) return;

    try {
      await api.delete(`/tasks/${task._id}/attachments/${attachmentId}`);
      toast.success("Đã xóa file đính kèm!");
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi xóa attachment:", error);
      toast.error("Lỗi khi xóa file.");
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter") {
      saveEdit();
    }
  };

  const isDone = task.status?.name === 'DONE';

  const getAttachmentIcon = (name) => {
    const ext = name.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) return '🖼️';
    if (['pdf', 'doc', 'docx', 'txt'].includes(ext)) return '📄';
    if (['xls', 'xlsx', 'csv'].includes(ext)) return '📊';
    if (['zip', 'rar', '7z'].includes(ext)) return '📦';
    return '📎';
  };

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
            {isHighPriority && (
              <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800 border border-yellow-300">
                <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                Ưu tiên
              </span>
            )}
          </div>
        </div>

        {/* Footer: Meta info + Actions */}
        <div className="flex items-center justify-between pl-11">
          {/* Meta info */}
          <div className="flex items-center gap-4 flex-wrap">
            {/* Project/Category */}
            {task.project && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Folder className="w-3 h-3" />
                <span className="font-medium">{task.project.name}</span>
              </div>
            )}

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
            {/* Attachments count */}
            {task.attachments && task.attachments.length > 0 && (
              <button
                onClick={() => setShowAttachments(!showAttachments)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                <Paperclip className="w-3 h-3" />
                <span>{task.attachments.length}</span>
              </button>
            )}
          </div>

          {/* Action buttons */}
          <div className="hidden gap-2 group-hover:inline-flex animate-slide-up">
            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0 transition-colors size-8 text-muted-foreground hover:text-blue-600"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              title="Upload file đính kèm"
            >
              {isUploading ? (
                <Upload className="w-4 h-4 animate-spin" />
              ) : (
                <Paperclip className="w-4 h-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0 transition-colors size-8 text-muted-foreground hover:text-blue-600"
              onClick={() => setEditDialogOpen(true)}
              title="Chỉnh sửa task"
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

        {/* Attachments list */}
        {showAttachments && task.attachments && task.attachments.length > 0 && (
          <div className="mt-3 pt-3 border-t">
            <div className="flex flex-wrap gap-2">
              {task.attachments.map((att, idx) => (
                <div
                  key={att._id || idx}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg text-xs group/att"
                >
                  <span>{getAttachmentIcon(att.name)}</span>
                  <a
                    href={`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${att.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium hover:underline truncate max-w-[150px]"
                  >
                    {att.name}
                  </a>
                  <button
                    onClick={() => deleteAttachment(att._id)}
                    className="opacity-0 group-hover/att:opacity-100 transition-opacity text-red-500 hover:text-red-700"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={uploadAttachment}
          accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip,.rar"
        />
      </div>

      {/* Edit Task Dialog */}
      <EditTaskDialog
        task={task}
        open={editDialogOpen}
        setOpen={setEditDialogOpen}
        handleTaskChanged={handleTaskChanged}
      />
    </Card>
  );
};

export default TaskCard;
