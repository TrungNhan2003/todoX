import React, { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Plus, Tag, Folder, Star, Calendar, Clock, X } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useProjects } from "@/hooks/useData";

const AddTask = ({ handleNewTaskAdded, onProjectCreated, onTaskCreated }) => {
  const [open, setOpen] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  const [isPriority, setIsPriority] = useState(false);
  const [deadline, setDeadline] = useState("");
  const [loading, setLoading] = useState(false);

  const { projects, loading: projectsLoading, refreshProjects } = useProjects();

  // Check if form is valid for submission
  const isFormValid = title.trim() !== '' && selectedProject !== '';

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setSelectedProject("");
    setNewGroupName("");
    setIsPriority(false);
    setDeadline("");
    setShowCreateGroup(false);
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

      // Refresh projects list using AJAX
      await refreshProjects();
      if (onProjectCreated) {
        onProjectCreated();
      }
    } catch (error) {
      console.error("Lỗi khi tạo nhóm:", error);
      
      // Detailed error handling
      const status = error.response?.status;
      const message = error.response?.data?.message || error.message;
      
      if (status === 429) {
        toast.error("Quá nhiều yêu cầu! Vui lòng đợi 15 phút và thử lại.");
      } else if (status === 400) {
        toast.error(`Dữ liệu không hợp lệ: ${message}`);
      } else if (status === 401) {
        toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      } else if (status === 403) {
        toast.error("Bạn không có quyền thực hiện thao tác này.");
      } else {
        toast.error(`Không thể tạo nhóm: ${message}`);
      }
    }
  };

  const addTask = async () => {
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
      // Build task data - only include fields that have values
      const taskData = {
        title: title.trim(),
        description: description.trim() || undefined,
        project: selectedProject,
        isPriority: isPriority,
      };

      // Only include dueDate if it's actually set
      if (deadline && deadline.trim() !== '') {
        const parsedDate = new Date(deadline);
        if (!isNaN(parsedDate.getTime())) {
          taskData.dueDate = parsedDate.toISOString();
        }
      }

      // Create task with priority toggle
      await api.post("/tasks", taskData);

      toast.success("Đã thêm task thành công!");
      resetForm();
      setOpen(false);
      handleNewTaskAdded();
      if (onTaskCreated) {
        onTaskCreated();
      }
    } catch (error) {
      console.error("Lỗi khi thêm task:", error);
      
      // Detailed error handling
      const status = error.response?.status;
      const message = error.response?.data?.message || error.message;
      
      if (status === 429) {
        toast.error("Quá nhiều yêu cầu! Vui lòng đợi 15 phút và thử lại.");
      } else if (status === 400) {
        toast.error(`Dữ liệu không hợp lệ: ${message}`);
      } else if (status === 401) {
        toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      } else if (status === 403) {
        toast.error("Bạn không có quyền thực hiện thao tác này.");
      } else if (status === 404) {
        toast.error("Không tìm thấy dự án được chọn.");
      } else {
        toast.error(`Lỗi xảy ra khi thêm task: ${message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (showCreateGroup) {
        createGroup();
      } else {
        addTask();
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="gradient"
          size="lg"
          className="w-full h-14 text-lg font-semibold shadow-lg hover:shadow-xl transition-all"
        >
          <Plus className="w-6 h-6 mr-2" />
          Thêm Task Mới
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Thêm Task Mới</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-4">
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
            {title.trim() && (
              <p className="text-xs text-green-600">✓ Đã nhập</p>
            )}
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

          {/* Group/Category Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Folder className="w-4 h-4" />
              Nhóm / Category *
            </label>
            
            {showCreateGroup ? (
              // Create new group mode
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
              // Select existing group mode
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

            {!showCreateGroup && selectedProject && (
              <p className="text-xs text-green-600">✓ Đã chọn nhóm</p>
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
            <p className="text-xs text-muted-foreground">
              Chọn ngày giờ hoàn thành task
            </p>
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
              onClick={addTask}
              className="flex-1"
              disabled={loading || !isFormValid}
              title={!isFormValid ? "Vui lòng điền đầy đủ các trường bắt buộc (*)" : ""}
            >
              {loading ? "Đang thêm..." : "Thêm Task"}
            </Button>
          </div>
          {!isFormValid && (
            <p className="text-xs text-center text-muted-foreground">
              ⚠️ Vui lòng điền đầy đủ các trường có dấu (*)
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddTask;
