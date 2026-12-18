"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.awardsRouter = void 0;
const express_1 = __importDefault(require("express"));
const awards_controller_1 = require("./awards.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// No files in this module: upload.none() only parses multipart text fields
// (JSON bodies work too).
// Section
router.post("/", cloudinary_1.upload.none(), awards_controller_1.createAwards);
router.get("/", awards_controller_1.getAllAwards);
router.get("/:id", awards_controller_1.awardsById);
router.put("/:id", cloudinary_1.upload.none(), awards_controller_1.updateAwardsById); // section text only
router.delete("/:id", awards_controller_1.deleteAwardsById);
// Individual awards
router.post("/:id/awards", cloudinary_1.upload.none(), awards_controller_1.addAward);
router.patch("/:id/awards/:awardId", cloudinary_1.upload.none(), awards_controller_1.updateAward);
router.delete("/:id/awards/:awardId", awards_controller_1.deleteAward);
exports.awardsRouter = router;
