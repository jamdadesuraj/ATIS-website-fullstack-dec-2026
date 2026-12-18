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
exports.AITrasformation = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const mongoose_1 = __importStar(require("mongoose"));
const localizedText = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
const localizedField = {
    type: new mongoose_1.Schema(localizedText, { _id: false }),
    required: true,
};
// "What's Included" item
const includeSchema = new mongoose_1.Schema({
    label: localizedField,
}, { _id: false });
// Strategy card (Discover / Plan / Build / Launch & Grow)
const strategySchema = new mongoose_1.Schema({
    name: localizedField,
    img: { type: String, trim: true },
}, { _id: false });
const formatDates = (_doc, ret) => {
    const fmt = (d) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    if (ret.createdAt)
        ret.createdAt = fmt(ret.createdAt);
    if (ret.updatedAt)
        ret.updatedAt = fmt(ret.updatedAt);
    return ret;
};
const jsonOptions = { transform: formatDates };
// one AI Trasformation item inside the section (has its own _id)
const trasformationSchema = new mongoose_1.Schema({
    // Section 1
    title: localizedField,
    subTitle: localizedField,
    img: { type: String, trim: true },
    name: localizedField,
    desc: localizedField,
    includes: { type: [includeSchema], default: [] },
    // Section 2
    strategyTitle: localizedField,
    highlightText: localizedField,
    strategySubTitle: localizedField,
    strategies: { type: [strategySchema], default: [] },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active",
    },
}, { timestamps: true, toJSON: jsonOptions });
// the page heading (title, highlightText, subTitle) + list of items
const aiTrasformationSchema = new mongoose_1.Schema({
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    trasformation: { type: [trasformationSchema], default: [] },
}, { timestamps: true, toJSON: jsonOptions });
// Own model name: "HomeBanner" is already used by the home banner module
exports.AITrasformation = mongoose_1.default.model("AITrasformation", aiTrasformationSchema);
