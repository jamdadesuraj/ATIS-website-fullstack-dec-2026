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
exports.deleteWhyChooseUs = exports.updateWhyChooseUs = exports.getWhyChooseUsById = exports.getAllWhyChooseUs = exports.createWhyChooseUs = void 0;
const mongoose_1 = require("mongoose");
const appError_1 = require("../../errors/appError");
const whyUs_validation_1 = require("./whyUs.validation");
const whyUs_model_1 = require("./whyUs.model");
const FIELDS = ["title", "highlightText", "subTitle"];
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
const parseBody = (body = {}) => ({
    title: parseJson(body.title, "title"),
    highlightText: parseJson(body.highlightText, "highlightText"),
    subTitle: parseJson(body.subTitle, "subTitle"),
    features: parseJson(body.features, "features"),
});
// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value, lang) => { var _a, _b; return (_b = (_a = value === null || value === void 0 ? void 0 : value[lang]) !== null && _a !== void 0 ? _a : value === null || value === void 0 ? void 0 : value.en) !== null && _b !== void 0 ? _b : ""; };
const localizeDoc = (doc, lang) => {
    var _a;
    const obj = doc.toJSON();
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of FIELDS) {
        obj[field] = pick(obj[field], lang);
    }
    obj.features = ((_a = obj.features) !== null && _a !== void 0 ? _a : []).map((f) => (Object.assign(Object.assign({}, f), { title: pick(f.title, lang), desc: pick(f.desc, lang) })));
    return obj;
};
const findDuplicate = (titleEn, excludeId) => whyUs_model_1.WhyChooseUs.exists(Object.assign({ "title.en": titleEn, isDeleted: { $ne: true } }, (excludeId && { _id: { $ne: excludeId } })));
const createWhyChooseUs = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = whyUs_validation_1.whyChooseUsSchema.parse(parseBody(req.body));
        if (yield findDuplicate(validated.title.en)) {
            return next(new appError_1.appError("Section already exists", 400));
        }
        const created = yield whyUs_model_1.WhyChooseUs.create(validated);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Why choose us created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createWhyChooseUs = createWhyChooseUs;
const getAllWhyChooseUs = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield whyUs_model_1.WhyChooseUs.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Why choose us retrieved successfully"
                : "No data found",
            data: data.map((d) => localizeDoc(d, req.query.lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllWhyChooseUs = getAllWhyChooseUs;
const getWhyChooseUsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Invalid id", 400));
        }
        const doc = yield whyUs_model_1.WhyChooseUs.findOne({
            _id: id,
            isDeleted: { $ne: true },
        });
        if (!doc) {
            return next(new appError_1.appError("Not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Why choose us retrieved successfully",
            data: localizeDoc(doc, req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getWhyChooseUsById = getWhyChooseUsById;
const updateWhyChooseUs = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const id = String(req.params.id);
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Invalid id", 400));
        }
        const validated = whyUs_validation_1.updateWhyChooseUsSchema.parse(parseBody(req.body));
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of FIELDS) {
            const value = validated[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    $set[`${field}.${lang}`] = value[lang];
                }
            });
        }
        if (validated.features)
            $set.features = validated.features;
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        if (((_a = validated.title) === null || _a === void 0 ? void 0 : _a.en) && (yield findDuplicate(validated.title.en, id))) {
            return next(new appError_1.appError("Section already exists", 400));
        }
        const updated = yield whyUs_model_1.WhyChooseUs.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Why choose us updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateWhyChooseUs = updateWhyChooseUs;
// soft delete, using the isDeleted flag
const deleteWhyChooseUs = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Invalid id", 400));
        }
        const doc = yield whyUs_model_1.WhyChooseUs.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }, { new: true });
        if (!doc) {
            return next(new appError_1.appError("Not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Why choose us deleted successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteWhyChooseUs = deleteWhyChooseUs;
