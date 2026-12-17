/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import { cleanHtml } from "../../utils/sanitize.helpers";
import {
  deleteCloudinaryImages,
  parseJson,
} from "../../utils/cloudinary.helpers";
import {
  headingSchema,
  productSchema,
  updateProductSchema,
} from "./product.validation";
import { Products } from "./product.model";
import { MAX_IMAGES } from "./product.interface";

type Lang = "en" | "ar";

const HEADING_FIELDS = ["title", "highlightText", "subTitle"] as const;
const PRODUCT_FIELDS = [
  "category",
  "productName",
  "shortDesc",
  "desc",
] as const;

const getImagePaths = (req: Request): string[] =>
  ((req.files as Express.Multer.File[] | undefined) ?? []).map((f) => f.path);

// text fields come from bracket notation; specifications comes as a JSON string
const readBody = (body: Record<string, any>) => ({
  ...Object.fromEntries(PRODUCT_FIELDS.map((f) => [f, body[f]])),
  specifications: parseJson(body.specifications, "specifications"),
  isDeleted: body.isDeleted,
});

const findSection = () => Products.findOne({ isDeleted: { $ne: true } });

const findItem = (section: any, id: string) =>
  section?.product.find((p: any) => String(p._id) === id && !p.isDeleted);

const pick = (value: any, lang: Lang) => value?.[lang] || value?.en || "";

// ?lang=en|ar -> plain strings instead of { en, ar }
const localizeItem = (item: any, lang: Lang) => {
  for (const field of PRODUCT_FIELDS) {
    if (item[field]) item[field] = pick(item[field], lang);
  }
  item.specifications = (item.specifications ?? []).map((r: any) => ({
    label: pick(r.label, lang),
    value: pick(r.value, lang),
  }));
  return item;
};

const send = (res: Response, status: number, message: string, data: unknown) =>
  res.status(status).json({ success: true, statusCode: status, message, data });

// GET /products -> heading + product[]
export const getProductSection = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const section = await findSection();
    if (!section) return send(res, 200, "No data found", null);

    const data: any = section.toJSON();
    data.product = data.product.filter((p: any) => !p.isDeleted).reverse();

    const lang = req.query.lang;
    if (lang === "en" || lang === "ar") {
      for (const field of HEADING_FIELDS) data[field] = pick(data[field], lang);
      data.product = data.product.map((p: any) => localizeItem(p, lang));
    }

    return send(res, 200, "Products retrieved successfully", data);
  } catch (error) {
    next(error);
  }
};

// PUT /products/heading -> adds the first time, edits after that
export const saveHeading = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const heading = headingSchema.parse(req.body);
    const existing = await findSection();

    if (!existing) {
      const created = await Products.create(heading);
      return send(res, 201, "Heading added successfully", created);
    }

    existing.set(heading);
    await existing.save();
    return send(res, 200, "Heading updated successfully", existing);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const images = getImagePaths(req);
  const fail = async (message: string, status: number) => {
    await deleteCloudinaryImages(images);
    return next(new appError(message, status));
  };

  try {
    if (images.length === 0) return fail("At least one image is required", 400);

    const data = productSchema.parse({ ...readBody(req.body), images });

    const section = await findSection();
    if (!section) return fail("Please add the heading first", 400);

    const name = data.productName.en.toLowerCase();
    const duplicate = section.product.some(
      (p) => !p.isDeleted && p.productName.en.toLowerCase() === name,
    );
    if (duplicate) return fail("Product already exists", 400);

    if (data.desc) {
      data.desc = { en: cleanHtml(data.desc.en), ar: cleanHtml(data.desc.ar) };
    }

    section.product.push(data as any);
    await section.save();

    return send(
      res,
      201,
      "Product created successfully",
      section.product[section.product.length - 1],
    );
  } catch (error) {
    await deleteCloudinaryImages(images); // don't orphan uploads
    next(error);
  }
};

export const getProductById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const item = findItem(await findSection(), req.params.id as string);
    if (!item) return next(new appError("Product not found", 404));

    const lang = req.query.lang;
    const data = item.toJSON();

    return send(
      res,
      200,
      "Product retrieved successfully",
      lang === "en" || lang === "ar" ? localizeItem(data, lang) : data,
    );
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const newImages = getImagePaths(req);
  const fail = async (message: string, status: number) => {
    await deleteCloudinaryImages(newImages);
    return next(new appError(message, status));
  };

  try {
    const section = await findSection();
    const item = findItem(section, req.params.id as string);
    if (!section || !item) return fail("Product not found", 404);

    const validated = updateProductSchema.parse({
      ...readBody(req.body),
      removeImages: parseJson(req.body.removeImages, "removeImages"),
    });

    const toRemove = (validated.removeImages ?? []).filter((u) =>
      item.images.includes(u),
    );
    const finalImages = [
      ...item.images.filter((u: string) => !toRemove.includes(u)),
      ...newImages,
    ];

    if (finalImages.length === 0) {
      return fail("A product needs at least one image", 400);
    }
    if (finalImages.length > MAX_IMAGES) {
      return fail(`A product can have at most ${MAX_IMAGES} images`, 400);
    }

    let changed = false;
    const set = (path: string, value: unknown) => {
      item.set(path, value);
      changed = true;
    };

    // set per language so updating only "ar" doesn't wipe "en"
    for (const field of PRODUCT_FIELDS) {
      const value = validated[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        const text = value[lang];
        if (text === undefined) return;
        set(`${field}.${lang}`, field === "desc" ? cleanHtml(text) : text);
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

    if (!changed) return fail("No data provided to update", 400);

    await section.save();
    await deleteCloudinaryImages(toRemove); // only after a successful save

    return send(res, 200, "Product updated successfully", item);
  } catch (error) {
    await deleteCloudinaryImages(newImages);
    next(error);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id as string;
    const section = await findSection();
    const item = findItem(section, id);
    if (!section || !item) {
      return next(new appError("Product not found", 404));
    }

    await Products.updateOne(
      { _id: section._id },
      { $pull: { product: { _id: item._id } } },
    );
    await deleteCloudinaryImages(item.images);

    return send(res, 200, "Product deleted successfully", item);
  } catch (error) {
    next(error);
  }
};
