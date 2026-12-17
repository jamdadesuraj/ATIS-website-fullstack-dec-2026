/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { Blog } from "./blog.model";
import { appError } from "../../errors/appError";
import {
  blogListSchema,
  blogListUpdateSchema,
  blogSchema,
  blogUpdateSchema,
} from "./blog.validation";
import { cloudinary } from "../../config/cloudinary";

// { en, ar } fields of the section
const SECTION_FIELDS = ["title", "highlightText", "subTitle"] as const;
// { en, ar } fields of one blog post
const BLOG_FIELDS = [
  "category",
  "title",
  "shortDesc",
  "desc",
  "readTime",
  "author",
  "blockquote",
] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [
  "title",
  "highlightText",
  "subTitle",
  "category",
  "shortDesc",
  "desc",
  "readTime",
  "author",
  "blockquote",
] as const;

// "https://res.cloudinary.com/x/image/upload/v123/folder/abc.png" -> "folder/abc"
const getPublicIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
  return match ? match[1] : null;
};

const getResourceTypeFromUrl = (url: string): "image" | "video" =>
  url.includes("/video/upload/") ? "video" : "image";

const deleteCloudinaryMedia = async (url?: string) => {
  if (!url) return;
  try {
    const publicId = getPublicIdFromUrl(url);
    if (publicId) {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: getResourceTypeFromUrl(url),
      });
    }
  } catch (err) {
    console.error("Cloudinary media deletion failed:", err);
  }
};

// Delete the file uploaded in this request (used on errors / early exits)
const deleteUploadedFile = async (req: Request) => {
  await deleteCloudinaryMedia(req.file?.path);
};

// multipart/form-data sends objects as JSON strings -> parse them safely
const parseJson = (value: unknown) => {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const parseBody = (body: Record<string, any>) => {
  const out: Record<string, any> = { ...body };
  for (const field of JSON_FIELDS) {
    if (out[field] !== undefined) out[field] = parseJson(out[field]);
  }
  return out;
};

const pickLang = (value: any, lang: "en" | "ar") =>
  value?.[lang] ?? value?.en ?? "";

// localize one blog post: { en, ar } -> plain strings
const localizeBlog = (blog: any, lang: "en" | "ar") => {
  const item = { ...blog };
  for (const field of BLOG_FIELDS) {
    item[field] = pickLang(blog[field], lang);
  }
  return item;
};

// ?lang=en|ar -> plain strings instead of { en, ar }
// ?blogStatus=active|inactive -> only return posts with that status
const localizeBlogList = (doc: any, lang?: string, blogStatus?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;

  if (blogStatus === "active" || blogStatus === "inactive") {
    obj.blogList = (obj.blogList ?? []).filter(
      (b: any) => (b.status ?? "active") === blogStatus,
    );
  }

  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of SECTION_FIELDS) {
    obj[field] = pickLang(obj[field], lang);
  }

  obj.blogList = (obj.blogList ?? []).map((b: any) => localizeBlog(b, lang));

  return obj;
};

// ---------- Section (title / highlight / subtitle) ----------

export const createBlogList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = blogListSchema.parse({
      title,
      highlightText,
      subTitle,
    });

    const existing = await Blog.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existing) {
      return next(new appError("Blog section already exists", 400));
    }

    const blogList = await Blog.create(validatedData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Blog section created successfully",
      data: blogList,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBlogList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const blogStatus = req.query.blogStatus as string | undefined;

    const list = await Blog.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0 ? "Blogs retrieved successfully" : "No blogs found",
      data: list.map((d) => localizeBlogList(d, lang, blogStatus)),
    });
  } catch (error) {
    next(error);
  }
};

