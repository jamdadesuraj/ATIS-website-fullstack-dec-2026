import express from "express";
import {
  createSeoPages,
  deleteSeoPages,
  getAllSeoPages,
  getByIdSeoPages,
  updateSeoPages,
} from "./seoPages.controller";
import { upload } from "../../config/cloudinary";
import { IMAGE_UPLOADS } from "./seoPages.constants";

const router = express.Router();

const uploadFields = upload.fields(
  IMAGE_UPLOADS.map(({ name }) => ({ name, maxCount: 1 })),
);

router.post("/", uploadFields, createSeoPages); // admin only
router.get("/", getAllSeoPages); // public
router.get("/:id", getByIdSeoPages); // public
router.put("/:id", uploadFields, updateSeoPages); // admin only
router.delete("/:id", deleteSeoPages); // admin only

export const seoPagesRouter = router;
