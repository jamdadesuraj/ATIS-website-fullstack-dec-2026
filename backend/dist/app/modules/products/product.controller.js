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
exports.deleteProduct = exports.updateProduct = exports.getProductById = exports.createProduct = exports.saveHeading = exports.getProductSection = void 0;
const appError_1 = require("../../errors/appError");
const sanitize_helpers_1 = require("../../utils/sanitize.helpers");
const cloudinary_helpers_1 = require("../../utils/cloudinary.helpers");
const product_validation_1 = require("./product.validation");
const product_model_1 = require("./product.model");
const product_interface_1 = require("./product.interface");
const HEADING_FIELDS = ["title", "highlightText", "subTitle"];
const PRODUCT_FIELDS = [
    "category",
    "productName",
    "shortDesc",
    "desc",
];
const getImagePaths = (req) => { var _a; return ((_a = req.files) !== null && _a !== void 0 ? _a : []).map((f) => f.path); };
// text fields come from bracket notation; specifications comes as a JSON string
const readBody = (body) => (Object.assign(Object.assign({}, Object.fromEntries(PRODUCT_FIELDS.map((f) => [f, body[f]]))), { specifications: (0, cloudinary_helpers_1.parseJson)(body.specifications, "specifications"), isDeleted: body.isDeleted }));
const findSection = () => product_model_1.Products.findOne({ isDeleted: { $ne: true } });
const findItem = (section, id) => section === null || section === void 0 ? void 0 : section.product.find((p) => String(p._id) === id && !p.isDeleted);
const pick = (value, lang) => (value === null || value === void 0 ? void 0 : value[lang]) || (value === null || value === void 0 ? void 0 : value.en) || "";
// ?lang=en|ar -> plain strings instead of { en, ar }
const localizeItem = (item, lang) => {
    var _a;
    for (const field of PRODUCT_FIELDS) {
        if (item[field])
            item[field] = pick(item[field], lang);
    }
    item.specifications = ((_a = item.specifications) !== null && _a !== void 0 ? _a : []).map((r) => ({
        label: pick(r.label, lang),
        value: pick(r.value, lang),
    }));
    return item;
};
const send = (res, status, message, data) => res.status(status).json({ success: true, statusCode: status, message, data });
// GET /products -> heading + product[]
const getProductSection = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const section = yield findSection();
        if (!section)
            return send(res, 200, "No data found", null);
        const data = section.toJSON();
        data.product = data.product.filter((p) => !p.isDeleted).reverse();
        const lang = req.query.lang;
        if (lang === "en" || lang === "ar") {
            for (const field of HEADING_FIELDS)
                data[field] = pick(data[field], lang);
            data.product = data.product.map((p) => localizeItem(p, lang));
        }
        return send(res, 200, "Products retrieved successfully", data);
    }
    catch (error) {
        next(error);
    }
});
exports.getProductSection = getProductSection;
// PUT /products/heading -> adds the first time, edits after that
const saveHeading = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const heading = product_validation_1.headingSchema.parse(req.body);
        const existing = yield findSection();
        if (!existing) {
            const created = yield product_model_1.Products.create(heading);
            return send(res, 201, "Heading added successfully", created);
        }
        existing.set(heading);
        yield existing.save();
        return send(res, 200, "Heading updated successfully", existing);
    }
    catch (error) {
        next(error);
    }
});
exports.saveHeading = saveHeading;
const createProduct = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const images = getImagePaths(req);
    const fail = (message, status) => __awaiter(void 0, void 0, void 0, function* () {
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(images);
        return next(new appError_1.appError(message, status));
    });
    try {
        if (images.length === 0)
            return fail("At least one image is required", 400);
        const data = product_validation_1.productSchema.parse(Object.assign(Object.assign({}, readBody(req.body)), { images }));
        const section = yield findSection();
        if (!section)
            return fail("Please add the heading first", 400);
        const name = data.productName.en.toLowerCase();
        const duplicate = section.product.some((p) => !p.isDeleted && p.productName.en.toLowerCase() === name);
        if (duplicate)
            return fail("Product already exists", 400);
        if (data.desc) {
            data.desc = { en: (0, sanitize_helpers_1.cleanHtml)(data.desc.en), ar: (0, sanitize_helpers_1.cleanHtml)(data.desc.ar) };
        }
        section.product.push(data);
        yield section.save();
        return send(res, 201, "Product created successfully", section.product[section.product.length - 1]);
    }
    catch (error) {
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(images); // don't orphan uploads
        next(error);
    }
});
exports.createProduct = createProduct;
const getProductById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const item = findItem(yield findSection(), req.params.id);
        if (!item)
            return next(new appError_1.appError("Product not found", 404));
        const lang = req.query.lang;
        const data = item.toJSON();
        return send(res, 200, "Product retrieved successfully", lang === "en" || lang === "ar" ? localizeItem(data, lang) : data);
    }
    catch (error) {
        next(error);
    }
});
exports.getProductById = getProductById;
const updateProduct = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const newImages = getImagePaths(req);
    const fail = (message, status) => __awaiter(void 0, void 0, void 0, function* () {
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(newImages);
        return next(new appError_1.appError(message, status));
    });
    try {
        const section = yield findSection();
        const item = findItem(section, req.params.id);
        if (!section || !item)
            return fail("Product not found", 404);
        const validated = product_validation_1.updateProductSchema.parse(Object.assign(Object.assign({}, readBody(req.body)), { removeImages: (0, cloudinary_helpers_1.parseJson)(req.body.removeImages, "removeImages") }));
        const toRemove = ((_a = validated.removeImages) !== null && _a !== void 0 ? _a : []).filter((u) => item.images.includes(u));
        const finalImages = [
            ...item.images.filter((u) => !toRemove.includes(u)),
            ...newImages,
        ];
        if (finalImages.length === 0) {
            return fail("A product needs at least one image", 400);
        }
        if (finalImages.length > product_interface_1.MAX_IMAGES) {
            return fail(`A product can have at most ${product_interface_1.MAX_IMAGES} images`, 400);
        }
        let changed = false;
        const set = (path, value) => {
            item.set(path, value);
            changed = true;
        };
        // set per language so updating only "ar" doesn't wipe "en"
        for (const field of PRODUCT_FIELDS) {
            const value = validated[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                const text = value[lang];
                if (text === undefined)
                    return;
                set(`${field}.${lang}`, field === "desc" ? (0, sanitize_helpers_1.cleanHtml)(text) : text);
            });
        }
        if (validated.specifications) {
            set("specifications", validated.specifications);
        }
        if (validated.isDeleted !== undefined) {
            set("isDeleted", validated.isDeleted);
        }
        if (toRemove.length > 0 || newImages.length > 0) {
            set("images", finalImages);
        }
        if (!changed)
            return fail("No data provided to update", 400);
        yield section.save();
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(toRemove); // only after a successful save
        return send(res, 200, "Product updated successfully", item);
    }
    catch (error) {
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(newImages);
        next(error);
    }
});
exports.updateProduct = updateProduct;
const deleteProduct = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        const section = yield findSection();
        const item = findItem(section, id);
        if (!section || !item) {
            return next(new appError_1.appError("Product not found", 404));
        }
        yield product_model_1.Products.updateOne({ _id: section._id }, { $pull: { product: { _id: item._id } } });
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)(item.images);
        return send(res, 200, "Product deleted successfully", item);
    }
    catch (error) {
        next(error);
    }
});
exports.deleteProduct = deleteProduct;
