import express from "express";
import {
  createNotification,
  deleteNotification,
  getAllNotifications,
  getNotificationById,
  getNotificationsByUser,
  markAsRead,
  updateNotification,
} from "../controllers/notificationControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, authorize("admin", "manager"), getAllNotifications);
router.get("/:id", protect, getNotificationById);
router.get("/user/:userId", protect, getNotificationsByUser);

router.post("/", protect, authorize("admin", "manager"), createNotification);
router.put("/:id", protect, updateNotification);
router.patch("/:id/read", protect, markAsRead);
router.delete("/:id", protect, authorize("admin", "manager"), deleteNotification);

export default router;