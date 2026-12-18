"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteBlogPost = exports.updateBlogPost = exports.addBlogPost = exports.getBlogPost = exports.deleteBlogListById = exports.updateBlogListById = exports.blogListById = exports.getAllBlogList = exports.createBlogList = void 0;
const blog_model_1 = require("./blog.model");
const appError_1 = require("../../errors/appError");
const blog_validation_1 = require("./blog.validation");
const cloudinary_1 = require("../../config/cloudinary");
// { en, ar } fields of the section
const SECTION_FIELDS = ["title", "highlightText", "subTitle"];
// { en, ar } fields of one blog post
const BLOG_FIELDS = [
    "category",
    "title",
    "shortDesc",
    "desc",
    "readTime",
    "author",
    "blockquote",
];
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
];
// "https://res.cloudinary.com/x/image/upload/v123/folder/abc.png" -> "folder/abc"
const getPublicIdFromUrl = (url) => {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
    return match ? match[1] : null;
};
const getResourceTypeFromUrl = (url) => url.includes("/video/upload/") ? "video" : "image";
const deleteCloudinaryMedia = (url) => __awaiter(void 0, void 0, void 0, function* () {
    if (!url)
        return;
    try {
        const publicId = getPublicIdFromUrl(url);
        if (publicId) {
            yield cloudinary_1.cloudinary.uploader.destroy(publicId, {
                resource_type: getResourceTypeFromUrl(url),
            });
        }
    }
    catch (err) {
        console.error("Cloudinary media deletion failed:", err);
    }
});
// Delete the file uploaded in this request (used on errors / early exits)
const deleteUploadedFile = (req) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    yield deleteCloudinaryMedia((_a = req.file) === null || _a === void 0 ? void 0 : _a.path);
});
// multipart/form-data sends objects as JSON strings -> parse them safely
const parseJson = (value) => {
    if (typeof value !== "string")
        return value;
    try {
        return JSON.parse(value);
    }
    catch (_a) {
        return value;
    }
};
const parseBody = (body) => {
    const out = Object.assign({}, body);
    for (const field of JSON_FIELDS) {
        if (out[field] !== undefined)
            out[field] = parseJson(out[field]);
    }
    return out;
};
const pickLang = (value, lang) => { var _a, _b; return (_b = (_a = value === null || value === void 0 ? void 0 : value[lang]) !== null && _a !== void 0 ? _a : value === null || value === void 0 ? void 0 : value.en) !== null && _b !== void 0 ? _b : ""; };
// localize one blog post: { en, ar } -> plain strings
const localizeBlog = (blog, lang) => {
    const item = Object.assign({}, blog);
    for (const field of BLOG_FIELDS) {
        item[field] = pickLang(blog[field], lang);
    }
    return item;
};
// ?lang=en|ar -> plain strings instead of { en, ar }
// ?blogStatus=active|inactive -> only return posts with that status
const localizeBlogList = (doc, lang, blogStatus) => {
    var _a, _b;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (blogStatus === "active" || blogStatus === "inactive") {
        obj.blogList = ((_a = obj.blogList) !== null && _a !== void 0 ? _a : []).filter((b) => { var _a; return ((_a = b.status) !== null && _a !== void 0 ? _a : "active") === blogStatus; });
    }
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of SECTION_FIELDS) {
        obj[field] = pickLang(obj[field], lang);
    }
    obj.blogList = ((_b = obj.blogList) !== null && _b !== void 0 ? _b : []).map((b) => localizeBlog(b, lang));
    return obj;
};
// ---------- Section (title / highlight / subtitle) ----------
const createBlogList = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = blog_validation_1.blogListSchema.parse({
            title,
            highlightText,
            subTitle,
        });
        const existing = yield blog_model_1.Blog.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existing) {
            return next(new appError_1.appError("Blog section already exists", 400));
        }
        const blogList = yield blog_model_1.Blog.create(validatedData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Blog section created successfully",
            data: blogList,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createBlogList = createBlogList;
const getAllBlogList = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const blogStatus = req.query.blogStatus;
        const list = yield blog_model_1.Blog.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0 ? "Blogs retrieved successfully" : "No blogs found",
            data: list.map((d) => localizeBlogList(d, lang, blogStatus)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllBlogList = getAllBlogList;
const blogListById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const blogList = yield blog_model_1.Blog.findById(req.params.id);
        if (!blogList) {
            return next(new appError_1.appError("Blog section not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Blogs retrieved successfully",
            data: localizeBlogList(blogList, req.query.lang, req.query.blogStatus),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.blogListById = blogListById;
// Updates only the section text (title / highlightText / subTitle)
const updateBlogListById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = blog_validation_1.blogListUpdateSchema.parse({
            title,
            highlightText,
            subTitle,
        });
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of SECTION_FIELDS) {
            const value = validatedData[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    $set[`${field}.${lang}`] = value[lang];
                }
            });
        }
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield blog_model_1.Blog.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Blog section not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Blog section updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateBlogListById = updateBlogListById;
const deleteBlogListById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const blogList = yield blog_model_1.Blog.findByIdAndDelete(req.params.id);
        if (!blogList) {
            return next(new appError_1.appError("Blog section not found", 404));
        }
        // remove every blog image of this section from Cloudinary
        yield Promise.all(((_a = blogList.blogList) !== null && _a !== void 0 ? _a : []).map((b) => deleteCloudinaryMedia(b.img)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Blog section deleted successfully",
            data: blogList,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteBlogListById = deleteBlogListById;
// ---------- One blog post ----------
// GET /:id/blogs/:blogId  (for the blog details page, supports ?lang=en|ar)
const getBlogPost = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, blogId } = req.params;
        const lang = req.query.lang;
        const doc = yield blog_model_1.Blog.findOne({ _id: id, "blogList._id": blogId });
        if (!doc) {
            return next(new appError_1.appError("Blog not found", 404));
        }
        const obj = doc.toJSON();
        const post = ((_a = obj.blogList) !== null && _a !== void 0 ? _a : []).find((b) => String(b._id) === blogId);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Blog retrieved successfully",
            data: lang === "en" || lang === "ar" ? localizeBlog(post, lang) : post,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getBlogPost = getBlogPost;
// POST /:id/blogs  (field: img, + all blog fields)
const addBlogPost = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        if (!req.file) {
            return next(new appError_1.appError("Image is required", 400));
        }
        const body = parseBody(req.body);
        const validatedData = blog_validation_1.blogSchema.parse({
            category: body.category,
            title: body.title,
            shortDesc: body.shortDesc,
            desc: body.desc,
            readTime: body.readTime,
            author: body.author,
            blockquote: body.blockquote,
            status: body.status,
        });
        const updated = yield blog_model_1.Blog.findByIdAndUpdate(req.params.id, {
            $push: {
                blogList: Object.assign(Object.assign({}, validatedData), { img: req.file.path, status: (_a = validatedData.status) !== null && _a !== void 0 ? _a : "active" }),
            },
        }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("Blog section not found", 404));
        }
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Blog added successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFile(req);
        next(error);
    }
});
exports.addBlogPost = addBlogPost;
// PATCH /:id/blogs/:blogId  (any of the blog fields, img, status)
const updateBlogPost = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { id, blogId } = req.params;
        const existing = yield blog_model_1.Blog.findOne({ _id: id, "blogList._id": blogId });
        if (!existing) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("Blog not found", 404));
        }
        const oldImg = (_a = existing.blogList.find((b) => String(b._id) === blogId)) === null || _a === void 0 ? void 0 : _a.img;
        const body = parseBody(req.body);
        const newImg = (_b = req.file) === null || _b === void 0 ? void 0 : _b.path;
        const validatedData = blog_validation_1.blogUpdateSchema.parse(Object.assign({ category: body.category, title: body.title, shortDesc: body.shortDesc, desc: body.desc, readTime: body.readTime, author: body.author, blockquote: body.blockquote, status: body.status }, (newImg && { img: newImg })));
        const $set = {};
        for (const field of BLOG_FIELDS) {
            const value = validatedData[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    $set[`blogList.$.${field}.${lang}`] = value[lang];
                }
            });
        }
        if (validatedData.img)
            $set["blogList.$.img"] = validatedData.img;
        if (validatedData.status)
            $set["blogList.$.status"] = validatedData.status;
        if (Object.keys($set).length === 0) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield blog_model_1.Blog.findOneAndUpdate({ _id: id, "blogList._id": blogId }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("Blog not found", 404));
        }
        // Delete old image only after a successful DB update
        if (newImg && oldImg)
            yield deleteCloudinaryMedia(oldImg);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Blog updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFile(req);
        next(error);
    }
});
exports.updateBlogPost = updateBlogPost;
// DELETE /:id/blogs/:blogId
const deleteBlogPost = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, blogId } = req.params;
        const existing = yield blog_model_1.Blog.findOne({ _id: id, "blogList._id": blogId });
        if (!existing) {
            return next(new appError_1.appError("Blog not found", 404));
        }
        const img = (_a = existing.blogList.find((b) => String(b._id) === blogId)) === null || _a === void 0 ? void 0 : _a.img;
        const updated = yield blog_model_1.Blog.findByIdAndUpdate(id, { $pull: { blogList: { _id: blogId } } }, { new: true });
        yield deleteCloudinaryMedia(img);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Blog deleted successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteBlogPost = deleteBlogPost;
