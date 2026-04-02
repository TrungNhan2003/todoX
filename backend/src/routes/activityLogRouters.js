import express from "express";
import {
  getAllActivityLogs,
  getActivityLogById,
  getActivityLogsByUser,
} from "../controllers/activityLogControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, authorize("admin", "manager"), getAllActivityLogs);

router.get(
  "/user/:userId",
  protect,
  authorize("admin", "manager"),
  getActivityLogsByUser
);

router.get("/:id", protect, authorize("admin", "manager"), getActivityLogById);

export default router;