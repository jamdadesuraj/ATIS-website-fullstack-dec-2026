"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.leadershipRouter = void 0;
const express_1 = __importDefault(require("express"));
const leadership_controller_1 = require("./leadership.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// One image (field name: "img")
const imgUpload = cloudinary_1.upload.single("img");
// Section (text only)
router.post("/", cloudinary_1.upload.none(), leadership_controller_1.createLeadership);
router.get("/", leadership_controller_1.getAllLeadership);
router.get("/:id", leadership_controller_1.leadershipById);
router.put("/:id", cloudinary_1.upload.none(), leadership_controller_1.updateLeadershipById);
router.delete("/:id", leadership_controller_1.deleteLeadershipById);
// Individual leaders
router.post("/:id/leaders", imgUpload, leadership_controller_1.addLeader);
router.patch("/:id/leaders/:leaderId", imgUpload, leadership_controller_1.updateLeader);
router.delete("/:id/leaders/:leaderId", leadership_controller_1.deleteLeader);
exports.leadershipRouter = router;
