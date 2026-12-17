import express from "express";

import {
  createWorkProcess,
  deleteWorkProcess,
  getAllWorkProcess,
  getWorkProcessById,
  updateWorkProcess,
} from "./workProcess.controller";

const router = express.Router();

router.post("/", createWorkProcess);
router.get("/", getAllWorkProcess);
router.get("/:id", getWorkProcessById);
router.put("/:id", updateWorkProcess);
router.delete("/:id", deleteWorkProcess);

export const workProcessRouter = router;
