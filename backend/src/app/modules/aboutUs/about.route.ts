import express from "express";
import { upload } from "../../config/cloudinary";
import { createAboutUs, getAboutUs, updateAboutUs } from "./about.controller";

const router = express.Router();

// One image (field name: "img")
const imgUpload = upload.single("img");

router.post("/", imgUpload, createAboutUs);
router.get("/", getAboutUs);
router.put("/:id", imgUpload, updateAboutUs);

export const aboutUsRouter = router;
