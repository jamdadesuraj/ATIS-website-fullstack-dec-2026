import express from "express";
import {
  createAiTools,
  getAllAiTools,
  aiToolsById,
  updateAiToolsById,
  deleteAiToolsById,
  addAiTools,
  updateAiTool,
  deleteAiTool,
} from "./aiTools.controller";
import { upload } from "../../config/cloudinary";
const router = express.Router();

// Many logos at once (field name: "logos")
const logosUpload = upload.array("logos", 12);
// One logo (field name: "logo")
const logoUpload = upload.single("logo");

// Section
router.post("/", logosUpload, createAiTools);
router.get("/", getAllAiTools);
router.get("/:id", aiToolsById);
router.put("/:id", upload.none(), updateAiToolsById); // text only
router.delete("/:id", deleteAiToolsById);

// Individual tools (logo cards)
router.post("/:id/tools", logosUpload, addAiTools);
router.patch("/:id/tools/:toolId", logoUpload, updateAiTool);
router.delete("/:id/tools/:toolId", deleteAiTool);

export const aiToolsRouter = router;
