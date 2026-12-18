"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.industriesRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const industries_controller_1 = require("./industries.controller");
const router = express_1.default.Router();
const imageUpload = cloudinary_1.upload.single("img");
// section (title, highlightText, subTitle)
router.post("/", industries_controller_1.createSection); // admin only
router.get("/", industries_controller_1.getIndustries); // public (section + its industries)
router.put("/", industries_controller_1.updateSection); // admin only
// industry items inside the section
router.post("/industry", imageUpload, industries_controller_1.createIndustry); // admin only
router.get("/industry/:industryId", industries_controller_1.getIndustryById); // public
router.put("/industry/:industryId", imageUpload, industries_controller_1.updateIndustry); // admin only
router.delete("/industry/:industryId", industries_controller_1.deleteIndustry); // admin only
exports.industriesRouter = router;
