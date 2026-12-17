import express, { NextFunction, Request, Response } from "express";
import multer from "multer";

import { appError } from "../../errors/appError";

import {
  createApplication,
  deleteApplication,
  getAllApplications,
  getApplicationById,
} from "./careerForm.controller";

const resumeMulter = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/\.(pdf|docx?)$/i.test(file.originalname)) return cb(null, true);
    cb(new appError("Resume must be a PDF, DOC or DOCX file", 400));
  },
}).single("resume");

// turns multer errors into 400 responses
const uploadResume = (req: Request, res: Response, next: NextFunction) => {
  resumeMulter(req, res, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Resume must be 5 MB or smaller"
          : error.message;
      return next(new appError(message, 400));
    }
    next(error);
  });
};

const router = express.Router();

router.post("/", uploadResume, createApplication); // public

// TODO: add your admin auth middleware to these three routes
router.get("/", getAllApplications);
router.get("/:id", getApplicationById);
router.delete("/:id", deleteApplication);

export const careerApplicationRouter = router;
