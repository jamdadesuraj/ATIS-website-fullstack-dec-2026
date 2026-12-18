"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ourClientsRouter = void 0;
const express_1 = __importDefault(require("express"));
const ourClients_controller_1 = require("./ourClients.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// Many logos at once (field name: "logos")
const logosUpload = cloudinary_1.upload.array("logos", 12);
// One logo (field name: "logo")
const logoUpload = cloudinary_1.upload.single("logo");
// Section
router.post("/", logosUpload, ourClients_controller_1.createOurClients);
router.get("/", ourClients_controller_1.getAllOurClients);
router.get("/:id", ourClients_controller_1.ourClientsById);
router.put("/:id", cloudinary_1.upload.none(), ourClients_controller_1.updateOurClientsById); // text only
router.delete("/:id", ourClients_controller_1.deleteOurClientsById);
// Individual client logos
router.post("/:id/clients", logosUpload, ourClients_controller_1.addClients);
router.patch("/:id/clients/:clientId", logoUpload, ourClients_controller_1.updateClient);
router.delete("/:id/clients/:clientId", ourClients_controller_1.deleteClient);
exports.ourClientsRouter = router;