export const blogListById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const blogList = await Blog.findById(req.params.id);

    if (!blogList) {
      return next(new appError("Blog section not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Blogs retrieved successfully",
      data: localizeBlogList(
        blogList,
        req.query.lang as string | undefined,
        req.query.blogStatus as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

// Updates only the section text (title / highlightText / subTitle)
export const updateBlogListById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = blogListUpdateSchema.parse({
      title,
      highlightText,
      subTitle,
    });

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of SECTION_FIELDS) {
      const value = validatedData[field];
      if (!value) continue;
      (Object.keys(value) as ("en" | "ar")[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`${field}.${lang}`] = value[lang];
        }
      });
    }

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Blog.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Blog section not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Blog section updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBlogListById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const blogList = await Blog.findByIdAndDelete(req.params.id);

    if (!blogList) {
      return next(new appError("Blog section not found", 404));
    }

    // remove every blog image of this section from Cloudinary
    await Promise.all(
      (blogList.blogList ?? []).map((b) => deleteCloudinaryMedia(b.img)),
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Blog section deleted successfully",
      data: blogList,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- One blog post ----------

// GET /:id/blogs/:blogId  (for the blog details page, supports ?lang=en|ar)
export const getBlogPost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, blogId } = req.params;
    const lang = req.query.lang as string | undefined;

    const doc = await Blog.findOne({ _id: id, "blogList._id": blogId });
    if (!doc) {
      return next(new appError("Blog not found", 404));
    }

    const obj = doc.toJSON() as any;
    const post = (obj.blogList ?? []).find(
      (b: any) => String(b._id) === blogId,
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Blog retrieved successfully",
      data: lang === "en" || lang === "ar" ? localizeBlog(post, lang) : post,
    });
  } catch (error) {
    next(error);
  }
};

// POST /:id/blogs  (field: img, + all blog fields)
export const addBlogPost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.file) {
      return next(new appError("Image is required", 400));
    }

    const body = parseBody(req.body);

    const validatedData = blogSchema.parse({
      category: body.category,
      title: body.title,
      shortDesc: body.shortDesc,
      desc: body.desc,
      readTime: body.readTime,
      author: body.author,
      blockquote: body.blockquote,
      status: body.status,
    });

    const updated = await Blog.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          blogList: {
            ...validatedData,
            img: req.file.path,
            status: validatedData.status ?? "active",
          },
        },
      },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFile(req);
      return next(new appError("Blog section not found", 404));
    }

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Blog added successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFile(req);
    next(error);
  }
};

// PATCH /:id/blogs/:blogId  (any of the blog fields, img, status)
export const updateBlogPost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, blogId } = req.params;

    const existing = await Blog.findOne({ _id: id, "blogList._id": blogId });
    if (!existing) {
      await deleteUploadedFile(req);
      return next(new appError("Blog not found", 404));
    }

    const oldImg = (existing.blogList as any[]).find(
      (b) => String(b._id) === blogId,
    )?.img;

    const body = parseBody(req.body);
    const newImg = req.file?.path;

    const validatedData = blogUpdateSchema.parse({
      category: body.category,
      title: body.title,
      shortDesc: body.shortDesc,
      desc: body.desc,
      readTime: body.readTime,
      author: body.author,
      blockquote: body.blockquote,
      status: body.status,
      ...(newImg && { img: newImg }),
    });

    const $set: Record<string, unknown> = {};
    for (const field of BLOG_FIELDS) {
      const value = validatedData[field];
      if (!value) continue;
      (Object.keys(value) as ("en" | "ar")[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`blogList.$.${field}.${lang}`] = value[lang];
        }
      });
    }
    if (validatedData.img) $set["blogList.$.img"] = validatedData.img;
    if (validatedData.status) $set["blogList.$.status"] = validatedData.status;

    if (Object.keys($set).length === 0) {
      await deleteUploadedFile(req);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Blog.findOneAndUpdate(
      { _id: id, "blogList._id": blogId },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFile(req);
      return next(new appError("Blog not found", 404));
    }

    // Delete old image only after a successful DB update
    if (newImg && oldImg) await deleteCloudinaryMedia(oldImg);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Blog updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFile(req);
    next(error);
  }
};

// DELETE /:id/blogs/:blogId
export const deleteBlogPost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, blogId } = req.params;

    const existing = await Blog.findOne({ _id: id, "blogList._id": blogId });
    if (!existing) {
      return next(new appError("Blog not found", 404));
    }

    const img = (existing.blogList as any[]).find(
      (b) => String(b._id) === blogId,
    )?.img;

    const updated = await Blog.findByIdAndUpdate(
      id,
      { $pull: { blogList: { _id: blogId } } },
      { new: true },
    );

    await deleteCloudinaryMedia(img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Blog deleted successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
