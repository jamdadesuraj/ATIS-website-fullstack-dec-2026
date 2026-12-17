import express from "express";
import {
  createLeadership,
  getAllLeadership,
  leadershipById,
  updateLeadershipById,
  deleteLeadershipById,
  addLeader,
  updateLeader,
  deleteLeader,
} from "./leadership.controller";
import { upload } from "../../config/cloudinary";

const router = express.Router();

// One image (field name: "img")
const imgUpload = upload.single("img");

// Section (text only)
router.post("/", upload.none(), createLeadership);
router.get("/", getAllLeadership);
router.get("/:id", leadershipById);
router.put("/:id", upload.none(), updateLeadershipById);
router.delete("/:id", deleteLeadershipById);

// Individual leaders
router.post("/:id/leaders", imgUpload, addLeader);
router.patch("/:id/leaders/:leaderId", imgUpload, updateLeader);
router.delete("/:id/leaders/:leaderId", deleteLeader);

export const leadershipRouter = router;
