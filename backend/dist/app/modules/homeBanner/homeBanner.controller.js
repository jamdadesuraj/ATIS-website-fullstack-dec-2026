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
exports.deleteHomeBannerById = exports.updateHomeBannerById = exports.homeBannerById = exports.getAllHomeBanner = exports.createHomeBanner = void 0;
const homeBanner_model_1 = require("./homeBanner.model");
const appError_1 = require("../../errors/appError");
const homeBanner_validation_1 = require("./homeBanner.validation");
const cloudinary_1 = require("../../config/cloudinary");
// These fields are { en, ar } objects. `status` is a plain string.
const LOCALIZED_FIELDS = [
    "title",
    "subTitle",
    "highlightText",
    "slidingText",
    "shortDesc",
];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, "counters"];
// "https://res.cloudinary.com/x/video/upload/v123/folder/abc.mp4" -> "folder/abc"
// (same pattern for /image/upload/ URLs)
const getPublicIdFromUrl = (url) => {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
    return match ? match[1] : null;
};
// "https://res.cloudinary.com/x/image/upload/..." -> "image"
const getResourceTypeFromUrl = (url) => url.includes("/video/upload/") ? "video" : "image";
// Works for both images and videos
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
// Uploaded files from upload.fields([...]) -> { bgVideo: [file], bannerVideo: [file] }
const getFiles = (req) => { var _a; return (_a = req.files) !== null && _a !== void 0 ? _a : {}; };
// Delete every file uploaded in this request (used on errors / early exits)
const deleteUploadedFiles = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const all = Object.values(getFiles(req)).flat();
    yield Promise.all(all.map((f) => deleteCloudinaryMedia(f.path)));
});
// multipart/form-data can send objects as JSON strings -> parse them safely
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
// ?lang=en|ar -> returns plain strings instead of { en, ar }
const localizeBanner = (banner, lang) => {
    var _a, _b, _c, _d, _e;
    const obj = typeof banner.toJSON === "function" ? banner.toJSON() : banner;
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        obj[field] = (_d = (_b = (_a = obj[field]) === null || _a === void 0 ? void 0 : _a[lang]) !== null && _b !== void 0 ? _b : (_c = obj[field]) === null || _c === void 0 ? void 0 : _c.en) !== null && _d !== void 0 ? _d : "";
    }
    obj.counters = ((_e = obj.counters) !== null && _e !== void 0 ? _e : []).map((c) => {
        var _a, _b, _c, _d;
        return (Object.assign(Object.assign({}, c), { label: (_d = (_b = (_a = c.label) === null || _a === void 0 ? void 0 : _a[lang]) !== null && _b !== void 0 ? _b : (_c = c.label) === null || _c === void 0 ? void 0 : _c.en) !== null && _d !== void 0 ? _d : "" }));
    });
    return obj;
};
const createHomeBanner = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    try {
        const { title, subTitle, highlightText, slidingText, shortDesc, counters, status, } = parseBody(req.body);
        const files = getFiles(req);
        const bgVideo = (_b = (_a = files.bgVideo) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.path; // optional image or video URL
        const bannerVideo = (_d = (_c = files.bannerVideo) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.path; // optional image or video URL
        const validatedData = homeBanner_validation_1.homeBannerSchema.parse({
            title,
            subTitle,
            highlightText,
            slidingText,
            shortDesc,
            counters,
            bgVideo,
            bannerVideo,
            status,
        });
        const existingHomeBanner = yield homeBanner_model_1.HomeBanner.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existingHomeBanner) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Banner already exists", 400));
        }
        const homeBanner = yield homeBanner_model_1.HomeBanner.create(validatedData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Banner created successfully",
            data: homeBanner,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.createHomeBanner = createHomeBanner;
const getAllHomeBanner = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const status = req.query.status;
        // Optional ?status=active|inactive filter
        const filter = {};
        if (status === "active" || status === "inactive") {
            filter.status = status;
        }
        const banners = yield homeBanner_model_1.HomeBanner.find(filter).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: banners.length > 0
                ? "Banner retrieved successfully"
                : "No banner found",
            data: banners.map((b) => localizeBanner(b, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllHomeBanner = getAllHomeBanner;
const homeBannerById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const homeBanner = yield homeBanner_model_1.HomeBanner.findById(req.params.id);
        if (!homeBanner) {
            return next(new appError_1.appError("Banner not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Banner retrieved successfully",
            data: localizeBanner(homeBanner, req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.homeBannerById = homeBannerById;
const updateHomeBannerById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    try {
        const homeBannerId = req.params.id;
        const existingBanner = yield homeBanner_model_1.HomeBanner.findById(homeBannerId);
        if (!existingBanner) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Home Banner not found", 404));
        }
        const { title, subTitle, highlightText, slidingText, shortDesc, counters, status, } = parseBody(req.body);
        const files = getFiles(req);
        const newBgVideo = (_b = (_a = files.bgVideo) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.path;
        const newBannerVideo = (_d = (_c = files.bannerVideo) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.path;
        const validatedData = homeBanner_validation_1.homeBannerUpdateSchema.parse(Object.assign(Object.assign({ title,
            subTitle,
            highlightText,
            slidingText,
            shortDesc,
            counters,
            status }, (newBgVideo && { bgVideo: newBgVideo })), (newBannerVideo && { bannerVideo: newBannerVideo })));
        // Flatten to dot-notation so updating only "ar" doesn't wipe "en"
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
        if (validatedData.counters)
            $set.counters = validatedData.counters;
        if (validatedData.bgVideo)
            $set.bgVideo = validatedData.bgVideo;
        if (validatedData.bannerVideo)
            $set.bannerVideo = validatedData.bannerVideo;
        if (validatedData.status)
            $set.status = validatedData.status;
        if (Object.keys($set).length === 0) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updatedHomeBanner = yield homeBanner_model_1.HomeBanner.findByIdAndUpdate(homeBannerId, { $set }, { new: true, runValidators: true });
        if (!updatedHomeBanner) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Home Banner not found", 404));
        }
        // Delete old media only after successful DB update
        if (newBgVideo && existingBanner.bgVideo) {
            yield deleteCloudinaryMedia(existingBanner.bgVideo);
        }
        if (newBannerVideo && existingBanner.bannerVideo) {
            yield deleteCloudinaryMedia(existingBanner.bannerVideo);
        }
        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Home Banner updated successfully",
            data: updatedHomeBanner,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req); // don't orphan the new uploads
        next(error);
    }
});
exports.updateHomeBannerById = updateHomeBannerById;
const deleteHomeBannerById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const homeBanner = yield homeBanner_model_1.HomeBanner.findByIdAndDelete(req.params.id);
        if (!homeBanner) {
            return next(new appError_1.appError("Banner not found", 404));
        }
        yield deleteCloudinaryMedia(homeBanner.bgVideo);
        yield deleteCloudinaryMedia(homeBanner.bannerVideo);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Banner deleted successfully",
            data: homeBanner,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteHomeBannerById = deleteHomeBannerById;
