"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seoPagesRouter = void 0;
const express_1 = __importDefault(require("express"));
const seoPages_controller_1 = require("./seoPages.controller");
const cloudinary_1 = require("../../config/cloudinary");
const seoPages_constants_1 = require("./seoPages.constants");
const router = express_1.default.Router();
const uploadFields = cloudinary_1.upload.fields(seoPages_constants_1.IMAGE_UPLOADS.map(({ name }) => ({ name, maxCount: 1 })));
router.post("/", uploadFields, seoPages_controller_1.createSeoPages); // admin only
router.get("/", seoPages_controller_1.getAllSeoPages); // public
router.get("/:id", seoPages_controller_1.getByIdSeoPages); // public
router.put("/:id", uploadFields, seoPages_controller_1.updateSeoPages); // admin only
router.delete("/:id", seoPages_controller_1.deleteSeoPages); // admin only
exports.seoPagesRouter = router;
