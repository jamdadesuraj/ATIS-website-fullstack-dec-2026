import express from "express";
import {
  createSection,
  createTrasformation,
  deleteTrasformation,
  getAITrasformation,
  getTrasformationById,
  updateSection,
  updateTrasformation,
} from "./aiTrasformation.controller";
import { MAX_STRATEGIES } from "./aiTrasformation.validation";
import { upload } from "../../config/cloudinary";

const router = express.Router();

// Uploads: big banner image (img) + one image per strategy card
// (strategyImg0, strategyImg1, ...). The number is the card's position.
const aiUploads = upload.fields([
  { name: "img", maxCount: 1 },
  ...Array.from({ length: MAX_STRATEGIES }, (_, i) => ({
    name: `strategyImg${i}`,
    maxCount: 1,
  })),
]);

// section (title, highlightText, subTitle)
router.post("/", createSection); // admin only
router.get("/", getAITrasformation); // public (section + its items)
router.put("/", updateSection); // admin only

// items inside the section
router.post("/trasformation", aiUploads, createTrasformation); // admin only
router.get("/trasformation/:trasformationId", getTrasformationById); // public
router.put("/trasformation/:trasformationId", aiUploads, updateTrasformation); // admin only
router.delete("/trasformation/:trasformationId", deleteTrasformation); // admin only

export const aiTrasformationRouter = router;
