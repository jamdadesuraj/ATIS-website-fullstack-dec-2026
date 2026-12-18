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
exports.deleteAward = exports.updateAward = exports.addAward = exports.deleteAwardsById = exports.updateAwardsById = exports.awardsById = exports.getAllAwards = exports.createAwards = void 0;
const awards_model_1 = require("./awards.model");
const appError_1 = require("../../errors/appError");
const awards_validation_1 = require("./awards.validation");
// Section fields that are { en, ar } objects
const LOCALIZED_FIELDS = ["title", "highlightText", "subTitle"];
// Award fields that are { en, ar } objects
const AWARD_LOCALIZED_FIELDS = ["yr", "title", "subTitle"];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [
    ...LOCALIZED_FIELDS,
    ...AWARD_LOCALIZED_FIELDS,
    "awardsList",
];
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
// ?status=active|inactive -> only return awards with that status
const localizeAwards = (doc, lang, status) => {
    var _a, _b;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (status === "active" || status === "inactive") {
        obj.awardsList = ((_a = obj.awardsList) !== null && _a !== void 0 ? _a : []).filter((a) => { var _a; return ((_a = a.status) !== null && _a !== void 0 ? _a : "active") === status; });
    }
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        obj[field] = pick(obj[field], lang);
    }
    obj.awardsList = ((_b = obj.awardsList) !== null && _b !== void 0 ? _b : []).map((a) => {
        const award = Object.assign({}, a);
        for (const field of AWARD_LOCALIZED_FIELDS) {
            award[field] = pick(a[field], lang);
        }
        return award;
    });
    return obj;
};
// ---------- Section (title / highlightText / subTitle) ----------
const createAwards = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle, awardsList } = parseBody(req.body);
        const validatedData = awards_validation_1.awardsSchema.parse({
            title,
            highlightText,
            subTitle,
            awardsList,
        });
        const existing = yield awards_model_1.Awards.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existing) {
            return next(new appError_1.appError("Awards section already exists", 400));
        }
        const awards = yield awards_model_1.Awards.create(validatedData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Awards created successfully",
            data: awards,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createAwards = createAwards;
const getAllAwards = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const status = req.query.status;
        const list = yield awards_model_1.Awards.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0 ? "Awards retrieved successfully" : "No awards found",
            data: list.map((d) => localizeAwards(d, lang, status)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllAwards = getAllAwards;
const awardsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const awards = yield awards_model_1.Awards.findById(req.params.id);
        if (!awards) {
            return next(new appError_1.appError("Awards not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Awards retrieved successfully",
            data: localizeAwards(awards, req.query.lang, req.query.status),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.awardsById = awardsById;
// Updates only the section text (title / highlightText / subTitle)
const updateAwardsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = awards_validation_1.awardsUpdateSchema.parse({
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
        const updated = yield awards_model_1.Awards.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Awards not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Awards updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateAwardsById = updateAwardsById;
const deleteAwardsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const awards = yield awards_model_1.Awards.findByIdAndDelete(req.params.id);
        if (!awards) {
            return next(new appError_1.appError("Awards not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Awards deleted successfully",
            data: awards,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteAwardsById = deleteAwardsById;
// ---------- Single award ----------
// POST /:id/awards  (fields: yr, title, subTitle, status?)
const addAward = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { yr, title, subTitle, status } = parseBody(req.body);
        const validatedData = awards_validation_1.addAwardSchema.parse({ yr, title, subTitle, status });
        const updated = yield awards_model_1.Awards.findByIdAndUpdate(req.params.id, { $push: { awardsList: validatedData } }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Awards not found", 404));
        }
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Award added successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.addAward = addAward;
// PATCH /:id/awards/:awardId  (any of the award fields)
const updateAward = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, awardId } = req.params;
        const { yr, title, subTitle, status } = parseBody(req.body);
        const validatedData = awards_validation_1.updateAwardSchema.parse({
            yr,
            title,
            subTitle,
            status,
        });
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of AWARD_LOCALIZED_FIELDS) {
            const value = validatedData[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    $set[`awardsList.$.${field}.${lang}`] = value[lang];
                }
            });
        }
        if (validatedData.status) {
            $set["awardsList.$.status"] = validatedData.status;
        }
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield awards_model_1.Awards.findOneAndUpdate({ _id: id, "awardsList._id": awardId }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Award not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Award updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateAward = updateAward;
// DELETE /:id/awards/:awardId
const deleteAward = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, awardId } = req.params;
        const existing = yield awards_model_1.Awards.findOne({
            _id: id,
            "awardsList._id": awardId,
        });
        if (!existing) {
            return next(new appError_1.appError("Award not found", 404));
        }
        const updated = yield awards_model_1.Awards.findByIdAndUpdate(id, { $pull: { awardsList: { _id: awardId } } }, { new: true });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Award deleted successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteAward = deleteAward;
