import express from "express";
import {
  createTag,
  deleteTag,
  getAllTags,
  getTagById,
  updateTag,
} from "../controllers/tagControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getAllTags);
router.get("/:id", protect, getTagById);

router.post("/", protect, authorize("admin", "manager"), createTag);
router.put("/:id", protect, authorize("admin", "manager"), updateTag);
router.delete("/:id", protect, authorize("admin"), deleteTag);

export default router;