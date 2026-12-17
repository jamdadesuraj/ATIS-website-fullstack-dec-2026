import express from "express";

import {
  createCareerBenefits,
  deleteCareerBenefits,
  getAllCareerBenefits,
  getCareerBenefitsById,
  updateCareerBenefits,
} from "./careerBenifits.controller";

const router = express.Router();

router.post("/", createCareerBenefits);
router.get("/", getAllCareerBenefits);
router.get("/:id", getCareerBenefitsById);
router.put("/:id", updateCareerBenefits);
router.delete("/:id", deleteCareerBenefits);

export const careerBenefitsRouter = router;
