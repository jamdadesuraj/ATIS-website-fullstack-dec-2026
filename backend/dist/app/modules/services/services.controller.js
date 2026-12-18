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
exports.deleteService = exports.updateService = exports.getServiceById = exports.createService = exports.updateSection = exports.getServices = exports.createSection = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const appError_1 = require("../../errors/appError");
const sanitize_helpers_1 = require("../../utils/sanitize.helpers");
const cloudinary_helpers_1 = require("../../utils/cloudinary.helpers");
const services_validation_1 = require("./services.validation");
const services_model_1 = require("./services.model");
const SECTION_FIELDS = ["title", "highlightText", "subTitle"];
const LOCALIZED_FIELDS = [
    "serviceName",
    "subTitle",
    "shortDesc",
    "desc",
    "StrategyTitle",
    "StrategySubTitle",
];
const isLang = (v) => v === "en" || v === "ar";
// uploaded files with upload.fields([{ name: "img" }, { name: "strategyImages" }])
const getUploads = (req) => {
    var _a, _b, _c, _d;
    const files = ((_a = req.files) !== null && _a !== void 0 ? _a : {});
    const img = (_c = (_b = files.img) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.path;
    const strategyImages = ((_d = files.strategyImages) !== null && _d !== void 0 ? _d : []).map((f) => f.path);
    return {
        img,
        strategyImages,
        all: img ? [img, ...strategyImages] : strategyImages,
    };
};
// text fields come from bracket notation; arrays come as JSON strings in form-data
const readServiceBody = (body) => (Object.assign(Object.assign({}, Object.fromEntries(LOCALIZED_FIELDS.map((f) => [f, body[f]]))), { includes: (0, cloudinary_helpers_1.parseJson)(body.includes, "includes"), Strategy: (0, cloudinary_helpers_1.parseJson)(body.Strategy, "Strategy"), isDeleted: body.isDeleted }));
// Items with "img" keep that image; items without it take the next uploaded file
const attachStrategyImages = (items, uploaded, existing) => {
    const queue = [...uploaded];
    const result = items.map((item) => {
        if (item.img) {
            if (!existing.includes(item.img)) {
                throw new appError_1.appError(`Unknown strategy image: ${item.img}`, 400);
            }
            return { title: item.title, img: item.img };
        }
        const img = queue.shift();
        if (!img) {
            throw new appError_1.appError("Each new strategy item needs an image", 400);
        }
        return { title: item.title, img };
    });
    if (queue.length > 0) {
        throw new appError_1.appError("Too many strategy images uploaded", 400);
    }
    return result;
};
const pick = (value, lang) => (value === null || value === void 0 ? void 0 : value[lang]) || (value === null || value === void 0 ? void 0 : value.en) || "";
// plain service object -> plain strings for the chosen language
const localizeServiceObj = (obj, lang) => {
    var _a, _b;
    if (!isLang(lang))
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        if (obj[field])
            obj[field] = pick(obj[field], lang);
    }
    obj.includes = ((_a = obj.includes) !== null && _a !== void 0 ? _a : []).map((item) => ({
        label: pick(item.label, lang),
    }));
    obj.Strategy = ((_b = obj.Strategy) !== null && _b !== void 0 ? _b : []).map((item) => ({
        title: pick(item.title, lang),
        img: item.img,
    }));
    return obj;
};
// ?lang=en|ar -> plain strings instead of { en, ar }
const localizeSection = (doc, lang) => {
    var _a;
    const obj = doc.toJSON();
    obj.service = ((_a = obj.service) !== null && _a !== void 0 ? _a : [])
        .filter((s) => !s.isDeleted)
        .map((s) => localizeServiceObj(s, lang));
    if (isLang(lang)) {
        for (const field of SECTION_FIELDS) {
            if (obj[field])
                obj[field] = pick(obj[field], lang);
        }
    }
    return obj;
};
const findSection = () => __awaiter(void 0, void 0, void 0, function* () {
    const section = yield services_model_1.Services.findOne({ isDeleted: { $ne: true } });
    if (!section) {
        throw new appError_1.appError("Services section not found. Create it first", 404);
    }
    return section;
});
const findItem = (section, serviceId) => {
    if (!mongoose_1.default.isValidObjectId(serviceId)) {
        throw new appError_1.appError("Invalid service id", 400);
    }
    const item = section.service.find((s) => String(s._id) === serviceId && !s.isDeleted);
    if (!item)
        throw new appError_1.appError("Service not found", 404);
    return item;
};
/* =====================  SECTION  ===================== */
const createSection = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = services_validation_1.createSectionSchema.parse(req.body);
        const exists = yield services_model_1.Services.exists({ isDeleted: { $ne: true } });
        if (exists) {
            throw new appError_1.appError("Services section already exists", 400);
        }
        const created = yield services_model_1.Services.create(Object.assign(Object.assign({}, validated), { service: [] }));
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Services section created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createSection = createSection;
const getServices = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const section = yield services_model_1.Services.findOne({ isDeleted: { $ne: true } });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: section
                ? "Services retrieved successfully"
                : "No services found",
            data: section
                ? localizeSection(section, req.query.lang)
                : null,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getServices = getServices;
