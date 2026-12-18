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
exports.deleteReview = exports.updateReview = exports.addReview = exports.deleteTestimonialsById = exports.updateTestimonialsById = exports.testimonialsById = exports.getAllTestimonials = exports.createTestimonials = void 0;
const testimonials_model_1 = require("./testimonials.model");
const appError_1 = require("../../errors/appError");
const testimonials_validation_1 = require("./testimonials.validation");
const cloudinary_1 = require("../../config/cloudinary");
// Section fields that are { en, ar } objects
const LOCALIZED_FIELDS = ["title", "highlightText", "subTitle"];
// Review fields that are { en, ar } objects
const REVIEW_LOCALIZED_FIELDS = ["name", "designation", "desc"];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, ...REVIEW_LOCALIZED_FIELDS];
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
// upload.single("img") -> the Cloudinary URL of the uploaded file
const getUploadedImg = (req) => { var _a; return (_a = req.file) === null || _a === void 0 ? void 0 : _a.path; };
// Remove the file uploaded in this request (used on errors / early exits)
const cleanupUpload = (req) => __awaiter(void 0, void 0, void 0, function* () {
    yield deleteCloudinaryMedia(getUploadedImg(req));
});
// multipart/form-data may send objects as JSON strings -> parse them safely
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
const pick = (value, lang) => { var _a, _b; return (_b = (_a = value === null || value === void 0 ? void 0 : value[lang]) !== null && _a !== void 0 ? _a : value === null || value === void 0 ? void 0 : value.en) !== null && _b !== void 0 ? _b : ""; };
// ?lang=en|ar -> plain strings instead of { en, ar }
// ?status=active|inactive -> only return reviews with that status
const localizeTestimonials = (doc, lang, status) => {
    var _a, _b;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (status === "active" || status === "inactive") {
        obj.reviewList = ((_a = obj.reviewList) !== null && _a !== void 0 ? _a : []).filter((r) => { var _a; return ((_a = r.status) !== null && _a !== void 0 ? _a : "active") === status; });
    }
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        obj[field] = pick(obj[field], lang);
    }
    obj.reviewList = ((_b = obj.reviewList) !== null && _b !== void 0 ? _b : []).map((r) => {
        const review = Object.assign({}, r);
        for (const field of REVIEW_LOCALIZED_FIELDS) {
            review[field] = pick(r[field], lang);
        }
        return review;
    });
    return obj;
};
// ---------- Section (title / highlightText / subTitle) ----------
const createTestimonials = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = testimonials_validation_1.testimonialsSchema.parse({
            title,
            highlightText,
            subTitle,
        });
        const existing = yield testimonials_model_1.Testimonials.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existing) {
            return next(new appError_1.appError("Testimonials section already exists", 400));
        }
        const testimonials = yield testimonials_model_1.Testimonials.create(validatedData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Testimonials created successfully",
            data: testimonials,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createTestimonials = createTestimonials;
const getAllTestimonials = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const status = req.query.status;
        const list = yield testimonials_model_1.Testimonials.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0
                ? "Testimonials retrieved successfully"
                : "No testimonials found",
            data: list.map((d) => localizeTestimonials(d, lang, status)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllTestimonials = getAllTestimonials;
const testimonialsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const testimonials = yield testimonials_model_1.Testimonials.findById(req.params.id);
        if (!testimonials) {
            return next(new appError_1.appError("Testimonials not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Testimonials retrieved successfully",
            data: localizeTestimonials(testimonials, req.query.lang, req.query.status),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.testimonialsById = testimonialsById;
// Updates only the section text (title / highlightText / subTitle)
const updateTestimonialsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = testimonials_validation_1.testimonialsUpdateSchema.parse({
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
        const updated = yield testimonials_model_1.Testimonials.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Testimonials not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Testimonials updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateTestimonialsById = updateTestimonialsById;
const deleteTestimonialsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const testimonials = yield testimonials_model_1.Testimonials.findByIdAndDelete(req.params.id);
        if (!testimonials) {
            return next(new appError_1.appError("Testimonials not found", 404));
        }
        // remove every reviewer image of this section from Cloudinary
        yield Promise.all(((_a = testimonials.reviewList) !== null && _a !== void 0 ? _a : []).map((review) => deleteCloudinaryMedia(review.img)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Testimonials deleted successfully",
            data: testimonials,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteTestimonialsById = deleteTestimonialsById;
// ---------- Single review ----------
// POST /:id/reviews  (fields: name, designation, desc, starRating, status?, img?)
const addReview = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, designation, desc, starRating, status } = parseBody(req.body);
        const validatedData = testimonials_validation_1.addReviewSchema.parse({
            name,
            designation,
            desc,
            starRating,
            status,
            img: getUploadedImg(req),
        });
        const updated = yield testimonials_model_1.Testimonials.findByIdAndUpdate(req.params.id, { $push: { reviewList: validatedData } }, { new: true, runValidators: true });
        if (!updated) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("Testimonials not found", 404));
        }
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Review added successfully",
            data: updated,
        });
    }
    catch (error) {
        yield cleanupUpload(req);
        next(error);
    }
});
exports.addReview = addReview;
// PATCH /:id/reviews/:reviewId  (any of the review fields, optional new img)
const updateReview = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, reviewId } = req.params;
        const existing = yield testimonials_model_1.Testimonials.findOne({
            _id: id,
            "reviewList._id": reviewId,
        });
        if (!existing) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("Review not found", 404));
        }
        const oldImg = (_a = existing.reviewList.find((r) => String(r._id) === reviewId)) === null || _a === void 0 ? void 0 : _a.img;
        const newImg = getUploadedImg(req);
        const { name, designation, desc, starRating, status } = parseBody(req.body);
        const validatedData = testimonials_validation_1.updateReviewSchema.parse({
            name,
            designation,
            desc,
            starRating,
            status,
            img: newImg,
        });
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of REVIEW_LOCALIZED_FIELDS) {
            const value = validatedData[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    $set[`reviewList.$.${field}.${lang}`] = value[lang];
                }
            });
        }
        if (validatedData.starRating !== undefined) {
            $set["reviewList.$.starRating"] = validatedData.starRating;
        }
        if (validatedData.status) {
            $set["reviewList.$.status"] = validatedData.status;
        }
        if (validatedData.img)
            $set["reviewList.$.img"] = validatedData.img;
        if (Object.keys($set).length === 0) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield testimonials_model_1.Testimonials.findOneAndUpdate({ _id: id, "reviewList._id": reviewId }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("Review not found", 404));
        }
        // Delete the old image only after a successful DB update
        if (newImg && oldImg)
            yield deleteCloudinaryMedia(oldImg);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Review updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield cleanupUpload(req);
        next(error);
    }
});
exports.updateReview = updateReview;
// DELETE /:id/reviews/:reviewId
const deleteReview = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, reviewId } = req.params;
        const existing = yield testimonials_model_1.Testimonials.findOne({
            _id: id,
            "reviewList._id": reviewId,
        });
        if (!existing) {
            return next(new appError_1.appError("Review not found", 404));
        }
        const img = (_a = existing.reviewList.find((r) => String(r._id) === reviewId)) === null || _a === void 0 ? void 0 : _a.img;
        const updated = yield testimonials_model_1.Testimonials.findByIdAndUpdate(id, { $pull: { reviewList: { _id: reviewId } } }, { new: true });
        yield deleteCloudinaryMedia(img);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Review deleted successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteReview = deleteReview;
