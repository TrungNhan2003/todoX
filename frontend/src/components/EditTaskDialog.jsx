import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Tag, Folder, Star, Calendar, Clock, X, Save, Plus, Paperclip, Upload } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useProjects } from "@/hooks/useData";

const EditTaskDialog = ({ task, open, setOpen, handleTaskChanged }) => {
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  const [isPriority, setIsPriority] = useState(false);
  const [deadline, setDeadline] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = React.useRef(null);

  const { projects, refreshProjects } = useProjects();
  const [statuses, setStatuses] = useState([]);

  // Fetch statuses
  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const res = await api.get("/task-statuses");
        setStatuses(res.data.data || []);
      } catch (error) {
        console.error("Failed to fetch statuses:", error);
      }
    };
    fetchStatuses();
  }, []);

  // Pre-fill form when task changes
  useEffect(() => {
    if (task) {
      setTitle(task.title || "");
      setDescription(task.description || "");
      setSelectedProject(task.project?._id || task.project || "");
      setIsPriority(task.priority?.level >= 3 || task.priority?.name === 'HIGH' || task.priority?.name === 'URGENT' || false);
      setDeadline(task.dueDate || "");
      setSelectedStatus(task.status?._id || task.status || "");
    }
  }, [task]);

  const isFormValid = title.trim() !== '' && selectedProject !== '';

  const resetForm = () => {
    setShowCreateGroup(false);
    setNewGroupName("");
  };

  const createGroup = async () => {
    if (!newGroupName.trim()) {
      toast.error("Vui lòng nhập tên nhóm");
      return;
    }

    try {
      const response = await api.post("/projects", {
        name: newGroupName.trim(),
        description: `Nhóm ${newGroupName.trim()}`,
      });

      toast.success(`Đã tạo nhóm "${newGroupName.trim()}"`);
      setSelectedProject(response.data.data._id);
      setNewGroupName("");
      setShowCreateGroup(false);
      await refreshProjects();
    } catch (error) {
      console.error("Lỗi khi tạo nhóm:", error);
      const message = error.response?.data?.message || error.message;
      toast.error(`Không thể tạo nhóm: ${message}`);
    }
  };

  const saveTask = async () => {
    if (!title.trim()) {
      toast.error("Tiêu đề không được để trống");
      return;
    }

    if (!selectedProject) {
      toast.error("Vui lòng chọn nhóm");
      return;
    }

    setLoading(true);

    try {
      const taskData = {
        title: title.trim(),
        description: description.trim() || undefined,
        project: selectedProject,
        isPriority: isPriority,
      };

      // Only include status if changed
      if (selectedStatus) {
        taskData.status = selectedStatus;
      }

      // Only include dueDate if it's set
      if (deadline && deadline.trim() !== '') {
        const parsedDate = new Date(deadline);
        if (!isNaN(parsedDate.getTime())) {
          taskData.dueDate = parsedDate.toISOString();
        }
      }

      await api.put(`/tasks/${task._id}`, taskData);

      toast.success("Đã cập nhật task thành công!");
      setOpen(false);
      handleTaskChanged();
    } catch (error) {
      console.error("Lỗi khi cập nhật task:", error);
      const message = error.response?.data?.message || error.message;
      toast.error(`Lỗi xảy ra khi cập nhật task: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  // Upload attachment
  const uploadAttachment = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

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
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (showCreateGroup) {
        createGroup();
      } else {
        saveTask();
      }
    }
  };

  // Format datetime for input
  const formatDateTimeLocal = (date) => {
    if (!date) return "";
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const getAttachmentIcon = (name) => {
    const ext = name.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) return '🖼️';
    if (['pdf', 'doc', 'docx', 'txt'].includes(ext)) return '📄';
    if (['xls', 'xlsx', 'csv'].includes(ext)) return '📊';
    if (['zip', 'rar', '7z'].includes(ext)) return '📦';
    return '📎';
  };

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh]">
        <DialogHeader className="shrink-0">
          <DialogTitle className="text-2xl font-bold">Chỉnh Sửa Task</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-4 overflow-y-auto max-h-[calc(90vh-160px)] pr-1">
          {/* Title */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Tiêu đề *
            </label>
            <Input
              placeholder="Viết tiêu đề task..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyPress={handleKeyPress}
              className={`h-12 text-base ${title.trim() && 'border-green-500'}`}
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Ghi chú (tuỳ chọn)
            </label>
            <textarea
              placeholder="Mô tả chi tiết..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full min-h-[80px] p-3 text-base border rounded-md border-border/50 focus:border-primary/50 focus:ring-primary/20 resize-none"
            />
          </div>

          {/* Status */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Star className="w-4 h-4" />
              Trạng thái
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full h-12 px-4 text-base bg-background border rounded-md border-border/50 focus:border-primary/50 focus:ring-primary/20"
            >
              {statuses.map((status) => (
                <option key={status._id} value={status._id}>
                  {status.name} - {status.description}
                </option>
              ))}
            </select>
          </div>

          {/* Group/Category Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Folder className="w-4 h-4" />
              Nhóm / Category *
            </label>

            {showCreateGroup ? (
              <div className="flex gap-2">
                <Input
                  placeholder="Tên nhóm mới..."
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="h-12 text-base flex-1"
                  autoFocus
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCreateGroup(false);
                    setNewGroupName("");
                  }}
                  size="icon"
                  className="h-12 w-12"
                >
                  <X className="w-5 h-5" />
                </Button>
                <Button
                  variant="gradient"
                  onClick={createGroup}
                  size="icon"
                  className="h-12 w-12"
                  disabled={!newGroupName.trim()}
                >
                  <Plus className="w-5 h-5" />
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className={`flex-1 h-12 px-4 text-base bg-background border rounded-md border-border/50 focus:border-primary/50 focus:ring-primary/20 ${selectedProject && 'border-green-500'}`}
                >
                  <option value="">Chọn nhóm...</option>
                  {projects.map((project) => (
                    <option key={project._id} value={project._id}>
                      {project.name}
                    </option>
                  ))}
                </select>
                <Button
                  variant="outline"
                  onClick={() => setShowCreateGroup(true)}
                  size="icon"
                  className="h-12 w-12"
                  title="Tạo nhóm mới"
                >
                  <Plus className="w-5 h-5" />
                </Button>
              </div>
            )}
          </div>

          {/* Deadline */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Deadline (tuỳ chọn)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="datetime-local"
                  value={deadline ? formatDateTimeLocal(new Date(deadline)) : ""}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="h-12 pl-10 text-base"
                />
              </div>
              {deadline && (
                <Button
                  variant="outline"
                  onClick={() => setDeadline("")}
                  size="icon"
                  className="h-12 w-12"
                  title="Xoá deadline"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Priority Toggle */}
          <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200">
            <div className="flex items-center gap-3">
              <Star className={`w-5 h-5 ${isPriority ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}`} />
              <div>
                <label className="text-sm font-medium">Ưu tiên cao</label>
                <p className="text-xs text-muted-foreground">
                  Bật để highlight task
                </p>
              </div>
            </div>
            <Switch
              checked={isPriority}
              onCheckedChange={setIsPriority}
              className="data-[state=checked]:bg-yellow-500"
            />
          </div>

          {/* Attachments Section */}
          {(task.attachments && task.attachments.length > 0) && (
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Paperclip className="w-4 h-4" />
                File đính kèm ({task.attachments.length})
              </label>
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
                      title="Xóa file"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload new file */}
          <div className="space-y-2">
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full"
            >
              {isUploading ? (
                <Upload className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Paperclip className="w-4 h-4 mr-2" />
              )}
              {isUploading ? "Đang upload..." : "Thêm file đính kèm mới"}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={uploadAttachment}
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip,.rar"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
              disabled={loading}
            >
              Huỷ
            </Button>
            <Button
              variant="gradient"
              onClick={saveTask}
              className="flex-1"
              disabled={loading || !isFormValid}
            >
              <Save className="w-4 h-4 mr-2" />
              {loading ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditTaskDialog;
