"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.techStackRouter = void 0;
const express_1 = __importDefault(require("express"));
const techStack_controller_1 = require("./techStack.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// One logo per technology card (field name: "logo")
const logoUpload = cloudinary_1.upload.single("logo");
// Section (text only; upload.none() parses multipart text fields)
router.post("/", cloudinary_1.upload.none(), techStack_controller_1.createTechStack);
router.get("/", techStack_controller_1.getAllTechStack);
router.get("/:id", techStack_controller_1.techStackById);
router.put("/:id", cloudinary_1.upload.none(), techStack_controller_1.updateTechStackById);
router.delete("/:id", techStack_controller_1.deleteTechStackById);
// Technology cards
router.post("/:id/category", logoUpload, techStack_controller_1.addCategory);
router.patch("/:id/category/:categoryId", logoUpload, techStack_controller_1.updateCategory);
router.delete("/:id/category/:categoryId", techStack_controller_1.deleteCategory);
exports.techStackRouter = router;
