import express from "express";

import { upload } from "../../config/cloudinary";
import {
  addCareer,
  createCareerList,
  deleteCareer,
  deleteCareerList,
  getAllCareerList,
  getCareer,
  getCareerListById,
  updateCareer,
  updateCareerList,
} from "./career.controller";

const router = express.Router();

// section (text only; upload.none() reads form-data)
router.post("/", upload.none(), createCareerList);
router.get("/", getAllCareerList);
router.get("/:id", getCareerListById);
router.put("/:id", upload.none(), updateCareerList);
router.delete("/:id", deleteCareerList);

// jobs inside a section
router.post("/:id/career", upload.single("img"), addCareer);
router.get("/:id/career/:careerId", getCareer);
router.patch("/:id/career/:careerId", upload.single("img"), updateCareer);
router.delete("/:id/career/:careerId", deleteCareer);

export const careerRouter = router;
