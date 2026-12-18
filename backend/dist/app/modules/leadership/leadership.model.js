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
exports.Leadership = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const localizedText = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
const localizedField = {
    type: new mongoose_1.Schema(localizedText, { _id: false }),
    required: true,
};
// Keeps its own _id so a single leader can be updated / deleted
const leaderSchema = new mongoose_1.Schema({
    img: { type: String, trim: true }, // Cloudinary image URL
    designation: localizedField,
    name: localizedField,
    shortDesc: localizedField,
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active",
    },
});
const leadershipSchema = new mongoose_1.Schema({
    badge: localizedField,
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    ledershipList: { type: [leaderSchema], default: [] },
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
// Uses the default collection name ("leaderships").
// If you already have data in another collection, pass its name as a 3rd argument.
exports.Leadership = mongoose_1.default.model("Leadership", leadershipSchema);
