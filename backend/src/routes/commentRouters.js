import express from "express";
import {
  createComment,
  deleteComment,
  getAllComments,
  getCommentById,
  getCommentsByTask,
  updateComment,
} from "../controllers/commentControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getAllComments);
router.get("/:id", protect, getCommentById);
router.get("/task/:taskId", protect, getCommentsByTask);

router.post("/", protect, authorize("admin", "manager", "member"), createComment);
router.put("/:id", protect, authorize("admin", "manager", "member"), updateComment);
router.delete("/:id", protect, authorize("admin", "manager", "member"), deleteComment);

export default router;