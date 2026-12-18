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
exports.deleteWorkProcess = exports.updateWorkProcess = exports.getWorkProcessById = exports.getAllWorkProcess = exports.createWorkProcess = void 0;
const mongoose_1 = require("mongoose");
const appError_1 = require("../../errors/appError");
const workProcess_validation_1 = require("./workProcess.validation");
const workProcess_model_1 = require("./workProcess.model");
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
    obj.processList = ((_a = obj.processList) !== null && _a !== void 0 ? _a : []).map((p) => (Object.assign(Object.assign({}, p), { title: pick(p.title, lang), subTitle: pick(p.subTitle, lang) })));
    return obj;
};
const findDuplicate = (titleEn, excludeId) => workProcess_model_1.WorkProcess.exists(Object.assign({ "title.en": titleEn }, (excludeId && { _id: { $ne: excludeId } })));
const createWorkProcess = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = workProcess_validation_1.workProcessSchema.parse(req.body);
        if (yield findDuplicate(validated.title.en)) {
            return next(new appError_1.appError("Section already exists", 400));
        }
        const created = yield workProcess_model_1.WorkProcess.create(validated);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Work process created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createWorkProcess = createWorkProcess;
const getAllWorkProcess = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield workProcess_model_1.WorkProcess.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Work process retrieved successfully"
                : "No data found",
            data: data.map((d) => localizeDoc(d, req.query.lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllWorkProcess = getAllWorkProcess;
const getWorkProcessById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Invalid id", 400));
        }
        const doc = yield workProcess_model_1.WorkProcess.findById(id);
        if (!doc) {
            return next(new appError_1.appError("Not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Work process retrieved successfully",
            data: localizeDoc(doc, req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getWorkProcessById = getWorkProcessById;
const updateWorkProcess = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const id = String(req.params.id);
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Invalid id", 400));
        }
        const validated = workProcess_validation_1.updateWorkProcessSchema.parse(req.body);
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
        if (validated.processList)
            $set.processList = validated.processList;
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        if (((_a = validated.title) === null || _a === void 0 ? void 0 : _a.en) && (yield findDuplicate(validated.title.en, id))) {
            return next(new appError_1.appError("Section already exists", 400));
        }
        const updated = yield workProcess_model_1.WorkProcess.findByIdAndUpdate(id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Work process updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateWorkProcess = updateWorkProcess;
const deleteWorkProcess = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Invalid id", 400));
        }
        const doc = yield workProcess_model_1.WorkProcess.findByIdAndDelete(id);
        if (!doc) {
            return next(new appError_1.appError("Not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Work process deleted successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteWorkProcess = deleteWorkProcess;
