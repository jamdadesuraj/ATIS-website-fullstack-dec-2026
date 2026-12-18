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
exports.Services = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const mongoose_1 = __importStar(require("mongoose"));
const services_interface_1 = require("./services.interface");
const localizedText = new mongoose_1.Schema({
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
}, { _id: false });
const includeSchema = new mongoose_1.Schema({
    label: { type: localizedText, required: true },
}, { _id: false });
const strategySchema = new mongoose_1.Schema({
    title: { type: localizedText, required: true },
    img: { type: String, required: true },
}, { _id: false });
const formatDates = (_doc, ret) => {
    const fmt = (d) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    if (ret.createdAt)
        ret.createdAt = fmt(ret.createdAt);
    if (ret.updatedAt)
        ret.updatedAt = fmt(ret.updatedAt);
    return ret;
};
const jsonOptions = { virtuals: true, transform: formatDates };
// one service card inside the section (has its own _id)
const serviceSchema = new mongoose_1.Schema({
    img: { type: String, required: true },
    serviceName: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    shortDesc: { type: localizedText, required: true },
    desc: { type: localizedText },
    includes: { type: [includeSchema], default: [] },
    StrategyTitle: { type: localizedText, required: true },
    StrategySubTitle: { type: localizedText, required: true },
    Strategy: {
        type: [strategySchema],
        default: [],
        validate: {
            validator: (v) => v.length <= services_interface_1.MAX_IMAGES,
            message: `A service can have at most ${services_interface_1.MAX_IMAGES} strategy items`,
        },
    },
    isDeleted: { type: Boolean, default: false },
}, { timestamps: true, toJSON: jsonOptions });
// the Services section: heading text + list of services
const servicesSchema = new mongoose_1.Schema({
    title: { type: localizedText, required: true },
    highlightText: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    service: { type: [serviceSchema], default: [] },
    isDeleted: { type: Boolean, default: false },
}, { timestamps: true, toJSON: jsonOptions });
exports.Services = mongoose_1.default.model("Services", servicesSchema);
