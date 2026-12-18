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
exports.HomeBanner = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const localizedText = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
const localizedField = {
    type: new mongoose_1.Schema(localizedText, { _id: false }),
    required: true,
};
const counterSchema = new mongoose_1.Schema({
    value: { type: String, required: true, trim: true },
    label: localizedField,
}, { _id: false });
const homeBannerSchema = new mongoose_1.Schema({
    subTitle: localizedField,
    title: localizedField,
    highlightText: localizedField,
    shortDesc: localizedField,
    slidingText: localizedField,
    counters: { type: [counterSchema], default: [] },
    bgVideo: { type: String, trim: true }, // image or video URL
    bannerVideo: { type: String, trim: true }, // image or video URL
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active",
    },
}, {
    timestamps: true,
    toJSON: {
        transform: function (doc, ret) {
            ret.createdAt = new Date(ret.createdAt).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
            });
            ret.updatedAt = new Date(ret.updatedAt).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
            });
            return ret;
        },
    },
});
exports.HomeBanner = mongoose_1.default.model("HomeBanner", homeBannerSchema);
