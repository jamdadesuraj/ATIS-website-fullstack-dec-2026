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
exports.deletePortfolioItem = exports.updatePortfolioItem = exports.addPortfolioItem = exports.deletePortfolioById = exports.updatePortfolioById = exports.portfolioById = exports.getAllPortfolio = exports.createPortfolio = void 0;
const ourPotfolio_model_1 = require("./ourPotfolio.model");
const appError_1 = require("../../errors/appError");
const ourPotfolio_validation_1 = require("./ourPotfolio.validation");
const cloudinary_1 = require("../../config/cloudinary");
// { en, ar } fields of the section
const SECTION_FIELDS = ["title", "highlightText", "subTitle"];
// { en, ar } fields of one project card
const ITEM_FIELDS = ["category", "projectName"];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...SECTION_FIELDS, ...ITEM_FIELDS];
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
// Delete the file uploaded in this request (used on errors / early exits)
const deleteUploadedFile = (req) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    yield deleteCloudinaryMedia((_a = req.file) === null || _a === void 0 ? void 0 : _a.path);
});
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
// ?lang=en|ar -> plain strings instead of { en, ar }
// ?portfolioStatus=active|inactive -> only return projects with that status
const localizePortfolio = (doc, lang, portfolioStatus) => {
    var _a, _b, _c, _d, _e, _f;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (portfolioStatus === "active" || portfolioStatus === "inactive") {
        obj.portfolioList = ((_a = obj.portfolioList) !== null && _a !== void 0 ? _a : []).filter((p) => { var _a; return ((_a = p.status) !== null && _a !== void 0 ? _a : "active") === portfolioStatus; });
    }
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of SECTION_FIELDS) {
        obj[field] = (_e = (_c = (_b = obj[field]) === null || _b === void 0 ? void 0 : _b[lang]) !== null && _c !== void 0 ? _c : (_d = obj[field]) === null || _d === void 0 ? void 0 : _d.en) !== null && _e !== void 0 ? _e : "";
    }
    obj.portfolioList = ((_f = obj.portfolioList) !== null && _f !== void 0 ? _f : []).map((p) => {
        var _a, _b, _c, _d;
        const item = Object.assign({}, p);
        for (const field of ITEM_FIELDS) {
            item[field] = (_d = (_b = (_a = p[field]) === null || _a === void 0 ? void 0 : _a[lang]) !== null && _b !== void 0 ? _b : (_c = p[field]) === null || _c === void 0 ? void 0 : _c.en) !== null && _d !== void 0 ? _d : "";
        }
        return item;
    });
    return obj;
};
// ---------- Section (title / highlight / subtitle) ----------
const createPortfolio = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = ourPotfolio_validation_1.portfolioSchema.parse({
            title,
            highlightText,
            subTitle,
        });
        const existing = yield ourPotfolio_model_1.Portfolio.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existing) {
            return next(new appError_1.appError("Portfolio section already exists", 400));
        }
        const portfolio = yield ourPotfolio_model_1.Portfolio.create(validatedData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Portfolio created successfully",
            data: portfolio,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createPortfolio = createPortfolio;
const getAllPortfolio = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const portfolioStatus = req.query.portfolioStatus;
        const list = yield ourPotfolio_model_1.Portfolio.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0
                ? "Portfolio retrieved successfully"
                : "No Portfolio found",
            data: list.map((d) => localizePortfolio(d, lang, portfolioStatus)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllPortfolio = getAllPortfolio;
const portfolioById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const portfolio = yield ourPotfolio_model_1.Portfolio.findById(req.params.id);
        if (!portfolio) {
            return next(new appError_1.appError("Portfolio not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Portfolio retrieved successfully",
            data: localizePortfolio(portfolio, req.query.lang, req.query.portfolioStatus),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.portfolioById = portfolioById;
// Updates only the section text (title / highlightText / subTitle)
const updatePortfolioById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = ourPotfolio_validation_1.portfolioUpdateSchema.parse({
            title,
            highlightText,
            subTitle,
        });
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of SECTION_FIELDS) {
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
        const updated = yield ourPotfolio_model_1.Portfolio.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Portfolio not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Portfolio updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updatePortfolioById = updatePortfolioById;
const deletePortfolioById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const portfolio = yield ourPotfolio_model_1.Portfolio.findByIdAndDelete(req.params.id);
        if (!portfolio) {
            return next(new appError_1.appError("Portfolio not found", 404));
        }
        // remove every project image of this section from Cloudinary
        yield Promise.all(((_a = portfolio.portfolioList) !== null && _a !== void 0 ? _a : []).map((p) => deleteCloudinaryMedia(p.img)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Portfolio deleted successfully",
            data: portfolio,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deletePortfolioById = deletePortfolioById;
// ---------- One project card ----------
// POST /:id/items  (field: img, + category / projectName / status)
const addPortfolioItem = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        if (!req.file) {
            return next(new appError_1.appError("Image is required", 400));
        }
        const { category, projectName } = parseBody(req.body);
        const validatedData = ourPotfolio_validation_1.portfolioItemSchema.parse({
            category,
            projectName,
            status: req.body.status,
        });
        const updated = yield ourPotfolio_model_1.Portfolio.findByIdAndUpdate(req.params.id, {
            $push: {
                portfolioList: {
                    img: req.file.path,
                    category: validatedData.category,
                    projectName: validatedData.projectName,
                    status: (_a = validatedData.status) !== null && _a !== void 0 ? _a : "active",
                },
            },
        }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("Portfolio not found", 404));
        }
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Project added successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFile(req);
        next(error);
    }
});
exports.addPortfolioItem = addPortfolioItem;
// PATCH /:id/items/:itemId  (any of: img, category, projectName, status)
const updatePortfolioItem = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { id, itemId } = req.params;
        const existing = yield ourPotfolio_model_1.Portfolio.findOne({
            _id: id,
            "portfolioList._id": itemId,
        });
        if (!existing) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("Project not found", 404));
        }
        const oldImg = (_a = existing.portfolioList.find((p) => String(p._id) === itemId)) === null || _a === void 0 ? void 0 : _a.img;
        const { category, projectName } = parseBody(req.body);
        const newImg = (_b = req.file) === null || _b === void 0 ? void 0 : _b.path;
        const validatedData = ourPotfolio_validation_1.portfolioItemUpdateSchema.parse(Object.assign({ category,
            projectName, status: req.body.status }, (newImg && { img: newImg })));
        const $set = {};
        for (const field of ITEM_FIELDS) {
            const value = validatedData[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    $set[`portfolioList.$.${field}.${lang}`] = value[lang];
                }
            });
        }
        if (validatedData.img)
            $set["portfolioList.$.img"] = validatedData.img;
        if (validatedData.status) {
            $set["portfolioList.$.status"] = validatedData.status;
        }
        if (Object.keys($set).length === 0) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield ourPotfolio_model_1.Portfolio.findOneAndUpdate({ _id: id, "portfolioList._id": itemId }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFile(req);
            return next(new appError_1.appError("Project not found", 404));
        }
        // Delete old image only after a successful DB update
        if (newImg && oldImg)
            yield deleteCloudinaryMedia(oldImg);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Project updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFile(req);
        next(error);
    }
});
exports.updatePortfolioItem = updatePortfolioItem;
// DELETE /:id/items/:itemId
const deletePortfolioItem = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, itemId } = req.params;
        const existing = yield ourPotfolio_model_1.Portfolio.findOne({
            _id: id,
            "portfolioList._id": itemId,
        });
        if (!existing) {
            return next(new appError_1.appError("Project not found", 404));
        }
        const img = (_a = existing.portfolioList.find((p) => String(p._id) === itemId)) === null || _a === void 0 ? void 0 : _a.img;
        const updated = yield ourPotfolio_model_1.Portfolio.findByIdAndUpdate(id, { $pull: { portfolioList: { _id: itemId } } }, { new: true });
        yield deleteCloudinaryMedia(img);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Project deleted successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deletePortfolioItem = deletePortfolioItem;
