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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteApplication = exports.getApplicationById = exports.getAllApplications = exports.createApplication = void 0;
/* eslint-disable @typescript-eslint/no-unused-vars */
const crypto_1 = require("crypto");
const mongoose_1 = require("mongoose");
const cloudinary_1 = require("../../config/cloudinary");
const appError_1 = require("../../errors/appError");
const career_model_1 = require("../career/career.model");
const careerForm_model_1 = require("./careerForm.model");
const careerForm_validation_1 = require("./careerForm.validation");
const saveResume = (file) => {
    var _a;
    const ext = (_a = file.originalname.split(".").pop()) === null || _a === void 0 ? void 0 : _a.toLowerCase();
    return new Promise((resolve, reject) => {
        cloudinary_1.cloudinary.uploader
            .upload_stream({
            resource_type: "raw",
            public_id: `resumes/${(0, crypto_1.randomUUID)()}.${ext}`,
        }, (error, result) => {
            if (error || !result)
                return reject(error);
            resolve({ url: result.secure_url, publicId: result.public_id });
        })
            .end(file.buffer);
    });
};
const removeResume = (publicId) => cloudinary_1.cloudinary.uploader.destroy(publicId, { resource_type: "raw" });
// job titles live inside CareerList.careerList (a different model)
const getJobs = (ids) => __awaiter(void 0, void 0, void 0, function* () {
    const sections = yield career_model_1.CareerList.find({ "careerList._id": { $in: ids } });
    return new Map(sections
        .flatMap((s) => s.careerList)
        .map((job) => [String(job._id), job]));
});
// jobTitle: "<id>"  ->  jobTitle: { _id, title: { en, ar } }
const withJobTitles = (docs) => __awaiter(void 0, void 0, void 0, function* () {
    const jobs = yield getJobs(docs.map((d) => String(d.jobTitle)));
    return docs.map((doc) => {
        var _a, _b;
        const id = String(doc.jobTitle);
        return Object.assign(Object.assign({}, doc.toJSON()), { jobTitle: { _id: id, title: (_b = (_a = jobs.get(id)) === null || _a === void 0 ? void 0 : _a.jobTitle) !== null && _b !== void 0 ? _b : null } });
    });
});
const send = (res, code, message, data) => res.status(code).json({ success: true, statusCode: code, message, data });
const createApplication = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    let publicId;
    try {
        const _b = careerForm_validation_1.applicationSchema.parse((_a = req.body) !== null && _a !== void 0 ? _a : {}), { agree: _agree } = _b, data = __rest(_b, ["agree"]);
        if (!req.file)
            throw new appError_1.appError("Resume is required", 400);
        const job = (yield getJobs([data.jobTitle])).get(data.jobTitle);
        if (!job || job.status !== "active") {
            throw new appError_1.appError("This job is not open for applications", 404);
        }
        const applied = yield careerForm_model_1.CareerApplication.exists({
            jobTitle: data.jobTitle,
            emailAddress: data.emailAddress,
            isDeleted: { $ne: true },
        });
        if (applied)
            throw new appError_1.appError("You have already applied", 400);
        const resume = yield saveResume(req.file);
        publicId = resume.publicId;
        const created = yield careerForm_model_1.CareerApplication.create(Object.assign(Object.assign({}, data), { resume: resume.url }));
        // don't echo personal data back to a public form
        send(res, 201, "Application submitted successfully", { _id: created._id });
    }
    catch (error) {
        if (publicId)
            yield removeResume(publicId).catch(() => undefined);
        next(error);
    }
});
exports.createApplication = createApplication;
const getAllApplications = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { jobTitle } = req.query;
        if (jobTitle && !(0, mongoose_1.isValidObjectId)(jobTitle)) {
            throw new appError_1.appError("Invalid job id", 400);
        }
        const docs = yield careerForm_model_1.CareerApplication.find(Object.assign({ isDeleted: { $ne: true } }, (jobTitle && { jobTitle: String(jobTitle) }))).sort({ createdAt: -1 });
        send(res, 200, "Applications retrieved", yield withJobTitles(docs));
    }
    catch (error) {
        next(error);
    }
});
exports.getAllApplications = getAllApplications;
const getApplicationById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id))
            throw new appError_1.appError("Invalid id", 400);
        const doc = yield careerForm_model_1.CareerApplication.findOne({
            _id: id,
            isDeleted: { $ne: true },
        });
        if (!doc)
            throw new appError_1.appError("Not found", 404);
        send(res, 200, "Application retrieved", (yield withJobTitles([doc]))[0]);
    }
    catch (error) {
        next(error);
    }
});
exports.getApplicationById = getApplicationById;
const deleteApplication = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id))
            throw new appError_1.appError("Invalid id", 400);
        const doc = yield careerForm_model_1.CareerApplication.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }, { new: true });
        if (!doc)
            throw new appError_1.appError("Not found", 404);
        send(res, 200, "Application deleted", { _id: doc._id });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteApplication = deleteApplication;
