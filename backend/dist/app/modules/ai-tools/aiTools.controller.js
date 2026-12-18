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
exports.deleteAiTool = exports.updateAiTool = exports.addAiTools = exports.deleteAiToolsById = exports.updateAiToolsById = exports.aiToolsById = exports.getAllAiTools = exports.createAiTools = void 0;
const aiTools_model_1 = require("./aiTools.model");
const appError_1 = require("../../errors/appError");
const aiTools_validation_1 = require("./aiTools.validation");
const cloudinary_1 = require("../../config/cloudinary");
// These fields are { en, ar } objects
const LOCALIZED_FIELDS = ["title", "highlightText", "subTitle"];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, "toolStatuses"];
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
// upload.array("logos") -> req.files is an array, upload.single("logo") -> req.file
const getUploadedFiles = (req) => {
    const list = [];
    if (Array.isArray(req.files))
        list.push(...req.files);
    if (req.file)
        list.push(req.file);
    return list;
};
// Delete every file uploaded in this request (used on errors / early exits)
const deleteUploadedFiles = (req) => __awaiter(void 0, void 0, void 0, function* () {
    yield Promise.all(getUploadedFiles(req).map((f) => deleteCloudinaryMedia(f.path)));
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
// ?toolStatus=active|inactive -> only return tools with that status
const localizeAiTools = (doc, lang, toolStatus) => {
    var _a, _b, _c, _d, _e;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (toolStatus === "active" || toolStatus === "inactive") {
        obj.aiToolList = ((_a = obj.aiToolList) !== null && _a !== void 0 ? _a : []).filter((t) => { var _a; return ((_a = t.status) !== null && _a !== void 0 ? _a : "active") === toolStatus; });
    }
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        obj[field] = (_e = (_c = (_b = obj[field]) === null || _b === void 0 ? void 0 : _b[lang]) !== null && _c !== void 0 ? _c : (_d = obj[field]) === null || _d === void 0 ? void 0 : _d.en) !== null && _e !== void 0 ? _e : "";
    }
    return obj;
};
// ---------- Section (title / subtitle / logos) ----------
const createAiTools = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle, toolStatuses } = parseBody(req.body);
        const validatedData = aiTools_validation_1.aiToolsSchema.parse({
            title,
            highlightText,
            subTitle,
            toolStatuses,
        });
        const existing = yield aiTools_model_1.AiTools.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existing) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("AI Tools section already exists", 400));
        }
        // logo files map to statuses by index
        const aiToolList = getUploadedFiles(req).map((file, i) => {
            var _a, _b;
            return ({
                logo: file.path,
                status: (_b = (_a = validatedData.toolStatuses) === null || _a === void 0 ? void 0 : _a[i]) !== null && _b !== void 0 ? _b : "active",
            });
        });
        const aiTools = yield aiTools_model_1.AiTools.create({
            title: validatedData.title,
            highlightText: validatedData.highlightText,
            subTitle: validatedData.subTitle,
            aiToolList,
        });
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "AI Tools created successfully",
            data: aiTools,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.createAiTools = createAiTools;
const getAllAiTools = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const toolStatus = req.query.toolStatus;
        const list = yield aiTools_model_1.AiTools.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0
                ? "AI Tools retrieved successfully"
                : "No AI Tools found",
            data: list.map((d) => localizeAiTools(d, lang, toolStatus)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllAiTools = getAllAiTools;
const aiToolsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const aiTools = yield aiTools_model_1.AiTools.findById(req.params.id);
        if (!aiTools) {
            return next(new appError_1.appError("AI Tools not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "AI Tools retrieved successfully",
            data: localizeAiTools(aiTools, req.query.lang, req.query.toolStatus),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.aiToolsById = aiToolsById;
// Updates only the text (title / highlightText / subTitle)
const updateAiToolsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = aiTools_validation_1.aiToolsUpdateSchema.parse({
            title,
            highlightText,
            subTitle,
        });
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of LOCALIZED_FIELDS) {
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
        const updated = yield aiTools_model_1.AiTools.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("AI Tools not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "AI Tools updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateAiToolsById = updateAiToolsById;
const deleteAiToolsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const aiTools = yield aiTools_model_1.AiTools.findByIdAndDelete(req.params.id);
        if (!aiTools) {
            return next(new appError_1.appError("AI Tools not found", 404));
        }
        // remove every logo of this section from Cloudinary
        yield Promise.all(((_a = aiTools.aiToolList) !== null && _a !== void 0 ? _a : []).map((tool) => deleteCloudinaryMedia(tool.logo)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "AI Tools deleted successfully",
            data: aiTools,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteAiToolsById = deleteAiToolsById;
// ---------- Single tool (logo card) ----------
// POST /:id/tools  (field: logos, up to 12 files)
const addAiTools = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const files = getUploadedFiles(req);
        if (files.length === 0) {
            return next(new appError_1.appError("At least one logo is required", 400));
        }
        const { toolStatuses } = aiTools_validation_1.addToolsSchema.parse(parseBody(req.body));
        const newTools = files.map((file, i) => {
            var _a;
            return ({
                logo: file.path,
                status: (_a = toolStatuses === null || toolStatuses === void 0 ? void 0 : toolStatuses[i]) !== null && _a !== void 0 ? _a : "active",
            });
        });
        const updated = yield aiTools_model_1.AiTools.findByIdAndUpdate(req.params.id, { $push: { aiToolList: { $each: newTools } } }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("AI Tools not found", 404));
        }
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Tools added successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.addAiTools = addAiTools;
// PATCH /:id/tools/:toolId  (optional new logo in field "logo", optional status)
const updateAiTool = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { id, toolId } = req.params;
        const existing = yield aiTools_model_1.AiTools.findOne({
            _id: id,
            "aiToolList._id": toolId,
        });
        if (!existing) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Tool not found", 404));
        }
        const oldLogo = (_a = existing.aiToolList.find((t) => String(t._id) === toolId)) === null || _a === void 0 ? void 0 : _a.logo;
        const newLogo = (_b = req.file) === null || _b === void 0 ? void 0 : _b.path;
        const validatedData = aiTools_validation_1.updateToolSchema.parse(Object.assign({ status: req.body.status }, (newLogo && { logo: newLogo })));
        const $set = {};
        if (validatedData.logo)
            $set["aiToolList.$.logo"] = validatedData.logo;
        if (validatedData.status)
            $set["aiToolList.$.status"] = validatedData.status;
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield aiTools_model_1.AiTools.findOneAndUpdate({ _id: id, "aiToolList._id": toolId }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Tool not found", 404));
        }
        // Delete old logo only after a successful DB update
        if (newLogo && oldLogo)
            yield deleteCloudinaryMedia(oldLogo);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Tool updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.updateAiTool = updateAiTool;
// DELETE /:id/tools/:toolId
const deleteAiTool = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, toolId } = req.params;
        const existing = yield aiTools_model_1.AiTools.findOne({
            _id: id,
            "aiToolList._id": toolId,
        });
        if (!existing) {
            return next(new appError_1.appError("Tool not found", 404));
        }
        const logo = (_a = existing.aiToolList.find((t) => String(t._id) === toolId)) === null || _a === void 0 ? void 0 : _a.logo;
        const updated = yield aiTools_model_1.AiTools.findByIdAndUpdate(id, { $pull: { aiToolList: { _id: toolId } } }, { new: true });
        yield deleteCloudinaryMedia(logo);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Tool deleted successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteAiTool = deleteAiTool;
