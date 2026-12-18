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
exports.deleteTrasformation = exports.updateTrasformation = exports.getTrasformationById = exports.createTrasformation = exports.updateSection = exports.getAITrasformation = exports.createSection = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const aiTrasformation_model_1 = require("./aiTrasformation.model");
const appError_1 = require("../../errors/appError");
const aiTrasformation_validation_1 = require("./aiTrasformation.validation");
const cloudinary_1 = require("../../config/cloudinary");
const SECTION_FIELDS = ["title", "highlightText", "subTitle"];
// These item fields are { en, ar } objects. `status` is a plain string.
const LOCALIZED_FIELDS = [
    "title",
    "subTitle",
    "name",
    "desc",
    "strategyTitle",
    "highlightText",
    "strategySubTitle",
];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, "includes", "strategies"];
const isLang = (v) => v === "en" || v === "ar";
// "https://res.cloudinary.com/x/image/upload/v123/folder/abc.jpg" -> "folder/abc"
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
// Uploaded files from upload.fields([...]):
// { img: [file], strategyImg0: [file], strategyImg1: [file], ... }
const getFiles = (req) => { var _a; return (_a = req.files) !== null && _a !== void 0 ? _a : {}; };
// URLs of every file uploaded in this request
const getUploadedUrls = (req) => Object.values(getFiles(req))
    .flat()
    .map((f) => f.path);
// Delete a list of URLs (duplicates removed)
const deleteMany = (urls) => __awaiter(void 0, void 0, void 0, function* () {
    const unique = Array.from(new Set(urls.filter((u) => !!u)));
    yield Promise.all(unique.map((u) => deleteCloudinaryMedia(u)));
});
// New image for strategy card number `index`, if one was uploaded
const getStrategyFile = (files, index) => { var _a, _b; return (_b = (_a = files[`strategyImg${index}`]) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.path; };
// multipart/form-data sends objects as JSON strings -> parse them safely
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
// plain item object -> plain strings for the chosen language
const localizeItemObj = (obj, lang) => {
    var _a, _b;
    if (!isLang(lang))
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        obj[field] = pick(obj[field], lang);
    }
    obj.includes = ((_a = obj.includes) !== null && _a !== void 0 ? _a : []).map((i) => (Object.assign(Object.assign({}, i), { label: pick(i.label, lang) })));
    obj.strategies = ((_b = obj.strategies) !== null && _b !== void 0 ? _b : []).map((s) => (Object.assign(Object.assign({}, s), { name: pick(s.name, lang) })));
    return obj;
};
// ?lang=en|ar -> plain strings instead of { en, ar }
// ?status=active|inactive -> only items with that status
const localizeSection = (doc, lang, status) => {
    var _a;
    const obj = doc.toJSON();
    obj.trasformation = ((_a = obj.trasformation) !== null && _a !== void 0 ? _a : [])
        .filter((t) => status === "active" || status === "inactive" ? t.status === status : true)
        .map((t) => localizeItemObj(t, lang));
    if (isLang(lang)) {
        for (const field of SECTION_FIELDS) {
            obj[field] = pick(obj[field], lang);
        }
    }
    return obj;
};
const findSection = () => __awaiter(void 0, void 0, void 0, function* () {
    const section = yield aiTrasformation_model_1.AITrasformation.findOne();
    if (!section) {
        throw new appError_1.appError("AI Trasformation section not found. Create it first", 404);
    }
    return section;
});
const findItem = (section, itemId) => {
    if (!mongoose_1.default.isValidObjectId(itemId)) {
        throw new appError_1.appError("Invalid AI Trasformation id", 400);
    }
    const item = section.trasformation.find((t) => String(t._id) === itemId);
    if (!item)
        throw new appError_1.appError("AI Trasformation not found", 404);
    return item;
};
/* =====================  SECTION  ===================== */
const createSection = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = aiTrasformation_validation_1.createSectionSchema.parse(req.body);
        const exists = yield aiTrasformation_model_1.AITrasformation.exists({});
        if (exists) {
            throw new appError_1.appError("AI Trasformation section already exists", 400);
        }
        const created = yield aiTrasformation_model_1.AITrasformation.create(Object.assign(Object.assign({}, validated), { trasformation: [] }));
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "AI Trasformation section created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createSection = createSection;
const getAITrasformation = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const section = yield aiTrasformation_model_1.AITrasformation.findOne();
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: section
                ? "AI Trasformation retrieved successfully"
                : "No AI Trasformation found",
            data: section
                ? localizeSection(section, req.query.lang, req.query.status)
                : null,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAITrasformation = getAITrasformation;
const updateSection = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = aiTrasformation_validation_1.updateSectionSchema.parse(req.body);
        const section = yield findSection();
        // Flatten to dot-notation so updating only "ar" doesn't wipe "en"
        const changes = {};
        for (const field of SECTION_FIELDS) {
            const value = validated[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    changes[`${field}.${lang}`] = value[lang];
                }
            });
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
            message: "AI Trasformation section updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateSection = updateSection;
