"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.workProcessRouter = void 0;
const express_1 = __importDefault(require("express"));
const workProcess_controller_1 = require("./workProcess.controller");
const router = express_1.default.Router();
router.post("/", workProcess_controller_1.createWorkProcess);
router.get("/", workProcess_controller_1.getAllWorkProcess);
router.get("/:id", workProcess_controller_1.getWorkProcessById);
router.put("/:id", workProcess_controller_1.updateWorkProcess);
router.delete("/:id", workProcess_controller_1.deleteWorkProcess);
exports.workProcessRouter = router;
