import express from "express";
import {
  createTeam,
  deleteTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
} from "../controllers/teamControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getAllTeams);
router.get("/:id", protect, getTeamById);

router.post("/", protect, authorize("admin", "manager"), createTeam);
router.put("/:id", protect, authorize("admin", "manager"), updateTeam);
router.delete("/:id", protect, authorize("admin"), deleteTeam);

export default router;