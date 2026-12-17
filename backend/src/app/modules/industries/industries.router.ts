import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createIndustry,
  createSection,
  deleteIndustry,
  getIndustries,
  getIndustryById,
  updateIndustry,
  updateSection,
} from "./industries.controller";

const router = express.Router();

const imageUpload = upload.single("img");

// section (title, highlightText, subTitle)
router.post("/", createSection); // admin only
router.get("/", getIndustries); // public (section + its industries)
router.put("/", updateSection); // admin only

// industry items inside the section
router.post("/industry", imageUpload, createIndustry); // admin only
router.get("/industry/:industryId", getIndustryById); // public
router.put("/industry/:industryId", imageUpload, updateIndustry); // admin only
router.delete("/industry/:industryId", deleteIndustry); // admin only

export const industriesRouter = router;
