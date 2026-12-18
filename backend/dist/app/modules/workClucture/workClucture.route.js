"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.workCultureRouter = void 0;
const express_1 = __importDefault(require("express"));
const workClucture_controller_1 = require("./workClucture.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// Many images at once (field name: "imgs")
const imgsUpload = cloudinary_1.upload.array("imgs", 12);
// One image (field name: "img")
const imgUpload = cloudinary_1.upload.single("img");
// Section
router.post("/", imgsUpload, workClucture_controller_1.createWorkCulture);
router.get("/", workClucture_controller_1.getAllWorkCulture);
router.get("/:id", workClucture_controller_1.workCultureById);
router.put("/:id", cloudinary_1.upload.none(), workClucture_controller_1.updateWorkCultureById); // text only
router.delete("/:id", workClucture_controller_1.deleteWorkCultureById);
// Individual images
router.post("/:id/images", imgsUpload, workClucture_controller_1.addWorkCultureImages);
router.patch("/:id/images/:imageId", imgUpload, workClucture_controller_1.updateWorkCultureImage);
router.delete("/:id/images/:imageId", workClucture_controller_1.deleteWorkCultureImage);
exports.workCultureRouter = router;
