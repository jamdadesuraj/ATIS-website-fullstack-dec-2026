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
exports.deleteIndustry = exports.updateIndustry = exports.getIndustryById = exports.createIndustry = exports.updateSection = exports.getIndustries = exports.createSection = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const appError_1 = require("../../errors/appError");
const sanitize_helpers_1 = require("../../utils/sanitize.helpers");
const cloudinary_helpers_1 = require("../../utils/cloudinary.helpers");
const industries_validation_1 = require("./industries.validation");
const industries_model_1 = require("./industries.model");
const SECTION_FIELDS = ["title", "highlightText", "subTitle"];
const LOCALIZED_FIELDS = [
    "title",
    "highlightText",
    "subTitle",
    "shortDesc",
    "challengesTitle",
    "whyTitle",
    "desc",
];
const ARRAY_FIELDS = ["challenges", "Why", "counter"];
const isLang = (v) => v === "en" || v === "ar";
// uploaded file with upload.single("img")
const getUploads = (req) => req.file ? [req.file.path] : [];
// text fields come from bracket notation; arrays come as JSON strings in form-data
const readIndustryBody = (body) => (Object.assign(Object.assign(Object.assign({}, Object.fromEntries(LOCALIZED_FIELDS.map((f) => [f, body[f]]))), Object.fromEntries(ARRAY_FIELDS.map((f) => [f, (0, cloudinary_helpers_1.parseJson)(body[f], f)]))), { isDeleted: body.isDeleted }));
const pick = (value, lang) => (value === null || value === void 0 ? void 0 : value[lang]) || (value === null || value === void 0 ? void 0 : value.en) || "";
// plain industry object -> plain strings for the chosen language
const localizeIndustryObj = (obj, lang) => {
    var _a, _b, _c;
    if (!isLang(lang))
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        if (obj[field])
            obj[field] = pick(obj[field], lang);
    }
    obj.challenges = ((_a = obj.challenges) !== null && _a !== void 0 ? _a : []).map((r) => ({
        label: pick(r.label, lang),
    }));
    obj.Why = ((_b = obj.Why) !== null && _b !== void 0 ? _b : []).map((r) => ({
        label: pick(r.label, lang),
    }));
    obj.counter = ((_c = obj.counter) !== null && _c !== void 0 ? _c : []).map((r) => ({
        label: pick(r.label, lang),
        value: pick(r.value, lang),
    }));
    return obj;
};
// ?lang=en|ar -> plain strings instead of { en, ar }
const localizeSection = (doc, lang) => {
    var _a;
    const obj = doc.toJSON();
    obj.industry = ((_a = obj.industry) !== null && _a !== void 0 ? _a : [])
        .filter((i) => !i.isDeleted)
        .map((i) => localizeIndustryObj(i, lang));
    if (isLang(lang)) {
        for (const field of SECTION_FIELDS) {
            if (obj[field])
                obj[field] = pick(obj[field], lang);
        }
    }
    return obj;
};
const findSection = () => __awaiter(void 0, void 0, void 0, function* () {
    const section = yield industries_model_1.Industries.findOne({ isDeleted: { $ne: true } });
    if (!section) {
        throw new appError_1.appError("Industries section not found. Create it first", 404);
    }
    return section;
});
const findItem = (section, industryId) => {
    if (!mongoose_1.default.isValidObjectId(industryId)) {
        throw new appError_1.appError("Invalid industry id", 400);
    }
    const item = section.industry.find((i) => String(i._id) === industryId && !i.isDeleted);
    if (!item)
        throw new appError_1.appError("Industry not found", 404);
    return item;
};
/* =====================  SECTION  ===================== */
const createSection = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = industries_validation_1.createSectionSchema.parse(req.body);
        const exists = yield industries_model_1.Industries.exists({ isDeleted: { $ne: true } });
        if (exists) {
            throw new appError_1.appError("Industries section already exists", 400);
        }
        const created = yield industries_model_1.Industries.create(Object.assign(Object.assign({}, validated), { industry: [] }));
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Industries section created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createSection = createSection;
const getIndustries = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const section = yield industries_model_1.Industries.findOne({ isDeleted: { $ne: true } });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: section
                ? "Industries retrieved successfully"
                : "No industries found",
            data: section
                ? localizeSection(section, req.query.lang)
                : null,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getIndustries = getIndustries;
