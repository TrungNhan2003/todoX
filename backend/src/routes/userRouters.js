import express from "express";
import {
  changeMyPassword,
  deleteUserById,
  getAllUsers,
  getUserById,
  updateMyProfile,
  updateUserById,
} from "../controllers/userControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, authorize("admin", "manager"), getAllUsers);
router.get("/:id", protect, getUserById);

router.put("/me/profile", protect, updateMyProfile);
router.put("/me/change-password", protect, changeMyPassword);

router.put("/:id", protect, authorize("admin"), updateUserById);
router.delete("/:id", protect, authorize("admin"), deleteUserById);

export default router;