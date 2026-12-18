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
exports.deleteMember = exports.updateMember = exports.addMember = exports.deleteTeamById = exports.updateTeamById = exports.teamById = exports.getAllTeam = exports.createTeam = void 0;
const ourTeam_model_1 = require("./ourTeam.model");
const appError_1 = require("../../errors/appError");
const ourTeam_validation_1 = require("./ourTeam.validation");
const cloudinary_1 = require("../../config/cloudinary");
// Section fields that are { en, ar } objects
const LOCALIZED_FIELDS = [
    "badge",
    "title",
    "highlightText",
    "subTitle",
];
// Member fields that are { en, ar } objects
const MEMBER_LOCALIZED_FIELDS = ["designation", "name"];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, ...MEMBER_LOCALIZED_FIELDS];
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
// ?status=active|inactive -> only return members with that status
const localizeTeam = (doc, lang, status) => {
    var _a, _b;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (status === "active" || status === "inactive") {
        obj.ledershipList = ((_a = obj.ledershipList) !== null && _a !== void 0 ? _a : []).filter((m) => { var _a; return ((_a = m.status) !== null && _a !== void 0 ? _a : "active") === status; });
    }
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        obj[field] = pick(obj[field], lang);
    }
    obj.ledershipList = ((_b = obj.ledershipList) !== null && _b !== void 0 ? _b : []).map((m) => {
        const member = Object.assign({}, m);
        for (const field of MEMBER_LOCALIZED_FIELDS) {
            member[field] = pick(m[field], lang);
        }
        return member;
    });
    return obj;
};
// ---------- Section (badge / title / highlightText / subTitle) ----------
const createTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { badge, title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = ourTeam_validation_1.teamSchema.parse({
            badge,
            title,
            highlightText,
            subTitle,
        });
        const existing = yield ourTeam_model_1.Team.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existing) {
            return next(new appError_1.appError("Team section already exists", 400));
        }
        const team = yield ourTeam_model_1.Team.create(validatedData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Team created successfully",
            data: team,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createTeam = createTeam;
const getAllTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const status = req.query.status;
        const list = yield ourTeam_model_1.Team.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0 ? "Team retrieved successfully" : "No team found",
            data: list.map((d) => localizeTeam(d, lang, status)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllTeam = getAllTeam;
const teamById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const team = yield ourTeam_model_1.Team.findById(req.params.id);
        if (!team) {
            return next(new appError_1.appError("Team not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Team retrieved successfully",
            data: localizeTeam(team, req.query.lang, req.query.status),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.teamById = teamById;
// Updates only the section text (badge / title / highlightText / subTitle)
const updateTeamById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { badge, title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = ourTeam_validation_1.teamUpdateSchema.parse({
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
        const updated = yield ourTeam_model_1.Team.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Team not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Team updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateTeamById = updateTeamById;
const deleteTeamById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const team = yield ourTeam_model_1.Team.findByIdAndDelete(req.params.id);
        if (!team) {
            return next(new appError_1.appError("Team not found", 404));
        }
        // remove every member image of this section from Cloudinary
        yield Promise.all(((_a = team.ledershipList) !== null && _a !== void 0 ? _a : []).map((member) => deleteCloudinaryMedia(member.img)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Team deleted successfully",
            data: team,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteTeamById = deleteTeamById;
// ---------- Single member ----------
// POST /:id/members  (fields: name, designation, shortDesc, status?, img?)
const addMember = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { designation, name, status } = parseBody(req.body);
        const validatedData = ourTeam_validation_1.addMemberSchema.parse({
            designation,
            name,
            status,
            img: getUploadedImg(req),
        });
        const updated = yield ourTeam_model_1.Team.findByIdAndUpdate(req.params.id, { $push: { ledershipList: validatedData } }, { new: true, runValidators: true });
        if (!updated) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("Team not found", 404));
        }
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Member added successfully",
            data: updated,
        });
    }
    catch (error) {
        yield cleanupUpload(req);
        next(error);
    }
});
exports.addMember = addMember;
// PATCH /:id/members/:memberId  (any of the member fields, optional new img)
const updateMember = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, memberId } = req.params;
        const existing = yield ourTeam_model_1.Team.findOne({
            _id: id,
            "ledershipList._id": memberId,
        });
        if (!existing) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("Member not found", 404));
        }
        const oldImg = (_a = existing.ledershipList.find((m) => String(m._id) === memberId)) === null || _a === void 0 ? void 0 : _a.img;
        const newImg = getUploadedImg(req);
        const { designation, name, status } = parseBody(req.body);
        const validatedData = ourTeam_validation_1.updateMemberSchema.parse({
            designation,
            name,
            status,
            img: newImg,
        });
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of MEMBER_LOCALIZED_FIELDS) {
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
        const updated = yield ourTeam_model_1.Team.findOneAndUpdate({ _id: id, "ledershipList._id": memberId }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield cleanupUpload(req);
            return next(new appError_1.appError("Member not found", 404));
        }
        // Delete the old image only after a successful DB update
        if (newImg && oldImg)
            yield deleteCloudinaryMedia(oldImg);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Member updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield cleanupUpload(req);
        next(error);
    }
});
exports.updateMember = updateMember;
// DELETE /:id/members/:memberId
const deleteMember = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, memberId } = req.params;
        const existing = yield ourTeam_model_1.Team.findOne({
            _id: id,
            "ledershipList._id": memberId,
        });
        if (!existing) {
            return next(new appError_1.appError("Member not found", 404));
        }
        const img = (_a = existing.ledershipList.find((m) => String(m._id) === memberId)) === null || _a === void 0 ? void 0 : _a.img;
        const updated = yield ourTeam_model_1.Team.findByIdAndUpdate(id, { $pull: { ledershipList: { _id: memberId } } }, { new: true });
        yield deleteCloudinaryMedia(img);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Member deleted successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteMember = deleteMember;
