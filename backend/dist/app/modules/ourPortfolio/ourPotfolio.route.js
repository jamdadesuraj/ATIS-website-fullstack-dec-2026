"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.portfolioRouter = void 0;
const express_1 = __importDefault(require("express"));
const ourPotfolio_controller_1 = require("./ourPotfolio.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// One image per project card (field name: "img")
const imgUpload = cloudinary_1.upload.single("img");
// Section (text only; upload.none() parses multipart text fields)
router.post("/", cloudinary_1.upload.none(), ourPotfolio_controller_1.createPortfolio);
router.get("/", ourPotfolio_controller_1.getAllPortfolio);
router.get("/:id", ourPotfolio_controller_1.portfolioById);
router.put("/:id", cloudinary_1.upload.none(), ourPotfolio_controller_1.updatePortfolioById);
router.delete("/:id", ourPotfolio_controller_1.deletePortfolioById);
// Project cards
router.post("/:id/items", imgUpload, ourPotfolio_controller_1.addPortfolioItem);
router.patch("/:id/items/:itemId", imgUpload, ourPotfolio_controller_1.updatePortfolioItem);
router.delete("/:id/items/:itemId", ourPotfolio_controller_1.deletePortfolioItem);
exports.portfolioRouter = router;
