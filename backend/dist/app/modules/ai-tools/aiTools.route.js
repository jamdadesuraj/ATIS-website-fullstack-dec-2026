"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiToolsRouter = void 0;
const express_1 = __importDefault(require("express"));
const aiTools_controller_1 = require("./aiTools.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// Many logos at once (field name: "logos")
const logosUpload = cloudinary_1.upload.array("logos", 12);
// One logo (field name: "logo")
const logoUpload = cloudinary_1.upload.single("logo");
// Section
router.post("/", logosUpload, aiTools_controller_1.createAiTools);
router.get("/", aiTools_controller_1.getAllAiTools);
router.get("/:id", aiTools_controller_1.aiToolsById);
router.put("/:id", cloudinary_1.upload.none(), aiTools_controller_1.updateAiToolsById); // text only
router.delete("/:id", aiTools_controller_1.deleteAiToolsById);
// Individual tools (logo cards)
router.post("/:id/tools", logosUpload, aiTools_controller_1.addAiTools);
router.patch("/:id/tools/:toolId", logoUpload, aiTools_controller_1.updateAiTool);
router.delete("/:id/tools/:toolId", aiTools_controller_1.deleteAiTool);
exports.aiToolsRouter = router;
