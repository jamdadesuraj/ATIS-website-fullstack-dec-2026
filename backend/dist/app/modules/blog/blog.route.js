"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.blogsRouter = void 0;
const express_1 = __importDefault(require("express"));
const blog_controller_1 = require("./blog.controller");
const cloudinary_1 = require("../../config/cloudinary");
const router = express_1.default.Router();
// One image per blog post (field name: "img")
const imgUpload = cloudinary_1.upload.single("img");
// Section (text only; upload.none() parses multipart text fields)
router.post("/", cloudinary_1.upload.none(), blog_controller_1.createBlogList);
router.get("/", blog_controller_1.getAllBlogList);
router.get("/:id", blog_controller_1.blogListById);
router.put("/:id", cloudinary_1.upload.none(), blog_controller_1.updateBlogListById);
router.delete("/:id", blog_controller_1.deleteBlogListById);
// Blog posts
router.get("/:id/blogs/:blogId", blog_controller_1.getBlogPost);
router.post("/:id/blogs", imgUpload, blog_controller_1.addBlogPost);
router.patch("/:id/blogs/:blogId", imgUpload, blog_controller_1.updateBlogPost);
router.delete("/:id/blogs/:blogId", blog_controller_1.deleteBlogPost);
exports.blogsRouter = router;
