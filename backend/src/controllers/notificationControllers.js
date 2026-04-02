import Notification from "../models/Notification.js";
import "../models/User.js";
import "../models/Task.js";
import "../models/Project.js";

export const getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .populate("user", "fullName email avatar")
      .populate("sender", "fullName email avatar")
      .populate("task", "title status")
      .populate("project", "name status")
      .sort({ createdAt: -1 });

    res.status(200).json(notifications);
  } catch (error) {
    console.error("Lỗi khi gọi getAllNotifications", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getNotificationById = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id)
      .populate("user", "fullName email avatar")
      .populate("sender", "fullName email avatar")
      .populate("task", "title status")
      .populate("project", "name status");

    if (!notification) {
      return res.status(404).json({
        message: "Thông báo không tồn tại",
      });
    }

    res.status(200).json(notification);
  } catch (error) {
    console.error("Lỗi khi gọi getNotificationById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getNotificationsByUser = async (req, res) => {
  try {
    const notifications = await Notification.find({
      user: req.params.userId,
    })
      .populate("user", "fullName email avatar")
      .populate("sender", "fullName email avatar")
      .populate("task", "title status")
      .populate("project", "name status")
      .sort({ createdAt: -1 });

    res.status(200).json(notifications);
  } catch (error) {
    console.error("Lỗi khi gọi getNotificationsByUser", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const createNotification = async (req, res) => {
  try {
    const {
      title,
      message,
      type,
      user,
      sender,
      task,
      project,
      isRead,
    } = req.body;

    if (!title || !message || !user) {
      return res.status(400).json({
        message: "Vui lòng nhập đầy đủ title, message, user",
      });
    }

    const notification = new Notification({
      title,
      message,
      type,
      user,
      sender,
      task,
      project,
      isRead,
    });

    const newNotification = await notification.save();

    const populatedNotification = await Notification.findById(
      newNotification._id
    )
      .populate("user", "fullName email avatar")
      .populate("sender", "fullName email avatar")
      .populate("task", "title status")
      .populate("project", "name status");

    res.status(201).json(populatedNotification);
  } catch (error) {
    console.error("Lỗi khi gọi createNotification", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const updateNotification = async (req, res) => {
  try {
    const payload = { ...req.body };

    if ("isRead" in payload && payload.isRead === true) {
      payload.readAt = new Date();
    }

    if ("isRead" in payload && payload.isRead === false) {
      payload.readAt = null;
    }

    const updatedNotification = await Notification.findByIdAndUpdate(
      req.params.id,
      payload,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("user", "fullName email avatar")
      .populate("sender", "fullName email avatar")
      .populate("task", "title status")
      .populate("project", "name status");

    if (!updatedNotification) {
      return res.status(404).json({
        message: "Thông báo không tồn tại",
      });
    }

    res.status(200).json(updatedNotification);
  } catch (error) {
    console.error("Lỗi khi gọi updateNotification", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const updatedNotification = await Notification.findByIdAndUpdate(
      req.params.id,
      {
        isRead: true,
        readAt: new Date(),
      },
      {
        new: true,
      }
    )
      .populate("user", "fullName email avatar")
      .populate("sender", "fullName email avatar")
      .populate("task", "title status")
      .populate("project", "name status");

    if (!updatedNotification) {
      return res.status(404).json({
        message: "Thông báo không tồn tại",
      });
    }

    res.status(200).json(updatedNotification);
  } catch (error) {
    console.error("Lỗi khi gọi markAsRead", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const deletedNotification = await Notification.findByIdAndDelete(
      req.params.id
    );

    if (!deletedNotification) {
      return res.status(404).json({
        message: "Thông báo không tồn tại",
      });
    }

    res.status(200).json({
      message: "Xóa thông báo thành công",
      notification: deletedNotification,
    });
  } catch (error) {
    console.error("Lỗi khi gọi deleteNotification", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};