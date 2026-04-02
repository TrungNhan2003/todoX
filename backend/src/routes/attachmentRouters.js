import express from "express";
import {
  deleteAttachment,
  getAllAttachments,
  getAttachmentById,
  getAttachmentsByTask,
  updateAttachment,
  uploadAttachment,
} from "../controllers/attachmentControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", protect, getAllAttachments);
router.get("/:id", protect, getAttachmentById);
router.get("/task/:taskId", protect, getAttachmentsByTask);

router.post(
  "/upload",
  protect,
  authorize("admin", "manager", "member"),
  upload.single("file"),
  uploadAttachment
);

router.put("/:id", protect, authorize("admin", "manager", "member"), updateAttachment);
router.delete("/:id", protect, authorize("admin", "manager", "member"), deleteAttachment);

export default router;