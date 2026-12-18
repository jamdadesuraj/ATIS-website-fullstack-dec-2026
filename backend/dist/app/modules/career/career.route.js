"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.careerRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const career_controller_1 = require("./career.controller");
const router = express_1.default.Router();
// section (text only; upload.none() reads form-data)
router.post("/", cloudinary_1.upload.none(), career_controller_1.createCareerList);
router.get("/", career_controller_1.getAllCareerList);
router.get("/:id", career_controller_1.getCareerListById);
router.put("/:id", cloudinary_1.upload.none(), career_controller_1.updateCareerList);
router.delete("/:id", career_controller_1.deleteCareerList);
// jobs inside a section
router.post("/:id/career", cloudinary_1.upload.single("img"), career_controller_1.addCareer);
router.get("/:id/career/:careerId", career_controller_1.getCareer);
router.patch("/:id/career/:careerId", cloudinary_1.upload.single("img"), career_controller_1.updateCareer);
router.delete("/:id/career/:careerId", career_controller_1.deleteCareer);
exports.careerRouter = router;
