import express from "express";
import {
  createOurClients,
  getAllOurClients,
  ourClientsById,
  updateOurClientsById,
  deleteOurClientsById,
  addClients,
  updateClient,
  deleteClient,
} from "./ourClients.controller";
import { upload } from "../../config/cloudinary";
const router = express.Router();

// Many logos at once (field name: "logos")
const logosUpload = upload.array("logos", 12);
// One logo (field name: "logo")
const logoUpload = upload.single("logo");

// Section
router.post("/", logosUpload, createOurClients);
router.get("/", getAllOurClients);
router.get("/:id", ourClientsById);
router.put("/:id", upload.none(), updateOurClientsById); // text only
router.delete("/:id", deleteOurClientsById);

// Individual client logos
router.post("/:id/clients", logosUpload, addClients);
router.patch("/:id/clients/:clientId", logoUpload, updateClient);
router.delete("/:id/clients/:clientId", deleteClient);

export const ourClientsRouter = router;
