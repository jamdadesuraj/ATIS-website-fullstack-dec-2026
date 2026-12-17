import express from "express";
import {
  createTechStack,
  getAllTechStack,
  techStackById,
  updateTechStackById,
  deleteTechStackById,
  addCategory,
  updateCategory,
  deleteCategory,
} from "./techStack.controller";
import { upload } from "../../config/cloudinary";
const router = express.Router();

// One logo per technology card (field name: "logo")
const logoUpload = upload.single("logo");

// Section (text only; upload.none() parses multipart text fields)
router.post("/", upload.none(), createTechStack);
router.get("/", getAllTechStack);
router.get("/:id", techStackById);
router.put("/:id", upload.none(), updateTechStackById);
router.delete("/:id", deleteTechStackById);

// Technology cards
router.post("/:id/category", logoUpload, addCategory);
router.patch("/:id/category/:categoryId", logoUpload, updateCategory);
router.delete("/:id/category/:categoryId", deleteCategory);

export const techStackRouter = router;