const updateSection = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = services_validation_1.updateSectionSchema.parse(req.body);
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
            message: "Services section updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateSection = updateSection;
/* =====================  SERVICE ITEMS  ===================== */
const createService = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const uploads = getUploads(req);
    let saved = false;
    try {
        if (!uploads.img) {
            throw new appError_1.appError("Main image is required", 400);
        }
        const validated = services_validation_1.serviceSchema.parse(Object.assign(Object.assign({}, readServiceBody(req.body)), { img: uploads.img }));
        const Strategy = attachStrategyImages(validated.Strategy, uploads.strategyImages, []);
        const section = yield findSection();
        const duplicate = section.service.some((s) => !s.isDeleted && s.serviceName.en === validated.serviceName.en);
        if (duplicate) {
            throw new appError_1.appError("Service already exists", 400);
        }
        if (validated.desc) {
            validated.desc = {
                en: (0, sanitize_helpers_1.cleanHtml)(validated.desc.en),
                ar: (0, sanitize_helpers_1.cleanHtml)(validated.desc.ar),
            };
        }
        section.service.push(Object.assign(Object.assign({}, validated), { Strategy }));
        const updated = yield section.save();
        saved = true;
        const created = updated.service[updated.service.length - 1];
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Service created successfully",
            data: created,
        });
    }
    catch (error) {
        // don't orphan uploads
        if (!saved)
            yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(uploads.all);
        next(error);
    }
});
exports.createService = createService;
const getServiceById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const section = yield findSection();
        const item = findItem(section, req.params.serviceId);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Service retrieved successfully",
            data: localizeServiceObj(item.toJSON(), req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getServiceById = getServiceById;
const updateService = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const uploads = getUploads(req);
    let saved = false;
    try {
        const section = yield findSection();
        const item = findItem(section, req.params.serviceId);
        const validated = services_validation_1.updateServiceSchema.parse(readServiceBody(req.body));
        const oldStrategyImages = item.Strategy.map((s) => s.img);
        const oldImages = [item.img, ...oldStrategyImages];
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
        if (validated.includes)
            changes.includes = validated.includes;
        if (validated.isDeleted !== undefined) {
            changes.isDeleted = validated.isDeleted;
        }
        if (uploads.img)
            changes.img = uploads.img;
        if (validated.Strategy) {
            changes.Strategy = attachStrategyImages(validated.Strategy, uploads.strategyImages, oldStrategyImages);
        }
        else if (uploads.strategyImages.length > 0) {
            throw new appError_1.appError("Send Strategy along with strategyImages", 400);
        }
        if (Object.keys(changes).length === 0) {
            throw new appError_1.appError("No data provided to update", 400);
        }
        Object.entries(changes).forEach(([path, value]) => {
            item.set(path, value);
        });
        yield section.save(); // runs all schema validators
        saved = true;
        // Delete replaced images only after a successful DB update
        const inUse = [item.img, ...item.Strategy.map((s) => s.img)];
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(oldImages.filter((u) => !inUse.includes(u)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Service updated successfully",
            data: item,
        });
    }
    catch (error) {
        // don't orphan new uploads
        if (!saved)
            yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(uploads.all);
        next(error);
    }
});
exports.updateService = updateService;
const deleteService = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const section = yield findSection();
        const item = findItem(section, req.params.serviceId);
        const removed = item.toJSON();
        const images = [
            item.img,
            ...item.Strategy.map((s) => s.img),
        ];
        section.service.pull(item._id);
        yield section.save();
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(images);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Service deleted successfully",
            data: removed,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteService = deleteService;
