import express from "express";
import { upload } from "../../config/cloudinary";
import { MAX_IMAGES } from "./services.interface";
import {
  createSection,
  createService,
  deleteService,
  getServiceById,
  getServices,
  updateSection,
  updateService,
} from "./services.controller";

const router = express.Router();

const imagesUpload = upload.fields([
  { name: "img", maxCount: 1 },
  { name: "strategyImages", maxCount: MAX_IMAGES },
]);

// section (title, highlightText, subTitle)
router.post("/", createSection); // admin only
router.get("/", getServices); // public (section + its services)
router.put("/", updateSection); // admin only

// service items inside the section
router.post("/service", imagesUpload, createService); // admin only
router.get("/service/:serviceId", getServiceById); // public
router.put("/service/:serviceId", imagesUpload, updateService); // admin only
router.delete("/service/:serviceId", deleteService); // admin only

export const servicesRouter = router;
