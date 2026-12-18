"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.careerBenefitsRouter = void 0;
const express_1 = __importDefault(require("express"));
const careerBenifits_controller_1 = require("./careerBenifits.controller");
const router = express_1.default.Router();
router.post("/", careerBenifits_controller_1.createCareerBenefits);
router.get("/", careerBenifits_controller_1.getAllCareerBenefits);
router.get("/:id", careerBenifits_controller_1.getCareerBenefitsById);
router.put("/:id", careerBenifits_controller_1.updateCareerBenefits);
router.delete("/:id", careerBenifits_controller_1.deleteCareerBenefits);
exports.careerBenefitsRouter = router;
