import express from "express";
import {
  createTeam,
  getAllTeam,
  teamById,
  updateTeamById,
  deleteTeamById,
  addMember,
  updateMember,
  deleteMember,
} from "./ourTeam.controller";
import { upload } from "../../config/cloudinary";

const router = express.Router();

// One image (field name: "img")
const imgUpload = upload.single("img");

// Section (text only)
router.post("/", upload.none(), createTeam);
router.get("/", getAllTeam);
router.get("/:id", teamById);
router.put("/:id", upload.none(), updateTeamById);
router.delete("/:id", deleteTeamById);

// Individual members
router.post("/:id/members", imgUpload, addMember);
router.patch("/:id/members/:memberId", imgUpload, updateMember);
router.delete("/:id/members/:memberId", deleteMember);

export const ourTeamRouter = router;
