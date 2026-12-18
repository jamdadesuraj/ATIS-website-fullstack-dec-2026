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
exports.deleteCareerBenefits = exports.updateCareerBenefits = exports.getCareerBenefitsById = exports.getAllCareerBenefits = exports.createCareerBenefits = void 0;
const mongoose_1 = require("mongoose");
const appError_1 = require("../../errors/appError");
const careerBenifits_validation_1 = require("./careerBenifits.validation");
const careerBenifits_model_1 = require("./careerBenifits.model");
const FIELDS = ["title", "highlightText", "subTitle"];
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
    obj.featuresList = ((_a = obj.featuresList) !== null && _a !== void 0 ? _a : []).map((p) => (Object.assign(Object.assign({}, p), { title: pick(p.title, lang), subTitle: pick(p.subTitle, lang) })));
    return obj;
};
const findDuplicate = (titleEn, excludeId) => careerBenifits_model_1.CareerBenefits.exists(Object.assign({ "title.en": titleEn }, (excludeId && { _id: { $ne: excludeId } })));
const createCareerBenefits = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = careerBenifits_validation_1.careerBenefitsSchema.parse(req.body);
        if (yield findDuplicate(validated.title.en)) {
            return next(new appError_1.appError("Section already exists", 400));
        }
        const created = yield careerBenifits_model_1.CareerBenefits.create(validated);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Career benefits created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createCareerBenefits = createCareerBenefits;
const getAllCareerBenefits = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield careerBenifits_model_1.CareerBenefits.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Career benefits retrieved successfully"
                : "No data found",
            data: data.map((d) => localizeDoc(d, req.query.lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllCareerBenefits = getAllCareerBenefits;
const getCareerBenefitsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Invalid id", 400));
        }
        const doc = yield careerBenifits_model_1.CareerBenefits.findById(id);
        if (!doc) {
            return next(new appError_1.appError("Not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Career benefits retrieved successfully",
            data: localizeDoc(doc, req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getCareerBenefitsById = getCareerBenefitsById;
const updateCareerBenefits = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const id = String(req.params.id);
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Invalid id", 400));
        }
        const validated = careerBenifits_validation_1.updateCareerBenefitsSchema.parse(req.body);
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
        if (validated.featuresList)
            $set.featuresList = validated.featuresList;
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        if (((_a = validated.title) === null || _a === void 0 ? void 0 : _a.en) && (yield findDuplicate(validated.title.en, id))) {
            return next(new appError_1.appError("Section already exists", 400));
        }
        const updated = yield careerBenifits_model_1.CareerBenefits.findByIdAndUpdate(id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Career benefits updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateCareerBenefits = updateCareerBenefits;
const deleteCareerBenefits = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Invalid id", 400));
        }
        const doc = yield careerBenifits_model_1.CareerBenefits.findByIdAndDelete(id);
        if (!doc) {
            return next(new appError_1.appError("Not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Career benefits deleted successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteCareerBenefits = deleteCareerBenefits;
