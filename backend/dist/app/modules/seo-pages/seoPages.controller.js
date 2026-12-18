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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteSeoPages = exports.updateSeoPages = exports.getByIdSeoPages = exports.getAllSeoPages = exports.createSeoPages = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const appError_1 = require("../../errors/appError");
const cloudinary_helpers_1 = require("../../utils/cloudinary.helpers");
const seopages_model_1 = require("./seopages.model");
const seoPages_validation_1 = require("./seoPages.validation");
const seoPages_constants_1 = require("./seoPages.constants");
const getUploads = (req) => {
    var _a;
    const files = ((_a = req.files) !== null && _a !== void 0 ? _a : {});
    return seoPages_constants_1.IMAGE_UPLOADS.flatMap(({ name, path }) => {
        var _a, _b;
        const url = (_b = (_a = files[name]) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.path;
        return url ? [{ path, url }] : [];
    });
};
const getImages = (doc) => seoPages_constants_1.IMAGE_UPLOADS.map(({ path }) => doc.get(path)).filter(Boolean);
// ?lang=en|ar -> plain strings instead of { en, ar }
const localize = (doc, lang) => {
    var _a, _b;
    const obj = doc.toJSON();
    if (!seoPages_constants_1.LANGS.includes(lang))
        return obj;
    for (const field of seoPages_constants_1.ALL_FIELDS) {
        obj[field] = ((_a = obj[field]) === null || _a === void 0 ? void 0 : _a[lang]) || ((_b = obj[field]) === null || _b === void 0 ? void 0 : _b.en) || "";
    }
    return obj;
};
const findActive = (id) => __awaiter(void 0, void 0, void 0, function* () {
    if (!mongoose_1.default.isValidObjectId(id)) {
        throw new appError_1.appError("Invalid SeoPages id", 400);
    }
    const doc = yield seopages_model_1.SEOPages.findById(id);
    if (!doc)
        throw new appError_1.appError("SeoPages not found", 404);
    return doc;
});
const createSeoPages = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const uploads = getUploads(req);
    let saved = false;
    try {
        const validated = seoPages_validation_1.SEOPagesSchema.parse((_a = req.body) !== null && _a !== void 0 ? _a : {});
        // only one SEO document is allowed
        if (yield seopages_model_1.SEOPages.exists({ isDeleted: { $ne: true } })) {
            throw new appError_1.appError("SeoPages already exists, update it instead", 400);
        }
        const doc = new seopages_model_1.SEOPages(validated);
        uploads.forEach(({ path, url }) => doc.set(path, url));
        yield doc.save();
        saved = true;
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "SeoPages created successfully",
            data: doc,
        });
    }
    catch (error) {
        if (!saved)
            yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(uploads.map((u) => u.url));
        next(error);
    }
});
exports.createSeoPages = createSeoPages;
const getAllSeoPages = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield seopages_model_1.SEOPages.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "SeoPages retrieved successfully",
            data: data.map((d) => localize(d, req.query.lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllSeoPages = getAllSeoPages;
const getByIdSeoPages = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield findActive(req.params.id);
        if (doc.isDeleted)
            throw new appError_1.appError("SeoPages not found", 404);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "SeoPages retrieved successfully",
            data: localize(doc, req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getByIdSeoPages = getByIdSeoPages;
const updateSeoPages = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const uploads = getUploads(req);
    let saved = false;
    try {
        const validated = seoPages_validation_1.SEOPagesSchema.parse((_a = req.body) !== null && _a !== void 0 ? _a : {});
        const doc = yield findActive(req.params.id);
        const oldImages = getImages(doc);
        // dot notation so updating only "ar" doesn't wipe "en"
        const changes = [];
        for (const [field, value] of Object.entries(validated)) {
            if (value === undefined)
                continue;
            if (field === "isDeleted") {
                changes.push([field, value]);
                continue;
            }
            for (const [lang, text] of Object.entries(value)) {
                if (text !== undefined)
                    changes.push([`${field}.${lang}`, text]);
            }
        }
        uploads.forEach(({ path, url }) => changes.push([path, url]));
        if (changes.length === 0) {
            throw new appError_1.appError("No data provided to update", 400);
        }
        changes.forEach(([path, value]) => doc.set(path, value));
        yield doc.save();
        saved = true;
        // delete replaced images only after a successful save
        const inUse = getImages(doc);
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(oldImages.filter((u) => !inUse.includes(u)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "SeoPages updated successfully",
            data: doc,
        });
    }
    catch (error) {
        if (!saved)
            yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(uploads.map((u) => u.url));
        next(error);
    }
});
exports.updateSeoPages = updateSeoPages;
const deleteSeoPages = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield findActive(req.params.id);
        yield doc.deleteOne();
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(getImages(doc));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "SeoPages deleted successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteSeoPages = deleteSeoPages;
