import Task from "../models/Task.js";
import "../models/User.js";
import "../models/Project.js";
import "../models/Category.js";
import "../models/Tag.js";
import { createActivityLog } from "../utils/activityLogHelper.js";

const ACTIVE_STATUSES = ["active", "todo", "in_progress", "review"];
const COMPLETE_STATUSES = ["complete", "done"];

const getStartDate = (filter) => {
  const now = new Date();

  switch (filter) {
    case "today":
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());

    case "week": {
      const day = now.getDay();
      const diff = day === 0 ? 6 : day - 1;
      const monday = new Date(now);
      monday.setHours(0, 0, 0, 0);
      monday.setDate(now.getDate() - diff);
      return monday;
    }

    case "month":
      return new Date(now.getFullYear(), now.getMonth(), 1);

    case "all":
    default:
      return null;
  }
};

const taskPopulate = [
  { path: "project", select: "name status" },
  { path: "category", select: "name color" },
  { path: "createdBy", select: "fullName email" },
  { path: "assignedTo", select: "fullName email" },
  { path: "tags", select: "name color description" },
];

export const getAllTasks = async (req, res) => {
  try {
    const { filter = "all", status, project, category, assignedTo } = req.query;

    const startDate = getStartDate(filter);
    const baseQuery = {};

    if (startDate) {
      baseQuery.createdAt = { $gte: startDate };
    }

    if (project) {
      baseQuery.project = project;
    }

    if (category) {
      baseQuery.category = category;
    }

    if (assignedTo) {
      baseQuery.assignedTo = assignedTo;
    }

    const tasksQuery = { ...baseQuery };

    if (status) {
      tasksQuery.status = status;
    }

    const [tasks, activeCount, completeCount] = await Promise.all([
      Task.find(tasksQuery).populate(taskPopulate).sort({ createdAt: -1 }),
      Task.countDocuments({
        ...baseQuery,
        status: { $in: ACTIVE_STATUSES },
      }),
      Task.countDocuments({
        ...baseQuery,
        status: { $in: COMPLETE_STATUSES },
      }),
    ]);

    res.status(200).json({
      tasks,
      activeCount,
      completeCount,
    });
  } catch (error) {
    console.error("Lỗi khi gọi getAllTasks", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate(taskPopulate);

    if (!task) {
      return res.status(404).json({
        message: "Nhiệm vụ không tồn tại",
      });
    }

    res.status(200).json(task);
  } catch (error) {
    console.error("Lỗi khi gọi getTaskById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      dueDate,
      completedAt,
      project,
      category,
      createdBy,
      assignedTo,
      tags,
    } = req.body;

    const task = new Task({
      title,
      description,
      status,
      priority,
      dueDate,
      completedAt,
      project,
      category,
      createdBy,
      assignedTo,
      tags,
    });

    const newTask = await task.save();

    const populatedTask = await Task.findById(newTask._id).populate(
      taskPopulate
    );

    await createActivityLog({
      action: "CREATE",
      description: `Tạo task mới: ${populatedTask.title}`,
      user: createdBy || null,
      task: populatedTask._id,
      project: populatedTask.project?._id || populatedTask.project || null,
      targetModel: "Task",
      targetId: populatedTask._id,
      newData: {
        title: populatedTask.title,
        status: populatedTask.status,
        priority: populatedTask.priority,
      },
      ipAddress: req.ip,
    });

    res.status(201).json(populatedTask);
  } catch (error) {
    console.error("Lỗi khi gọi createTask", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const updateTask = async (req, res) => {
  try {
    const oldTask = await Task.findById(req.params.id);

    if (!oldTask) {
      return res.status(404).json({
        message: "Nhiệm vụ không tồn tại",
      });
    }

    const payload = { ...req.body };

    if ("status" in payload) {
      if (COMPLETE_STATUSES.includes(payload.status)) {
        payload.completedAt = payload.completedAt || new Date();
      } else {
        payload.completedAt = null;
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).populate(taskPopulate);

    await createActivityLog({
      action: "UPDATE",
      description: `Cập nhật task: ${updatedTask.title}`,
      user: updatedTask.createdBy?._id || updatedTask.createdBy || null,
      task: updatedTask._id,
      project: updatedTask.project?._id || updatedTask.project || null,
      targetModel: "Task",
      targetId: updatedTask._id,
      oldData: {
        title: oldTask.title,
        status: oldTask.status,
        priority: oldTask.priority,
      },
      newData: {
        title: updatedTask.title,
        status: updatedTask.status,
        priority: updatedTask.priority,
      },
      ipAddress: req.ip,
    });

    res.status(200).json(updatedTask);
  } catch (error) {
    console.error("Lỗi khi gọi updateTask", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);

    if (!deletedTask) {
      return res.status(404).json({
        message: "Nhiệm vụ không tồn tại",
      });
    }

    await createActivityLog({
      action: "DELETE",
      description: `Xóa task: ${deletedTask.title}`,
      user: deletedTask.createdBy || null,
      task: deletedTask._id,
      project: deletedTask.project || null,
      targetModel: "Task",
      targetId: deletedTask._id,
      oldData: {
        title: deletedTask.title,
        status: deletedTask.status,
        priority: deletedTask.priority,
      },
      ipAddress: req.ip,
    });

    res.status(200).json(deletedTask);
  } catch (error) {
    console.error("Lỗi khi gọi deleteTask", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};