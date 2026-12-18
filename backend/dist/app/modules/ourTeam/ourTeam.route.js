"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ourTeamRouter = void 0;
const express_1 = __importDefault(require("express"));
const ourTeam_controller_1 = require("./ourTeam.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// One image (field name: "img")
const imgUpload = cloudinary_1.upload.single("img");
// Section (text only)
router.post("/", cloudinary_1.upload.none(), ourTeam_controller_1.createTeam);
router.get("/", ourTeam_controller_1.getAllTeam);
router.get("/:id", ourTeam_controller_1.teamById);
router.put("/:id", cloudinary_1.upload.none(), ourTeam_controller_1.updateTeamById);
router.delete("/:id", ourTeam_controller_1.deleteTeamById);
// Individual members
router.post("/:id/members", imgUpload, ourTeam_controller_1.addMember);
router.patch("/:id/members/:memberId", imgUpload, ourTeam_controller_1.updateMember);
router.delete("/:id/members/:memberId", ourTeam_controller_1.deleteMember);
exports.ourTeamRouter = router;
