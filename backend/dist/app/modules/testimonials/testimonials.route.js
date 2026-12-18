"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.testimonialsRouter = void 0;
const express_1 = __importDefault(require("express"));
const testimonials_controller_1 = require("./testimonials.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// One image (field name: "img")
const imgUpload = cloudinary_1.upload.single("img");
// Section (text only)
router.post("/", cloudinary_1.upload.none(), testimonials_controller_1.createTestimonials);
router.get("/", testimonials_controller_1.getAllTestimonials);
router.get("/:id", testimonials_controller_1.testimonialsById);
router.put("/:id", cloudinary_1.upload.none(), testimonials_controller_1.updateTestimonialsById);
router.delete("/:id", testimonials_controller_1.deleteTestimonialsById);
// Individual reviews
router.post("/:id/reviews", imgUpload, testimonials_controller_1.addReview);
router.patch("/:id/reviews/:reviewId", imgUpload, testimonials_controller_1.updateReview);
router.delete("/:id/reviews/:reviewId", testimonials_controller_1.deleteReview);
exports.testimonialsRouter = router;
