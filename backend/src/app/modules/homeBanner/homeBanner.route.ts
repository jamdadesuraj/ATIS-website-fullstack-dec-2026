import express from "express";
import {
  createHomeBanner,
  deleteHomeBannerById,
  getAllHomeBanner,
  homeBannerById,
  updateHomeBannerById,
} from "./homeBanner.controller";
import { upload } from "../../config/cloudinary";
const router = express.Router();

// Two optional uploads: background (bgVideo) and right-side media (bannerVideo)
const bannerUploads = upload.fields([
  { name: "bgVideo", maxCount: 1 },
  { name: "bannerVideo", maxCount: 1 },
]);

router.post("/", bannerUploads, createHomeBanner);

router.get("/", getAllHomeBanner);

router.get("/:id", homeBannerById);

router.put("/:id", bannerUploads, updateHomeBannerById);

router.delete("/:id", deleteHomeBannerById);

export const homeBannerRouter = router;
