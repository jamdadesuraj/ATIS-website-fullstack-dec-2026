import express from "express";
import {
  createBlogList,
  getAllBlogList,
  blogListById,
  updateBlogListById,
  deleteBlogListById,
  getBlogPost,
  addBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from "./blog.controller";
import { upload } from "../../config/cloudinary";
const router = express.Router();

// One image per blog post (field name: "img")
const imgUpload = upload.single("img");

// Section (text only; upload.none() parses multipart text fields)
router.post("/", upload.none(), createBlogList);
router.get("/", getAllBlogList);
router.get("/:id", blogListById);
router.put("/:id", upload.none(), updateBlogListById);
router.delete("/:id", deleteBlogListById);

// Blog posts
router.get("/:id/blogs/:blogId", getBlogPost);
router.post("/:id/blogs", imgUpload, addBlogPost);
router.patch("/:id/blogs/:blogId", imgUpload, updateBlogPost);
router.delete("/:id/blogs/:blogId", deleteBlogPost);

export const blogsRouter = router;
