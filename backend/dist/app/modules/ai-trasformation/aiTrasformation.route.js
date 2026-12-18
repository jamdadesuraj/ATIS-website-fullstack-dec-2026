"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiTrasformationRouter = void 0;
const express_1 = __importDefault(require("express"));
const aiTrasformation_controller_1 = require("./aiTrasformation.controller");
const aiTrasformation_validation_1 = require("./aiTrasformation.validation");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// Uploads: big banner image (img) + one image per strategy card
// (strategyImg0, strategyImg1, ...). The number is the card's position.
const aiUploads = cloudinary_1.upload.fields([
    { name: "img", maxCount: 1 },
    ...Array.from({ length: aiTrasformation_validation_1.MAX_STRATEGIES }, (_, i) => ({
        name: `strategyImg${i}`,
        maxCount: 1,
    })),
]);
// section (title, highlightText, subTitle)
router.post("/", aiTrasformation_controller_1.createSection); // admin only
router.get("/", aiTrasformation_controller_1.getAITrasformation); // public (section + its items)
router.put("/", aiTrasformation_controller_1.updateSection); // admin only
// items inside the section
router.post("/trasformation", aiUploads, aiTrasformation_controller_1.createTrasformation); // admin only
router.get("/trasformation/:trasformationId", aiTrasformation_controller_1.getTrasformationById); // public
router.put("/trasformation/:trasformationId", aiUploads, aiTrasformation_controller_1.updateTrasformation); // admin only
router.delete("/trasformation/:trasformationId", aiTrasformation_controller_1.deleteTrasformation); // admin only
exports.aiTrasformationRouter = router;