/* =====================  ITEMS (trasformation[])  ===================== */
const createTrasformation = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    let saved = false;
    try {
        const { title, subTitle, name, desc, includes, strategyTitle, highlightText, strategySubTitle, strategies, status, } = parseBody(req.body);
        const files = getFiles(req);
        const img = (_b = (_a = files.img) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.path; // optional banner image
        const validatedData = aiTrasformation_validation_1.aiTrasformationSchema.parse({
            title,
            subTitle,
            name,
            desc,
            includes,
            img,
            strategyTitle,
            highlightText,
            strategySubTitle,
            strategies,
            status,
        });
        // Card images come only from uploaded files (strategyImg0, strategyImg1, ...)
        const finalStrategies = ((_c = validatedData.strategies) !== null && _c !== void 0 ? _c : []).map((s, i) => ({
            name: s.name,
            img: getStrategyFile(files, i),
        }));
        const section = yield findSection();
        const duplicate = section.trasformation.some((t) => t.title.en === validatedData.title.en &&
            t.title.ar === validatedData.title.ar);
        if (duplicate) {
            throw new appError_1.appError("AI Trasformation already exists", 400);
        }
        section.trasformation.push(Object.assign(Object.assign({}, validatedData), { strategies: finalStrategies }));
        const updated = yield section.save();
        saved = true;
        const created = updated.trasformation[updated.trasformation.length - 1];
        // Remove uploads that were not used (e.g. image for a card that doesn't exist)
        const used = new Set([
            img,
            ...finalStrategies.map((s) => s.img),
        ]);
        yield deleteMany(getUploadedUrls(req).filter((u) => !used.has(u)));
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "AI Trasformation created successfully",
            data: created,
        });
    }
    catch (error) {
        if (!saved)
            yield deleteMany(getUploadedUrls(req)); // don't orphan uploads
        next(error);
    }
});
exports.createTrasformation = createTrasformation;
const getTrasformationById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const section = yield findSection();
        const item = findItem(section, req.params.trasformationId);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "AI Trasformation retrieved successfully",
            data: localizeItemObj(item.toJSON(), req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getTrasformationById = getTrasformationById;
const updateTrasformation = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e;
    let saved = false;
    try {
        const section = yield findSection();
        const item = findItem(section, req.params.trasformationId);
        // images this item owns before the update
        const oldImages = [
            item.img,
            ...((_a = item.strategies) !== null && _a !== void 0 ? _a : []).map((s) => s.img),
        ];
        const { title, subTitle, name, desc, includes, strategyTitle, highlightText, strategySubTitle, strategies, status, } = parseBody(req.body);
        const files = getFiles(req);
        const newImg = (_c = (_b = files.img) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.path;
        const validatedData = aiTrasformation_validation_1.aiTrasformationUpdateSchema.parse(Object.assign({ title,
            subTitle,
            name,
            desc,
            includes,
            strategyTitle,
            highlightText,
            strategySubTitle,
            strategies,
            status }, (newImg && { img: newImg })));
        // Flatten to dot-notation so updating only "ar" doesn't wipe "en"
        const changes = {};
        for (const field of LOCALIZED_FIELDS) {
            const value = validatedData[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    changes[`${field}.${lang}`] = value[lang];
                }
            });
        }
        if (validatedData.includes)
            changes.includes = validatedData.includes;
        if (validatedData.img)
            changes.img = validatedData.img;
        if (validatedData.status)
            changes.status = validatedData.status;
        // Cards: a new file wins; otherwise keep the old image, but only if the
        // URL really belongs to this item
        if (validatedData.strategies) {
            const ownUrls = new Set(((_d = item.strategies) !== null && _d !== void 0 ? _d : [])
                .map((s) => s.img)
                .filter((u) => !!u));
            changes.strategies = validatedData.strategies.map((s, i) => {
                var _a;
                return ({
                    name: s.name,
                    img: (_a = getStrategyFile(files, i)) !== null && _a !== void 0 ? _a : (s.img && ownUrls.has(s.img) ? s.img : undefined),
                });
            });
        }
        if (Object.keys(changes).length === 0) {
            throw new appError_1.appError("No data provided to update", 400);
        }
        Object.entries(changes).forEach(([path, value]) => {
            item.set(path, value);
        });
        yield section.save(); // runs all schema validators
        saved = true;
        // After a successful update, delete every image that is no longer used:
        // replaced banner, replaced / removed card images, and unused uploads
        const keep = new Set([item.img, ...((_e = item.strategies) !== null && _e !== void 0 ? _e : []).map((s) => s.img)].filter((u) => !!u));
        yield deleteMany([...oldImages, ...getUploadedUrls(req)].filter((u) => !!u && !keep.has(u)));
        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "AI Trasformation updated successfully",
            data: item,
        });
    }
    catch (error) {
        if (!saved)
            yield deleteMany(getUploadedUrls(req)); // don't orphan the new uploads
        next(error);
    }
});
exports.updateTrasformation = updateTrasformation;
const deleteTrasformation = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const section = yield findSection();
        const item = findItem(section, req.params.trasformationId);
        const removed = item.toJSON();
        const images = [
            item.img,
            ...((_a = item.strategies) !== null && _a !== void 0 ? _a : []).map((s) => s.img),
        ];
        section.trasformation.pull(item._id);
        yield section.save();
        yield deleteMany(images);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "AI Trasformation deleted successfully",
            data: removed,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteTrasformation = deleteTrasformation;
