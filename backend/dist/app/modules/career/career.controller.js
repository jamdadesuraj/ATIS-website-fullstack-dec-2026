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
exports.deleteCareer = exports.updateCareer = exports.getCareer = exports.addCareer = exports.deleteCareerList = exports.updateCareerList = exports.getCareerListById = exports.getAllCareerList = exports.createCareerList = void 0;
const mongoose_1 = require("mongoose");
const cloudinary_1 = require("../../config/cloudinary");
const appError_1 = require("../../errors/appError");
const career_model_1 = require("./career.model");
const career_validation_1 = require("./career.validation");
const FIELDS = ["title", "highlightText", "subTitle"];
const CAREER_FIELDS = [
    "category",
    "jobTitle",
    "shortDesc",
    "location",
    "jobType",
    "experience",
    "salaryRange",
    "openings",
    "role",
    "responsibilities",
    "requirements",
];
/* ------------------------------- Images -------------------------------- */
const getPublicIdFromUrl = (url) => {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
    return match ? match[1] : null;
};
const deleteImage = (url) => __awaiter(void 0, void 0, void 0, function* () {
    const publicId = url && getPublicIdFromUrl(url);
    if (!publicId)
        return;
    try {
        yield cloudinary_1.cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    }
    catch (err) {
        console.error("Cloudinary image deletion failed:", err);
    }
});
/* ------------------------------- Helpers ------------------------------- */
// form-data may send nested values as JSON strings
const parseJson = (value, field) => {
    if (typeof value !== "string")
        return value;
    try {
        return JSON.parse(value);
    }
    catch (_a) {
        throw new appError_1.appError(`${field} must be valid JSON`, 400);
    }
};
const parseFields = (body, fields) => Object.fromEntries(fields.map((field) => [field, parseJson(body[field], field)]));
const parseCareerBody = (req) => {
    var _a, _b, _c;
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    return Object.assign(Object.assign({}, parseFields(body, [...CAREER_FIELDS, "Skills", "whatWeOffer"])), { status: body.status, img: (_c = (_b = req.file) === null || _b === void 0 ? void 0 : _b.path) !== null && _c !== void 0 ? _c : body.img });
};
const assertIds = (...ids) => {
    if (!ids.every((id) => (0, mongoose_1.isValidObjectId)(id))) {
        throw new appError_1.appError("Invalid id", 400);
    }
};
// { title: { ar } } -> { "title.ar": ... } so the other language is kept
const toDotSet = (data, fields, prefix = "") => {
    var _a;
    const $set = {};
    for (const field of fields) {
        for (const [lang, value] of Object.entries((_a = data[field]) !== null && _a !== void 0 ? _a : {})) {
            if (value !== undefined)
                $set[`${prefix}${field}.${lang}`] = value;
        }
    }
    return $set;
};
// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value, lang) => { var _a, _b; return (_b = (_a = value === null || value === void 0 ? void 0 : value[lang]) !== null && _a !== void 0 ? _a : value === null || value === void 0 ? void 0 : value.en) !== null && _b !== void 0 ? _b : ""; };
const localizeCareer = (career, lang) => {
    var _a;
    const result = Object.assign({}, career);
    for (const field of CAREER_FIELDS) {
        result[field] = pick(career[field], lang);
    }
    for (const key of ["Skills", "whatWeOffer"]) {
        result[key] = ((_a = career[key]) !== null && _a !== void 0 ? _a : []).map((item) => ({
            lable: pick(item.lable, lang),
        }));
    }
    return result;
};
// applies ?careerStatus=active and ?lang=en|ar
const format = (doc, query) => {
    const obj = doc.toJSON();
    const { careerStatus, lang } = query;
    if (careerStatus === "active" || careerStatus === "inactive") {
        obj.careerList = obj.careerList.filter((c) => c.status === careerStatus);
    }
    if (lang === "en" || lang === "ar") {
        for (const field of FIELDS) {
            obj[field] = pick(obj[field], lang);
        }
        obj.careerList = obj.careerList.map((c) => localizeCareer(c, lang));
    }
    return obj;
};
const findDuplicate = (titleEn, excludeId) => career_model_1.CareerList.exists(Object.assign({ "title.en": titleEn }, (excludeId && { _id: { $ne: excludeId } })));
const findCareer = (id, careerId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    assertIds(id, careerId);
    const doc = yield career_model_1.CareerList.findOne({ _id: id, "careerList._id": careerId });
    const career = (_a = doc === null || doc === void 0 ? void 0 : doc.careerList) === null || _a === void 0 ? void 0 : _a.find((c) => String(c._id) === careerId);
    if (!doc || !career)
        throw new appError_1.appError("Career not found", 404);
    return { doc, career };
});
const send = (res, code, message, data) => res.status(code).json({ success: true, statusCode: code, message, data });
/* ------------------------------- Section ------------------------------- */
const createCareerList = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const validated = career_validation_1.careerListSchema.parse(parseFields((_a = req.body) !== null && _a !== void 0 ? _a : {}, FIELDS));
        if (yield findDuplicate(validated.title.en)) {
            throw new appError_1.appError("Section already exists", 400);
        }
        const created = yield career_model_1.CareerList.create(validated);
        send(res, 201, "Career section created successfully", created);
    }
    catch (error) {
        next(error);
    }
});
exports.createCareerList = createCareerList;
const getAllCareerList = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield career_model_1.CareerList.find().sort({ createdAt: -1 });
        send(res, 200, data.length > 0 ? "Career list retrieved successfully" : "No data found", data.map((d) => format(d, req.query)));
    }
    catch (error) {
        next(error);
    }
});
exports.getAllCareerList = getAllCareerList;
const getCareerListById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        assertIds(req.params.id);
        const doc = yield career_model_1.CareerList.findById(req.params.id);
        if (!doc)
            throw new appError_1.appError("Not found", 404);
        send(res, 200, "Career list retrieved successfully", format(doc, req.query));
    }
    catch (error) {
        next(error);
    }
});
exports.getCareerListById = getCareerListById;
const updateCareerList = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const id = String(req.params.id);
        assertIds(id);
        const validated = career_validation_1.updateCareerListSchema.parse(parseFields((_a = req.body) !== null && _a !== void 0 ? _a : {}, FIELDS));
        const $set = toDotSet(validated, FIELDS);
        if (Object.keys($set).length === 0) {
            throw new appError_1.appError("No data provided to update", 400);
        }
        if (((_b = validated.title) === null || _b === void 0 ? void 0 : _b.en) && (yield findDuplicate(validated.title.en, id))) {
            throw new appError_1.appError("Section already exists", 400);
        }
        const updated = yield career_model_1.CareerList.findByIdAndUpdate(id, { $set }, { new: true, runValidators: true });
        if (!updated)
            throw new appError_1.appError("Not found", 404);
        send(res, 200, "Career section updated successfully", updated);
    }
    catch (error) {
        next(error);
    }
});
exports.updateCareerList = updateCareerList;
const deleteCareerList = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        assertIds(req.params.id);
        const doc = yield career_model_1.CareerList.findByIdAndDelete(req.params.id);
        if (!doc)
            throw new appError_1.appError("Not found", 404);
        yield Promise.all(doc.careerList.map((c) => deleteImage(c.img)));
        send(res, 200, "Career section deleted successfully", doc);
    }
    catch (error) {
        next(error);
    }
});
exports.deleteCareerList = deleteCareerList;
/* --------------------------------- Job --------------------------------- */
const addCareer = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        assertIds(req.params.id);
        const validated = career_validation_1.careerSchema.parse(parseCareerBody(req));
        const updated = yield career_model_1.CareerList.findByIdAndUpdate(req.params.id, { $push: { careerList: validated } }, { new: true, runValidators: true });
        if (!updated)
            throw new appError_1.appError("Not found", 404);
        send(res, 201, "Career added successfully", updated);
    }
    catch (error) {
        yield deleteImage((_a = req.file) === null || _a === void 0 ? void 0 : _a.path);
        next(error);
    }
});
exports.addCareer = addCareer;
const getCareer = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, careerId } = req.params;
        const { doc } = yield findCareer(id, careerId);
        const career = format(doc, { lang: req.query.lang }).careerList.find((c) => String(c._id) === careerId);
        send(res, 200, "Career retrieved successfully", career);
    }
    catch (error) {
        next(error);
    }
});
exports.getCareer = getCareer;
const updateCareer = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, careerId } = req.params;
        const { career } = yield findCareer(id, careerId);
        const validated = career_validation_1.updateCareerSchema.parse(parseCareerBody(req));
        const prefix = "careerList.$.";
        const $set = toDotSet(validated, CAREER_FIELDS, prefix);
        for (const key of ["Skills", "whatWeOffer", "img", "status"]) {
            if (validated[key] !== undefined)
                $set[prefix + key] = validated[key];
        }
        if (Object.keys($set).length === 0) {
            throw new appError_1.appError("No data provided to update", 400);
        }
        const updated = yield career_model_1.CareerList.findOneAndUpdate({ _id: id, "careerList._id": careerId }, { $set }, { new: true, runValidators: true });
        if (!updated)
            throw new appError_1.appError("Career not found", 404);
        // remove the old image only after a successful update
        if (validated.img !== undefined && validated.img !== career.img) {
            yield deleteImage(career.img);
        }
        send(res, 200, "Career updated successfully", updated);
    }
    catch (error) {
        yield deleteImage((_a = req.file) === null || _a === void 0 ? void 0 : _a.path);
        next(error);
    }
});
exports.updateCareer = updateCareer;
const deleteCareer = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, careerId } = req.params;
        const { career } = yield findCareer(id, careerId);
        const updated = yield career_model_1.CareerList.findByIdAndUpdate(id, { $pull: { careerList: { _id: careerId } } }, { new: true });
        yield deleteImage(career.img);
        send(res, 200, "Career deleted successfully", updated);
    }
    catch (error) {
        next(error);
    }
});
exports.deleteCareer = deleteCareer;
