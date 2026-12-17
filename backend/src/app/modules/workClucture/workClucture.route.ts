import express from "express";
import {
  createWorkCulture,
  getAllWorkCulture,
  workCultureById,
  updateWorkCultureById,
  deleteWorkCultureById,
  addWorkCultureImages,
  updateWorkCultureImage,
  deleteWorkCultureImage,
} from "./workClucture.controller";
import { upload } from "../../config/cloudinary";

const router = express.Router();

// Many images at once (field name: "imgs")
const imgsUpload = upload.array("imgs", 12);
// One image (field name: "img")
const imgUpload = upload.single("img");

// Section
router.post("/", imgsUpload, createWorkCulture);
router.get("/", getAllWorkCulture);
router.get("/:id", workCultureById);
router.put("/:id", upload.none(), updateWorkCultureById); // text only
router.delete("/:id", deleteWorkCultureById);

// Individual images
router.post("/:id/images", imgsUpload, addWorkCultureImages);
router.patch("/:id/images/:imageId", imgUpload, updateWorkCultureImage);
router.delete("/:id/images/:imageId", deleteWorkCultureImage);

export const workCultureRouter = router;
