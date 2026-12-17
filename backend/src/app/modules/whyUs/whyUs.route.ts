import express from "express";

import {
  createWhyChooseUs,
  deleteWhyChooseUs,
  getAllWhyChooseUs,
  getWhyChooseUsById,
  updateWhyChooseUs,
} from "./whyUs.controller";

const router = express.Router();

router.post("/", createWhyChooseUs);
router.get("/", getAllWhyChooseUs);
router.get("/:id", getWhyChooseUsById);
router.put("/:id", updateWhyChooseUs);
router.delete("/:id", deleteWhyChooseUs);

export const whyChooseUsRouter = router;
