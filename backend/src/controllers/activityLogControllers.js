import ActivityLog from "../models/ActivityLog.js";
import "../models/User.js";
import "../models/Task.js";
import "../models/Project.js";

export const getAllActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .populate("user", "fullName email avatar")
      .populate("task", "title status")
      .populate("project", "name status")
      .sort({ createdAt: -1 });

    res.status(200).json(logs);
  } catch (error) {
    console.error("Lỗi khi gọi getAllActivityLogs", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getActivityLogById = async (req, res) => {
  try {
    const log = await ActivityLog.findById(req.params.id)
      .populate("user", "fullName email avatar")
      .populate("task", "title status")
      .populate("project", "name status");

    if (!log) {
      return res.status(404).json({
        message: "ActivityLog không tồn tại",
      });
    }

    res.status(200).json(log);
  } catch (error) {
    console.error("Lỗi khi gọi getActivityLogById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getActivityLogsByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const logs = await ActivityLog.find({ user: userId })
      .populate("user", "fullName email avatar")
      .populate("task", "title status")
      .populate("project", "name status")
      .sort({ createdAt: -1 });

    res.status(200).json(logs);
  } catch (error) {
    console.error("Lỗi khi gọi getActivityLogsByUser", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};