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
exports.deleteIntroVideoById = exports.updateIntroVideoById = exports.introVideoById = exports.getAllIntroVideo = exports.createIntroVideo = void 0;
const introVideo_model_1 = require("./introVideo.model");
const appError_1 = require("../../errors/appError");
const introVideo_validation_1 = require("./introVideo.validation");
const cloudinary_1 = require("../../config/cloudinary");
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = ["text"];
// "https://res.cloudinary.com/x/video/upload/v123/folder/abc.mp4" -> "folder/abc"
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
// multipart/form-data sends arrays as JSON strings -> parse them safely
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
// ?lang=en|ar -> every title becomes a plain string instead of { en, ar }
const localizeIntroVideo = (doc, lang) => {
    var _a;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (lang !== "en" && lang !== "ar")
        return obj;
    obj.text = ((_a = obj.text) !== null && _a !== void 0 ? _a : []).map((t) => {
        var _a, _b, _c, _d;
        return (Object.assign(Object.assign({}, t), { title: (_d = (_b = (_a = t.title) === null || _a === void 0 ? void 0 : _a[lang]) !== null && _b !== void 0 ? _b : (_c = t.title) === null || _c === void 0 ? void 0 : _c.en) !== null && _d !== void 0 ? _d : "" }));
    });
    return obj;
};
const createIntroVideo = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { text } = parseBody(req.body);
        const bgVideo = (_a = req.file) === null || _a === void 0 ? void 0 : _a.path; // optional video URL
        const validatedData = introVideo_validation_1.introVideoSchema.parse({ text, bgVideo });
        // the page uses a single intro video document
        const existing = yield introVideo_model_1.IntroVideo.findOne();
        if (existing) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("Intro video already exists", 400));
        }
        const introVideo = yield introVideo_model_1.IntroVideo.create(validatedData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Intro video created successfully",
            data: introVideo,
        });
    }
    catch (error) {
        yield deleteUploadedFile(req);
        next(error);
    }
});
exports.createIntroVideo = createIntroVideo;
const getAllIntroVideo = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const list = yield introVideo_model_1.IntroVideo.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0
                ? "Intro video retrieved successfully"
                : "No intro video found",
            data: list.map((d) => localizeIntroVideo(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllIntroVideo = getAllIntroVideo;
const introVideoById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const introVideo = yield introVideo_model_1.IntroVideo.findById(req.params.id);
        if (!introVideo) {
            return next(new appError_1.appError("Intro video not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Intro video retrieved successfully",
            data: localizeIntroVideo(introVideo, req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.introVideoById = introVideoById;
const updateIntroVideoById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id } = req.params;
        const existing = yield introVideo_model_1.IntroVideo.findById(id);
        if (!existing) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("Intro video not found", 404));
        }
        const { text } = parseBody(req.body);
        const newBgVideo = (_a = req.file) === null || _a === void 0 ? void 0 : _a.path;
        const validatedData = introVideo_validation_1.introVideoUpdateSchema.parse(Object.assign({ text }, (newBgVideo && { bgVideo: newBgVideo })));
        const $set = {};
        if (validatedData.text)
            $set.text = validatedData.text; // replaces the whole list
        if (validatedData.bgVideo)
            $set.bgVideo = validatedData.bgVideo;
        if (Object.keys($set).length === 0) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield introVideo_model_1.IntroVideo.findByIdAndUpdate(id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("Intro video not found", 404));
        }
        // Delete old video only after a successful DB update
        if (newBgVideo && existing.bgVideo) {
            yield deleteCloudinaryMedia(existing.bgVideo);
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Intro video updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFile(req); // don't orphan the new upload
        next(error);
    }
});
exports.updateIntroVideoById = updateIntroVideoById;
const deleteIntroVideoById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const introVideo = yield introVideo_model_1.IntroVideo.findByIdAndDelete(req.params.id);
        if (!introVideo) {
            return next(new appError_1.appError("Intro video not found", 404));
        }
        yield deleteCloudinaryMedia(introVideo.bgVideo);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Intro video deleted successfully",
            data: introVideo,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteIntroVideoById = deleteIntroVideoById;
