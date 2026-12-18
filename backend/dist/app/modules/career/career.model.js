"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.CareerList = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const localizedText = new mongoose_1.Schema({
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
}, { _id: false });
const requiredText = { type: localizedText, required: true };
const labelSchema = new mongoose_1.Schema({ lable: requiredText }, { _id: false });
// each career keeps its own _id, useful for detail / apply pages
const careerSchema = new mongoose_1.Schema({
    category: requiredText,
    jobTitle: requiredText,
    shortDesc: requiredText,
    location: requiredText,
    jobType: requiredText,
    experience: requiredText,
    salaryRange: requiredText,
    openings: requiredText,
    role: requiredText,
    responsibilities: requiredText,
    requirements: requiredText,
    Skills: { type: [labelSchema], default: [] },
    whatWeOffer: { type: [labelSchema], default: [] },
    img: { type: String, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
});
const careerListSchema = new mongoose_1.Schema({
    title: requiredText,
    highlightText: requiredText,
    subTitle: requiredText,
    // jobs are added one at a time, so a new section starts empty
    careerList: { type: [careerSchema], default: [] },
}, {
    timestamps: true,
    toJSON: {
        transform: function (_doc, ret) {
            for (const key of ["createdAt", "updatedAt"]) {
                if (ret[key]) {
                    ret[key] = new Date(ret[key]).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                    });
                }
            }
            return ret;
        },
    },
});
exports.CareerList = mongoose_1.default.model("CareerList", careerListSchema);
