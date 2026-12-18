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
exports.deleteClient = exports.updateClient = exports.addClients = exports.deleteOurClientsById = exports.updateOurClientsById = exports.ourClientsById = exports.getAllOurClients = exports.createOurClients = void 0;
const ourClients_model_1 = require("./ourClients.model");
const appError_1 = require("../../errors/appError");
const ourClients_validation_1 = require("./ourClients.validation");
const cloudinary_1 = require("../../config/cloudinary");
// These fields are { en, ar } objects
const LOCALIZED_FIELDS = ["title", "highlightText", "subTitle"];
// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, "clientStatuses"];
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
// upload.array("logos") -> req.files is an array, upload.single("logo") -> req.file
const getUploadedFiles = (req) => {
    const list = [];
    if (Array.isArray(req.files))
        list.push(...req.files);
    if (req.file)
        list.push(req.file);
    return list;
};
// Delete every file uploaded in this request (used on errors / early exits)
const deleteUploadedFiles = (req) => __awaiter(void 0, void 0, void 0, function* () {
    yield Promise.all(getUploadedFiles(req).map((f) => deleteCloudinaryMedia(f.path)));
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
// ?clientStatus=active|inactive -> only return logos with that status
const localizeOurClients = (doc, lang, clientStatus) => {
    var _a, _b, _c, _d, _e;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (clientStatus === "active" || clientStatus === "inactive") {
        obj.clientList = ((_a = obj.clientList) !== null && _a !== void 0 ? _a : []).filter((c) => { var _a; return ((_a = c.status) !== null && _a !== void 0 ? _a : "active") === clientStatus; });
    }
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        obj[field] = (_e = (_c = (_b = obj[field]) === null || _b === void 0 ? void 0 : _b[lang]) !== null && _c !== void 0 ? _c : (_d = obj[field]) === null || _d === void 0 ? void 0 : _d.en) !== null && _e !== void 0 ? _e : "";
    }
    return obj;
};
// ---------- Section (title / highlight / subtitle / logos) ----------
const createOurClients = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle, clientStatuses } = parseBody(req.body);
        const validatedData = ourClients_validation_1.ourClientsSchema.parse({
            title,
            highlightText,
            subTitle,
            clientStatuses,
        });
        const existing = yield ourClients_model_1.OurClients.findOne({
            "title.en": validatedData.title.en,
            "title.ar": validatedData.title.ar,
        });
        if (existing) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Our Clients section already exists", 400));
        }
        // logo files map to statuses by index
        const clientList = getUploadedFiles(req).map((file, i) => {
            var _a, _b;
            return ({
                logo: file.path,
                status: (_b = (_a = validatedData.clientStatuses) === null || _a === void 0 ? void 0 : _a[i]) !== null && _b !== void 0 ? _b : "active",
            });
        });
        const ourClients = yield ourClients_model_1.OurClients.create({
            title: validatedData.title,
            highlightText: validatedData.highlightText,
            subTitle: validatedData.subTitle,
            clientList,
        });
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Our Clients created successfully",
            data: ourClients,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.createOurClients = createOurClients;
const getAllOurClients = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const clientStatus = req.query.clientStatus;
        const list = yield ourClients_model_1.OurClients.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: list.length > 0
                ? "Our Clients retrieved successfully"
                : "No Our Clients found",
            data: list.map((d) => localizeOurClients(d, lang, clientStatus)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllOurClients = getAllOurClients;
const ourClientsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const ourClients = yield ourClients_model_1.OurClients.findById(req.params.id);
        if (!ourClients) {
            return next(new appError_1.appError("Our Clients not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Our Clients retrieved successfully",
            data: localizeOurClients(ourClients, req.query.lang, req.query.clientStatus),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.ourClientsById = ourClientsById;
// Updates only the text (title / highlightText / subTitle)
const updateOurClientsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, highlightText, subTitle } = parseBody(req.body);
        const validatedData = ourClients_validation_1.ourClientsUpdateSchema.parse({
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
        const updated = yield ourClients_model_1.OurClients.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Our Clients not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Our Clients updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateOurClientsById = updateOurClientsById;
const deleteOurClientsById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const ourClients = yield ourClients_model_1.OurClients.findByIdAndDelete(req.params.id);
        if (!ourClients) {
            return next(new appError_1.appError("Our Clients not found", 404));
        }
        // remove every logo of this section from Cloudinary
        yield Promise.all(((_a = ourClients.clientList) !== null && _a !== void 0 ? _a : []).map((c) => deleteCloudinaryMedia(c.logo)));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Our Clients deleted successfully",
            data: ourClients,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteOurClientsById = deleteOurClientsById;
// ---------- Single client logo ----------
// POST /:id/clients  (field: logos, up to 12 files)
const addClients = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const files = getUploadedFiles(req);
        if (files.length === 0) {
            return next(new appError_1.appError("At least one logo is required", 400));
        }
        const { clientStatuses } = ourClients_validation_1.addClientsSchema.parse(parseBody(req.body));
        const newClients = files.map((file, i) => {
            var _a;
            return ({
                logo: file.path,
                status: (_a = clientStatuses === null || clientStatuses === void 0 ? void 0 : clientStatuses[i]) !== null && _a !== void 0 ? _a : "active",
            });
        });
        const updated = yield ourClients_model_1.OurClients.findByIdAndUpdate(req.params.id, { $push: { clientList: { $each: newClients } } }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Our Clients not found", 404));
        }
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Clients added successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.addClients = addClients;
// PATCH /:id/clients/:clientId  (optional new logo in field "logo", optional status)
const updateClient = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { id, clientId } = req.params;
        const existing = yield ourClients_model_1.OurClients.findOne({
            _id: id,
            "clientList._id": clientId,
        });
        if (!existing) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Client not found", 404));
        }
        const oldLogo = (_a = existing.clientList.find((c) => String(c._id) === clientId)) === null || _a === void 0 ? void 0 : _a.logo;
        const newLogo = (_b = req.file) === null || _b === void 0 ? void 0 : _b.path;
        const validatedData = ourClients_validation_1.updateClientSchema.parse(Object.assign({ status: req.body.status }, (newLogo && { logo: newLogo })));
        const $set = {};
        if (validatedData.logo)
            $set["clientList.$.logo"] = validatedData.logo;
        if (validatedData.status) {
            $set["clientList.$.status"] = validatedData.status;
        }
        if (Object.keys($set).length === 0) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield ourClients_model_1.OurClients.findOneAndUpdate({ _id: id, "clientList._id": clientId }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteUploadedFiles(req);
            return next(new appError_1.appError("Client not found", 404));
        }
        // Delete old logo only after a successful DB update
        if (newLogo && oldLogo)
            yield deleteCloudinaryMedia(oldLogo);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Client updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteUploadedFiles(req);
        next(error);
    }
});
exports.updateClient = updateClient;
// DELETE /:id/clients/:clientId
const deleteClient = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, clientId } = req.params;
        const existing = yield ourClients_model_1.OurClients.findOne({
            _id: id,
            "clientList._id": clientId,
        });
        if (!existing) {
            return next(new appError_1.appError("Client not found", 404));
        }
        const logo = (_a = existing.clientList.find((c) => String(c._id) === clientId)) === null || _a === void 0 ? void 0 : _a.logo;
        const updated = yield ourClients_model_1.OurClients.findByIdAndUpdate(id, { $pull: { clientList: { _id: clientId } } }, { new: true });
        yield deleteCloudinaryMedia(logo);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Client deleted successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteClient = deleteClient;
