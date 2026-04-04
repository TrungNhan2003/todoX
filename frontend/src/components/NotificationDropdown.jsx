import React, { useState, useEffect, useRef } from "react";
import { Bell, Clock, AlertCircle, CheckCheck, X } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import api from "@/lib/axios";

const NotificationDropdown = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [dueSoonTasks, setDueSoonTasks] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const intervalRef = useRef(null);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const [notifsRes, unreadRes, dueSoonRes] = await Promise.all([
        api.get("/notifications?limit=20"),
        api.get("/notifications/unread-count"),
        api.get("/tasks/due-soon?minutes=5"),
      ]);

      setNotifications(notifsRes.data.data || []);
      setUnreadCount(unreadRes.data.data?.count || 0);
      setDueSoonTasks(dueSoonRes.data.data || []);
    } catch (error) {
      // Silently fail - notifications are not critical
      console.error("Failed to fetch notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Poll every 30 seconds for new notifications
  useEffect(() => {
    intervalRef.current = setInterval(fetchNotifications, 30000);
    return () => clearInterval(intervalRef.current);
  }, []);

  // Show due-soon tasks as in-app notifications
  useEffect(() => {
    if (dueSoonTasks.length > 0 && !open) {
      dueSoonTasks.forEach((task) => {
        const dueTime = new Date(task.dueDate);
        const now = new Date();
        const diff = dueTime - now;

        // Only notify if within 5 minutes
        if (diff > 0 && diff <= 5 * 60 * 1000) {
          const minsLeft = Math.ceil(diff / 60000);
          // Could use toast here, but let's keep it in the dropdown
        }
      });
    }
  }, [dueSoonTasks, open]);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post("/notifications/mark-all-read");
      fetchNotifications();
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Vừa xong";
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    return `${days} ngày trước`;
  };

  const formatDueTime = (date) => {
    const due = new Date(date);
    const now = new Date();
    const diff = due - now;
    const minutes = Math.floor(diff / 60000);

    if (minutes < 0) return `Quá hạn ${Math.abs(minutes)} phút`;
    if (minutes === 0) return "Đến hạn bây giờ";
    if (minutes < 60) return `Còn ${minutes} phút`;
    const hours = Math.floor(minutes / 60);
    return `Còn ${hours} giờ ${minutes % 60} phút`;
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "TASK_DUE_SOON":
        return <Clock className="size-4 text-yellow-500" />;
      case "TASK_OVERDUE":
        return <AlertCircle className="size-4 text-red-500" />;
      case "TASK_ASSIGNED":
        return <CheckCheck className="size-4 text-blue-500" />;
      default:
        return <Bell className="size-4 text-gray-500" />;
    }
  };

  const allItems = [
    // Due soon tasks get highest priority
    ...dueSoonTasks.map((task) => ({
      id: `due-soon-${task._id}`,
      type: "TASK_DUE_SOON",
      title: `⏰ Task sắp đến hạn`,
      message: `"${task.title}" - ${formatDueTime(task.dueDate)}`,
      createdAt: task.dueDate,
      isRead: false,
      taskId: task._id,
      isUrgent: true,
    })),
    // Regular notifications
    ...notifications.map((notif) => ({
      id: notif._id,
      type: notif.type,
      title: notif.title,
      message: notif.message,
      createdAt: notif.createdAt,
      isRead: notif.isRead,
      taskId: notif.relatedEntity?.id,
      isUrgent: false,
    })),
  ].sort((a, b) => {
    // Urgent first, then by date
    if (a.isUrgent !== b.isUrgent) return b.isUrgent - a.isUrgent;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-10 w-10">
          <Bell className="size-5" />
          {unreadCount + dueSoonTasks.length > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 text-xs flex items-center justify-center"
            >
              {unreadCount + dueSoonTasks.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[400px] p-0" align="end">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Thông báo</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="text-xs"
            >
              Đánh dấu tất cả đã đọc
            </Button>
          )}
        </div>

        {/* List */}
        <div className="max-h-[400px] overflow-y-auto">
          {allItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Bell className="size-12 mb-3 opacity-30" />
              <p className="text-sm">Không có thông báo</p>
            </div>
          ) : (
            allItems.map((item) => (
              <div
                key={item.id}
                className={`p-4 border-b transition-colors ${
                  item.isRead ? "bg-background" : "bg-blue-50/50"
                } ${item.isUrgent ? "bg-yellow-50/50 border-l-4 border-l-yellow-500" : ""}`}
              >
                <div className="flex items-start gap-3">
                  {getTypeIcon(item.type)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatTime(item.createdAt)}
                    </p>
                  </div>
                  {!item.isRead && !item.isUrgent && (
                    <button
                      onClick={() => markAsRead(item.id)}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationDropdown;
