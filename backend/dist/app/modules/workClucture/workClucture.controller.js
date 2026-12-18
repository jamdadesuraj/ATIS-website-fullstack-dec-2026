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
exports.deleteWorkCultureImage = exports.updateWorkCultureImage = exports.addWorkCultureImages = exports.deleteWorkCultureById = exports.updateWorkCultureById = exports.workCultureById = exports.getAllWorkCulture = exports.createWorkCulture = void 0;
const workClucture_model_1 = require("./workClucture.model");
const appError_1 = require("../../errors/appError");
const workClucture_validation_1 = require("./workClucture.validation");
const cloudinary_1 = require("../../config/cloudinary");
// These fields are { en, ar } objects
const LOCALIZED_FIELDS = ["title", "highlightText", "subTitle"];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, "imgStatuses"];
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
// upload.array("imgs") -> req.files is an array, upload.single("img") -> req.file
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
// ?imgStatus=active|inactive -> only return images with that status
const localizeWorkCulture = (doc, lang, imgStatus) => {
    var _a, _b, _c, _d, _e;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (imgStatus === "active" || imgStatus === "inactive") {
        obj.imgList = ((_a = obj.imgList) !== null && _a !== void 0 ? _a : []).filter((t) => { var _a; return ((_a = t.status) !== null && _a !== void 0 ? _a : "active") === imgStatus; });
    }
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        obj[field] = (_e = (_c = (_b = obj[field]) === null || _b === void 0 ? void 0 : _b[lang]) !== null && _c !== void 0 ? _c : (_d = obj[field]) === null || _d === void 0 ? void 0 : _d.en) !== null && _e !== void 0 ? _e : "";
    }
    return obj;
};
// ---------- Section (title / highlightText / subTitle / images) ----------
const createWorkCulture = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle, imgStatuses } = parseBody(req.body);
        const validatedData = workClucture_validation_1.workCultureSchema.parse({
            title,
            highlightText,
            subTitle,
            imgStatuses,
        });
        const existing = yield workClucture_model_1.WorkCulture.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existing) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Work culture section already exists", 400));
        }
        // image files map to statuses by index
        const imgList = getUploadedFiles(req).map((file, i) => {
            var _a, _b;
            return ({
                img: file.path,
                status: (_b = (_a = validatedData.imgStatuses) === null || _a === void 0 ? void 0 : _a[i]) !== null && _b !== void 0 ? _b : "active",
            });
        });
        const workCulture = yield workClucture_model_1.WorkCulture.create({
            title: validatedData.title,
            highlightText: validatedData.highlightText,
            subTitle: validatedData.subTitle,
            imgList,
        });
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Work culture created successfully",
            data: workCulture,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.createWorkCulture = createWorkCulture;
const getAllWorkCulture = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const imgStatus = req.query.imgStatus;
        const list = yield workClucture_model_1.WorkCulture.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0
                ? "Work culture retrieved successfully"
                : "No work culture found",
            data: list.map((d) => localizeWorkCulture(d, lang, imgStatus)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllWorkCulture = getAllWorkCulture;
const workCultureById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const workCulture = yield workClucture_model_1.WorkCulture.findById(req.params.id);
        if (!workCulture) {
            return next(new appError_1.appError("Work culture not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Work culture retrieved successfully",
            data: localizeWorkCulture(workCulture, req.query.lang, req.query.imgStatus),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.workCultureById = workCultureById;
// Updates only the text (title / highlightText / subTitle)
const updateWorkCultureById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = workClucture_validation_1.workCultureUpdateSchema.parse({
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
        const updated = yield workClucture_model_1.WorkCulture.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Work culture not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Work culture updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateWorkCultureById = updateWorkCultureById;
const deleteWorkCultureById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const workCulture = yield workClucture_model_1.WorkCulture.findByIdAndDelete(req.params.id);
        if (!workCulture) {
            return next(new appError_1.appError("Work culture not found", 404));
        }
        // remove every image of this section from Cloudinary
        yield Promise.all(((_a = workCulture.imgList) !== null && _a !== void 0 ? _a : []).map((item) => deleteCloudinaryMedia(item.img)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Work culture deleted successfully",
            data: workCulture,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteWorkCultureById = deleteWorkCultureById;
// ---------- Single image ----------
// POST /:id/images  (field: imgs, up to 12 files)
const addWorkCultureImages = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const files = getUploadedFiles(req);
        if (files.length === 0) {
            return next(new appError_1.appError("At least one image is required", 400));
        }
        const { imgStatuses } = workClucture_validation_1.addImagesSchema.parse(parseBody(req.body));
        const newImages = files.map((file, i) => {
            var _a;
            return ({
                img: file.path,
                status: (_a = imgStatuses === null || imgStatuses === void 0 ? void 0 : imgStatuses[i]) !== null && _a !== void 0 ? _a : "active",
            });
        });
        const updated = yield workClucture_model_1.WorkCulture.findByIdAndUpdate(req.params.id, { $push: { imgList: { $each: newImages } } }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Work culture not found", 404));
        }
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Images added successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.addWorkCultureImages = addWorkCultureImages;
// PATCH /:id/images/:imageId  (optional new image in field "img", optional status)
const updateWorkCultureImage = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { id, imageId } = req.params;
        const existing = yield workClucture_model_1.WorkCulture.findOne({
            _id: id,
            "imgList._id": imageId,
        });
        if (!existing) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Image not found", 404));
        }
        const oldImg = (_a = existing.imgList.find((t) => String(t._id) === imageId)) === null || _a === void 0 ? void 0 : _a.img;
        const newImg = (_b = req.file) === null || _b === void 0 ? void 0 : _b.path;
        const validatedData = workClucture_validation_1.updateImageSchema.parse(Object.assign({ status: req.body.status }, (newImg && { img: newImg })));
        const $set = {};
        if (validatedData.img)
            $set["imgList.$.img"] = validatedData.img;
        if (validatedData.status)
            $set["imgList.$.status"] = validatedData.status;
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield workClucture_model_1.WorkCulture.findOneAndUpdate({ _id: id, "imgList._id": imageId }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Image not found", 404));
        }
        // Delete old image only after a successful DB update
        if (newImg && oldImg)
            yield deleteCloudinaryMedia(oldImg);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Image updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.updateWorkCultureImage = updateWorkCultureImage;
// DELETE /:id/images/:imageId
const deleteWorkCultureImage = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, imageId } = req.params;
        const existing = yield workClucture_model_1.WorkCulture.findOne({
            _id: id,
            "imgList._id": imageId,
        });
        if (!existing) {
            return next(new appError_1.appError("Image not found", 404));
        }
        const img = (_a = existing.imgList.find((t) => String(t._id) === imageId)) === null || _a === void 0 ? void 0 : _a.img;
        const updated = yield workClucture_model_1.WorkCulture.findByIdAndUpdate(id, { $pull: { imgList: { _id: imageId } } }, { new: true });
        yield deleteCloudinaryMedia(img);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Image deleted successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteWorkCultureImage = deleteWorkCultureImage;
