"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.introVideoRouter = void 0;
const express_1 = __importDefault(require("express"));
const introVideo_controller_1 = require("./introVideo.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// One optional upload: the background video (field name: "bgVideo")
const videoUpload = cloudinary_1.upload.single("bgVideo");
router.post("/", videoUpload, introVideo_controller_1.createIntroVideo);
router.get("/", introVideo_controller_1.getAllIntroVideo);
router.get("/:id", introVideo_controller_1.introVideoById);
router.put("/:id", videoUpload, introVideo_controller_1.updateIntroVideoById);
router.delete("/:id", introVideo_controller_1.deleteIntroVideoById);
exports.introVideoRouter = router;
