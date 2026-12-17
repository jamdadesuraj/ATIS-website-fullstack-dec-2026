import express from "express";
import {
  createIntroVideo,
  deleteIntroVideoById,
  getAllIntroVideo,
  introVideoById,
  updateIntroVideoById,
} from "./introVideo.controller";
import { upload } from "../../config/cloudinary";
const router = express.Router();

// One optional upload: the background video (field name: "bgVideo")
const videoUpload = upload.single("bgVideo");

router.post("/", videoUpload, createIntroVideo);

router.get("/", getAllIntroVideo);

router.get("/:id", introVideoById);

router.put("/:id", videoUpload, updateIntroVideoById);

router.delete("/:id", deleteIntroVideoById);

export const introVideoRouter = router;
