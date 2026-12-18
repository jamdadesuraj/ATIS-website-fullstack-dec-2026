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
exports.Products = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const mongoose_1 = __importStar(require("mongoose"));
const product_interface_1 = require("./product.interface");
const localizedText = new mongoose_1.Schema({
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
}, { _id: false });
const rowSchema = new mongoose_1.Schema({
    label: { type: localizedText, required: true },
    value: { type: localizedText, required: true },
}, { _id: false });
const formatDates = (_doc, ret) => {
    for (const key of ["createdAt", "updatedAt"]) {
        if (ret[key]) {
            ret[key] = new Date(ret[key]).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
            });
        }
    }
    return ret;
};
const options = {
    timestamps: true,
    toJSON: { virtuals: true, transform: formatDates },
};
const productItemSchema = new mongoose_1.Schema({
    images: {
        type: [String],
        validate: {
            validator: (v) => v.length >= 1 && v.length <= product_interface_1.MAX_IMAGES,
            message: `A product needs between 1 and ${product_interface_1.MAX_IMAGES} images`,
        },
    },
    category: { type: localizedText, required: true },
    productName: { type: localizedText, required: true },
    shortDesc: { type: localizedText, required: true },
    specifications: { type: [rowSchema], default: [] },
    desc: { type: localizedText },
    isDeleted: { type: Boolean, default: false },
}, options);
const productsSchema = new mongoose_1.Schema({
    title: { type: localizedText, required: true },
    highlightText: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    product: { type: [productItemSchema], default: [] },
    isDeleted: { type: Boolean, default: false },
}, options);
// new collection name, so old one-document-per-product data does not clash
exports.Products = mongoose_1.default.model("ProductSection", productsSchema);
