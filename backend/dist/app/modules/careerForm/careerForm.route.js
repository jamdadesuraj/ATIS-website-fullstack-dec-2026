"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.careerApplicationRouter = void 0;
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const appError_1 = require("../../errors/appError");
const careerForm_controller_1 = require("./careerForm.controller");
const resumeMulter = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (/\.(pdf|docx?)$/i.test(file.originalname))
            return cb(null, true);
        cb(new appError_1.appError("Resume must be a PDF, DOC or DOCX file", 400));
    },
}).single("resume");
// turns multer errors into 400 responses
const uploadResume = (req, res, next) => {
    resumeMulter(req, res, (error) => {
        if (error instanceof multer_1.default.MulterError) {
            const message = error.code === "LIMIT_FILE_SIZE"
                ? "Resume must be 5 MB or smaller"
                : error.message;
            return next(new appError_1.appError(message, 400));
        }
        next(error);
    });
};
const router = express_1.default.Router();
router.post("/", uploadResume, careerForm_controller_1.createApplication); // public
// TODO: add your admin auth middleware to these three routes
router.get("/", careerForm_controller_1.getAllApplications);
router.get("/:id", careerForm_controller_1.getApplicationById);
router.delete("/:id", careerForm_controller_1.deleteApplication);
exports.careerApplicationRouter = router;
