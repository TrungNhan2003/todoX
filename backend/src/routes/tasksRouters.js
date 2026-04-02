import express from "express";
import {
  createTask,
  deleteTask,
  getAllTasks,
  getTaskById,
  updateTask,
} from "../controllers/tasksControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getAllTasks);
router.get("/:id", protect, getTaskById);

router.post("/", protect, authorize("admin", "manager", "member"), createTask);
router.put("/:id", protect, authorize("admin", "manager", "member"), updateTask);
router.delete("/:id", protect, authorize("admin", "manager"), deleteTask);

export default router;