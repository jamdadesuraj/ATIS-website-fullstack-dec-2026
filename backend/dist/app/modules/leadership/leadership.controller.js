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
exports.deleteLeader = exports.updateLeader = exports.addLeader = exports.deleteLeadershipById = exports.updateLeadershipById = exports.leadershipById = exports.getAllLeadership = exports.createLeadership = void 0;
const leadership_model_1 = require("./leadership.model");
const appError_1 = require("../../errors/appError");
const leadership_validation_1 = require("./leadership.validation");
const cloudinary_1 = require("../../config/cloudinary");
// Section fields that are { en, ar } objects
const LOCALIZED_FIELDS = [
    "badge",
    "title",
    "highlightText",
    "subTitle",
];
// Leader fields that are { en, ar } objects
const LEADER_LOCALIZED_FIELDS = ["designation", "name", "shortDesc"];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, ...LEADER_LOCALIZED_FIELDS];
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
// ?status=active|inactive -> only return leaders with that status
const localizeLeadership = (doc, lang, status) => {
    var _a, _b;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (status === "active" || status === "inactive") {
        obj.ledershipList = ((_a = obj.ledershipList) !== null && _a !== void 0 ? _a : []).filter((l) => { var _a; return ((_a = l.status) !== null && _a !== void 0 ? _a : "active") === status; });
    }
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        obj[field] = pick(obj[field], lang);
    }
    obj.ledershipList = ((_b = obj.ledershipList) !== null && _b !== void 0 ? _b : []).map((l) => {
        const leader = Object.assign({}, l);
        for (const field of LEADER_LOCALIZED_FIELDS) {
            leader[field] = pick(l[field], lang);
        }
        return leader;
    });
    return obj;
};
// ---------- Section (badge / title / highlightText / subTitle) ----------
const createLeadership = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { badge, title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = leadership_validation_1.leadershipSchema.parse({
            badge,
            title,
            highlightText,
            subTitle,
        });
        const existing = yield leadership_model_1.Leadership.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existing) {
            return next(new appError_1.appError("Leadership section already exists", 400));
        }
        const leadership = yield leadership_model_1.Leadership.create(validatedData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Leadership created successfully",
            data: leadership,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createLeadership = createLeadership;
const getAllLeadership = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const status = req.query.status;
        const list = yield leadership_model_1.Leadership.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0
                ? "Leadership retrieved successfully"
                : "No leadership found",
            data: list.map((d) => localizeLeadership(d, lang, status)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllLeadership = getAllLeadership;
const leadershipById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const leadership = yield leadership_model_1.Leadership.findById(req.params.id);
        if (!leadership) {
            return next(new appError_1.appError("Leadership not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Leadership retrieved successfully",
            data: localizeLeadership(leadership, req.query.lang, req.query.status),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.leadershipById = leadershipById;
// Updates only the section text (badge / title / highlightText / subTitle)
const updateLeadershipById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { badge, title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = leadership_validation_1.leadershipUpdateSchema.parse({
            badge,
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
        const updated = yield leadership_model_1.Leadership.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Leadership not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Leadership updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateLeadershipById = updateLeadershipById;
const deleteLeadershipById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const leadership = yield leadership_model_1.Leadership.findByIdAndDelete(req.params.id);
        if (!leadership) {
            return next(new appError_1.appError("Leadership not found", 404));
        }
        // remove every leader image of this section from Cloudinary
        yield Promise.all(((_a = leadership.ledershipList) !== null && _a !== void 0 ? _a : []).map((leader) => deleteCloudinaryMedia(leader.img)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Leadership deleted successfully",
            data: leadership,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteLeadershipById = deleteLeadershipById;
// ---------- Single leader ----------
// POST /:id/leaders  (fields: name, designation, shortDesc, status?, img?)
const addLeader = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { designation, name, shortDesc, status } = parseBody(req.body);
        const validatedData = leadership_validation_1.addLeaderSchema.parse({
            designation,
            name,
            shortDesc,
            status,
            img: getUploadedImg(req),
        });
        const updated = yield leadership_model_1.Leadership.findByIdAndUpdate(req.params.id, { $push: { ledershipList: validatedData } }, { new: true, runValidators: true });
        if (!updated) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("Leadership not found", 404));
        }
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Leader added successfully",
            data: updated,
        });
    }
    catch (error) {
        yield cleanupUpload(req);
        next(error);
    }
});
exports.addLeader = addLeader;
// PATCH /:id/leaders/:leaderId  (any of the leader fields, optional new img)
const updateLeader = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, leaderId } = req.params;
        const existing = yield leadership_model_1.Leadership.findOne({
            _id: id,
            "ledershipList._id": leaderId,
        });
        if (!existing) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("Leader not found", 404));
        }
        const oldImg = (_a = existing.ledershipList.find((l) => String(l._id) === leaderId)) === null || _a === void 0 ? void 0 : _a.img;
        const newImg = getUploadedImg(req);
        const { designation, name, shortDesc, status } = parseBody(req.body);
        const validatedData = leadership_validation_1.updateLeaderSchema.parse({
            designation,
            name,
            shortDesc,
            status,
            img: newImg,
        });
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of LEADER_LOCALIZED_FIELDS) {
            const value = validatedData[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    $set[`ledershipList.$.${field}.${lang}`] = value[lang];
                }
            });
        }
        if (validatedData.status) {
            $set["ledershipList.$.status"] = validatedData.status;
        }
        if (validatedData.img)
            $set["ledershipList.$.img"] = validatedData.img;
        if (Object.keys($set).length === 0) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield leadership_model_1.Leadership.findOneAndUpdate({ _id: id, "ledershipList._id": leaderId }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("Leader not found", 404));
        }
        // Delete the old image only after a successful DB update
        if (newImg && oldImg)
            yield deleteCloudinaryMedia(oldImg);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Leader updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield cleanupUpload(req);
        next(error);
    }
});
exports.updateLeader = updateLeader;
// DELETE /:id/leaders/:leaderId
const deleteLeader = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, leaderId } = req.params;
        const existing = yield leadership_model_1.Leadership.findOne({
            _id: id,
            "ledershipList._id": leaderId,
        });
        if (!existing) {
            return next(new appError_1.appError("Leader not found", 404));
        }
        const img = (_a = existing.ledershipList.find((l) => String(l._id) === leaderId)) === null || _a === void 0 ? void 0 : _a.img;
        const updated = yield leadership_model_1.Leadership.findByIdAndUpdate(id, { $pull: { ledershipList: { _id: leaderId } } }, { new: true });
        yield deleteCloudinaryMedia(img);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Leader deleted successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteLeader = deleteLeader;
