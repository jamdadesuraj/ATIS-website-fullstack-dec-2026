import express from "express";
import { upload } from "../../config/cloudinary";
import { MAX_IMAGES } from "./product.interface";
import {
  createProduct,
  deleteProduct,
  getProductById,
  getProductSection,
  saveHeading,
  updateProduct,
} from "./product.controller";

const router = express.Router();

const imagesUpload = upload.array("images", MAX_IMAGES);

router.get("/", getProductSection); // public
router.put("/heading", saveHeading); // admin only, keep above "/:id"
router.post("/", imagesUpload, createProduct); // admin only
router.get("/:id", getProductById); // public
router.put("/:id", imagesUpload, updateProduct); // admin only
router.delete("/:id", deleteProduct); // admin only

export const productsRouter = router;