const updateSection = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = industries_validation_1.updateSectionSchema.parse(req.body);
        const section = yield findSection();
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const changes = {};
        for (const field of SECTION_FIELDS) {
            const value = validated[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                const text = value[lang];
                if (text !== undefined)
                    changes[`${field}.${lang}`] = text;
            });
        }
        if (validated.isDeleted !== undefined) {
            changes.isDeleted = validated.isDeleted;
        }
        if (Object.keys(changes).length === 0) {
            throw new appError_1.appError("No data provided to update", 400);
        }
        Object.entries(changes).forEach(([path, value]) => {
            section.set(path, value);
        });
        const updated = yield section.save();
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Industries section updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateSection = updateSection;
/* =====================  INDUSTRY ITEMS  ===================== */
const createIndustry = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const uploads = getUploads(req);
    let saved = false;
    try {
        const [img] = uploads;
        if (!img) {
            throw new appError_1.appError("Image is required", 400);
        }
        const validated = industries_validation_1.industrySchema.parse(Object.assign(Object.assign({}, readIndustryBody(req.body)), { img }));
        const section = yield findSection();
        const duplicate = section.industry.some((i) => !i.isDeleted && i.title.en === validated.title.en);
        if (duplicate) {
            throw new appError_1.appError("Industry already exists", 400);
        }
        if (validated.desc) {
            validated.desc = {
                en: (0, sanitize_helpers_1.cleanHtml)(validated.desc.en),
                ar: (0, sanitize_helpers_1.cleanHtml)(validated.desc.ar),
            };
        }
        section.industry.push(validated);
        const updated = yield section.save();
        saved = true;
        const created = updated.industry[updated.industry.length - 1];
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Industry created successfully",
            data: created,
        });
    }
    catch (error) {
        if (!saved)
            yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(uploads); // don't orphan uploads
        next(error);
    }
});
exports.createIndustry = createIndustry;
const getIndustryById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const section = yield findSection();
        const item = findItem(section, req.params.industryId);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Industry retrieved successfully",
            data: localizeIndustryObj(item.toJSON(), req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getIndustryById = getIndustryById;
const updateIndustry = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const uploads = getUploads(req);
    let saved = false;
    try {
        const section = yield findSection();
        const item = findItem(section, req.params.industryId);
        const validated = industries_validation_1.updateIndustrySchema.parse(readIndustryBody(req.body));
        const oldImg = item.img;
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const changes = {};
        for (const field of LOCALIZED_FIELDS) {
            const value = validated[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                const text = value[lang];
                if (text === undefined)
                    return;
                changes[`${field}.${lang}`] = field === "desc" ? (0, sanitize_helpers_1.cleanHtml)(text) : text;
            });
        }
        for (const field of ARRAY_FIELDS) {
            if (validated[field])
                changes[field] = validated[field];
        }
        if (validated.isDeleted !== undefined) {
            changes.isDeleted = validated.isDeleted;
        }
        if (uploads[0])
            changes.img = uploads[0];
        if (Object.keys(changes).length === 0) {
            throw new appError_1.appError("No data provided to update", 400);
        }
        Object.entries(changes).forEach(([path, value]) => {
            item.set(path, value);
        });
        yield section.save(); // runs all schema validators
        saved = true;
        // Delete the replaced image only after a successful DB update
        if (uploads[0] && oldImg) {
            yield (0, cloudinary_helpers_1.deleteCloudinaryImages)([oldImg]);
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Industry updated successfully",
            data: item,
        });
    }
    catch (error) {
        if (!saved)
            yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(uploads); // don't orphan new uploads
        next(error);
    }
});
exports.updateIndustry = updateIndustry;
const deleteIndustry = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const section = yield findSection();
        const item = findItem(section, req.params.industryId);
        const removed = item.toJSON();
        const img = item.img;
        section.industry.pull(item._id);
        yield section.save();
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)([img]);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Industry deleted successfully",
            data: removed,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteIndustry = deleteIndustry;
