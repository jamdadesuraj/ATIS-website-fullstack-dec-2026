import express from "express";
import {
  createAwards,
  getAllAwards,
  awardsById,
  updateAwardsById,
  deleteAwardsById,
  addAward,
  updateAward,
  deleteAward,
} from "./awards.controller";
import { upload } from "../../config/cloudinary";

const router = express.Router();

// No files in this module: upload.none() only parses multipart text fields
// (JSON bodies work too).

// Section
router.post("/", upload.none(), createAwards);
router.get("/", getAllAwards);
router.get("/:id", awardsById);
router.put("/:id", upload.none(), updateAwardsById); // section text only
router.delete("/:id", deleteAwardsById);

// Individual awards
router.post("/:id/awards", upload.none(), addAward);
router.patch("/:id/awards/:awardId", upload.none(), updateAward);
router.delete("/:id/awards/:awardId", deleteAward);

export const awardsRouter = router;
