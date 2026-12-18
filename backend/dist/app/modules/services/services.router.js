"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.servicesRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const services_interface_1 = require("./services.interface");
const services_controller_1 = require("./services.controller");
const router = express_1.default.Router();
const imagesUpload = cloudinary_1.upload.fields([
    { name: "img", maxCount: 1 },
    { name: "strategyImages", maxCount: services_interface_1.MAX_IMAGES },
]);
// section (title, highlightText, subTitle)
router.post("/", services_controller_1.createSection); // admin only
router.get("/", services_controller_1.getServices); // public (section + its services)
router.put("/", services_controller_1.updateSection); // admin only
// service items inside the section
router.post("/service", imagesUpload, services_controller_1.createService); // admin only
router.get("/service/:serviceId", services_controller_1.getServiceById); // public
router.put("/service/:serviceId", imagesUpload, services_controller_1.updateService); // admin only
router.delete("/service/:serviceId", services_controller_1.deleteService); // admin only
exports.servicesRouter = router;
