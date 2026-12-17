import express from "express";
import {
  createPortfolio,
  getAllPortfolio,
  portfolioById,
  updatePortfolioById,
  deletePortfolioById,
  addPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
} from "./ourPotfolio.controller";
import { upload } from "../../config/cloudinary";
const router = express.Router();

// One image per project card (field name: "img")
const imgUpload = upload.single("img");

// Section (text only; upload.none() parses multipart text fields)
router.post("/", upload.none(), createPortfolio);
router.get("/", getAllPortfolio);
router.get("/:id", portfolioById);
router.put("/:id", upload.none(), updatePortfolioById);
router.delete("/:id", deletePortfolioById);

// Project cards
router.post("/:id/items", imgUpload, addPortfolioItem);
router.patch("/:id/items/:itemId", imgUpload, updatePortfolioItem);
router.delete("/:id/items/:itemId", deletePortfolioItem);

export const portfolioRouter = router;
