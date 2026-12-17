import express from "express";
import {
  createTestimonials,
  getAllTestimonials,
  testimonialsById,
  updateTestimonialsById,
  deleteTestimonialsById,
  addReview,
  updateReview,
  deleteReview,
} from "./testimonials.controller";
import { upload } from "../../config/cloudinary";

const router = express.Router();

// One image (field name: "img")
const imgUpload = upload.single("img");

// Section (text only)
router.post("/", upload.none(), createTestimonials);
router.get("/", getAllTestimonials);
router.get("/:id", testimonialsById);
router.put("/:id", upload.none(), updateTestimonialsById);
router.delete("/:id", deleteTestimonialsById);

// Individual reviews
router.post("/:id/reviews", imgUpload, addReview);
router.patch("/:id/reviews/:reviewId", imgUpload, updateReview);
router.delete("/:id/reviews/:reviewId", deleteReview);

export const testimonialsRouter = router;
