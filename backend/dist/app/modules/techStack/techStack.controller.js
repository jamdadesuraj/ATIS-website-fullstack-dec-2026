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
exports.deleteCategory = exports.updateCategory = exports.addCategory = exports.deleteTechStackById = exports.updateTechStackById = exports.techStackById = exports.getAllTechStack = exports.createTechStack = void 0;
const techStack_model_1 = require("./techStack.model");
const appError_1 = require("../../errors/appError");
const techStack_validation_1 = require("./techStack.validation");
const cloudinary_1 = require("../../config/cloudinary");
// { en, ar } fields of the section
const SECTION_FIELDS = ["title", "highlightText", "subTitle"];
// { en, ar } fields of one technology card
const CATEGORY_FIELDS = ["title", "subTitle"];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = ["title", "highlightText", "subTitle"];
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
const deleteUploadedFiles = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const list = [];
    if (Array.isArray(req.files))
        list.push(...req.files);
    if (req.file)
        list.push(req.file);
    yield Promise.all(list.map((f) => deleteCloudinaryMedia(f.path)));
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
// ?lang=en|ar -> plain strings instead of { en, ar }
// ?categoryStatus=active|inactive -> only return cards with that status
const localizeTechStack = (doc, lang, categoryStatus) => {
    var _a, _b, _c, _d, _e, _f;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (categoryStatus === "active" || categoryStatus === "inactive") {
        obj.category = ((_a = obj.category) !== null && _a !== void 0 ? _a : []).filter((c) => { var _a; return ((_a = c.status) !== null && _a !== void 0 ? _a : "active") === categoryStatus; });
    }
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of SECTION_FIELDS) {
        obj[field] = (_e = (_c = (_b = obj[field]) === null || _b === void 0 ? void 0 : _b[lang]) !== null && _c !== void 0 ? _c : (_d = obj[field]) === null || _d === void 0 ? void 0 : _d.en) !== null && _e !== void 0 ? _e : "";
    }
    obj.category = ((_f = obj.category) !== null && _f !== void 0 ? _f : []).map((c) => {
        var _a, _b, _c, _d;
        const item = Object.assign({}, c);
        for (const field of CATEGORY_FIELDS) {
            item[field] = (_d = (_b = (_a = c[field]) === null || _a === void 0 ? void 0 : _a[lang]) !== null && _b !== void 0 ? _b : (_c = c[field]) === null || _c === void 0 ? void 0 : _c.en) !== null && _d !== void 0 ? _d : "";
        }
        return item;
    });
    return obj;
};
// ---------- Section (title / highlight / subtitle) ----------
const createTechStack = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = techStack_validation_1.techStackSchema.parse({
            title,
            highlightText,
            subTitle,
        });
        const existing = yield techStack_model_1.TechStack.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existing) {
            return next(new appError_1.appError("Tech Stack section already exists", 400));
        }
        const techStack = yield techStack_model_1.TechStack.create(validatedData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Tech Stack created successfully",
            data: techStack,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createTechStack = createTechStack;
const getAllTechStack = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const categoryStatus = req.query.categoryStatus;
        const list = yield techStack_model_1.TechStack.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0
                ? "Tech Stack retrieved successfully"
                : "No Tech Stack found",
            data: list.map((d) => localizeTechStack(d, lang, categoryStatus)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllTechStack = getAllTechStack;
const techStackById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const techStack = yield techStack_model_1.TechStack.findById(req.params.id);
        if (!techStack) {
            return next(new appError_1.appError("Tech Stack not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Tech Stack retrieved successfully",
            data: localizeTechStack(techStack, req.query.lang, req.query.categoryStatus),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.techStackById = techStackById;
// Updates only the section text (title / highlightText / subTitle)
const updateTechStackById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = techStack_validation_1.techStackUpdateSchema.parse({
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
        const updated = yield techStack_model_1.TechStack.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Tech Stack not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Tech Stack updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateTechStackById = updateTechStackById;
const deleteTechStackById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const techStack = yield techStack_model_1.TechStack.findByIdAndDelete(req.params.id);
        if (!techStack) {
            return next(new appError_1.appError("Tech Stack not found", 404));
        }
        // remove every logo of this section from Cloudinary
        yield Promise.all(((_a = techStack.category) !== null && _a !== void 0 ? _a : []).map((c) => deleteCloudinaryMedia(c.logo)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Tech Stack deleted successfully",
            data: techStack,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteTechStackById = deleteTechStackById;
// ---------- One technology card ----------
// POST /:id/category  (field: logo, + title / subTitle / status)
const addCategory = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        if (!req.file) {
            return next(new appError_1.appError("Logo is required", 400));
        }
        const { title, subTitle } = parseBody(req.body);
        const validatedData = techStack_validation_1.categorySchema.parse({
            title,
            subTitle,
            status: req.body.status,
        });
        const updated = yield techStack_model_1.TechStack.findByIdAndUpdate(req.params.id, {
            $push: {
                category: {
                    logo: req.file.path,
                    title: validatedData.title,
                    subTitle: validatedData.subTitle,
                    status: (_a = validatedData.status) !== null && _a !== void 0 ? _a : "active",
                },
            },
        }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Tech Stack not found", 404));
        }
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Technology added successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.addCategory = addCategory;
// PATCH /:id/category/:categoryId  (any of: logo, title, subTitle, status)
const updateCategory = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { id, categoryId } = req.params;
        const existing = yield techStack_model_1.TechStack.findOne({
            _id: id,
            "category._id": categoryId,
        });
        if (!existing) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Technology not found", 404));
        }
        const oldLogo = (_a = existing.category.find((c) => String(c._id) === categoryId)) === null || _a === void 0 ? void 0 : _a.logo;
        const { title, subTitle } = parseBody(req.body);
        const newLogo = (_b = req.file) === null || _b === void 0 ? void 0 : _b.path;
        const validatedData = techStack_validation_1.categoryUpdateSchema.parse(Object.assign({ title,
            subTitle, status: req.body.status }, (newLogo && { logo: newLogo })));
        const $set = {};
        for (const field of CATEGORY_FIELDS) {
            const value = validatedData[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    $set[`category.$.${field}.${lang}`] = value[lang];
                }
            });
        }
        if (validatedData.logo)
            $set["category.$.logo"] = validatedData.logo;
        if (validatedData.status)
            $set["category.$.status"] = validatedData.status;
        if (Object.keys($set).length === 0) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield techStack_model_1.TechStack.findOneAndUpdate({ _id: id, "category._id": categoryId }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Technology not found", 404));
        }
        // Delete old logo only after a successful DB update
        if (newLogo && oldLogo)
            yield deleteCloudinaryMedia(oldLogo);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Technology updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.updateCategory = updateCategory;
// DELETE /:id/category/:categoryId
const deleteCategory = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, categoryId } = req.params;
        const existing = yield techStack_model_1.TechStack.findOne({
            _id: id,
            "category._id": categoryId,
        });
        if (!existing) {
            return next(new appError_1.appError("Technology not found", 404));
        }
        const logo = (_a = existing.category.find((c) => String(c._id) === categoryId)) === null || _a === void 0 ? void 0 : _a.logo;
        const updated = yield techStack_model_1.TechStack.findByIdAndUpdate(id, { $pull: { category: { _id: categoryId } } }, { new: true });
        yield deleteCloudinaryMedia(logo);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Technology deleted successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteCategory = deleteCategory;
