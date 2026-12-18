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
exports.TechStack = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const localizedText = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
const localizedField = {
    type: new mongoose_1.Schema(localizedText, { _id: false }),
    required: true,
};
// One technology card: logo + name ("Bootstrap") + label ("FRONTEND").
// Keeps its own _id so a single card can be updated / deleted.
const categorySchema = new mongoose_1.Schema({
    logo: { type: String, trim: true }, // Cloudinary image URL
    title: localizedField,
    subTitle: localizedField,
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active",
    },
});
const techStackSchema = new mongoose_1.Schema({
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    category: { type: [categorySchema], default: [] },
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
// 3rd argument = collection name. If you already have data in another
// collection, change it here (check the real name in Compass / Atlas).
exports.TechStack = mongoose_1.default.model("TechStack", techStackSchema, "techstacks");
