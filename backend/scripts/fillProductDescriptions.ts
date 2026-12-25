import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDatabase from "../src/config/database/database";
import "../src/models/category.model";
import "../src/models/subCategory.model";
import Product from "../src/models/product.model";

const envPath = [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "backend", ".env"),
  path.resolve(process.cwd(), "..", ".env"),
].find((filePath) => fs.existsSync(filePath));

dotenv.config(envPath ? { path: envPath } : {});

const buildSafeShortDescription = (product: {
  name?: string;
  composition?: string;
  genericName?: string;
  dosageForm?: unknown;
  packaging?: string;
  category?: { name?: string } | string | null;
  subCategoryName?: string;
  therapeuticClass?: string;
}): string => {
  const name = String(product.name || "Pharmaceutical Formulation").trim();
  const composition = String(product.composition || product.genericName || "").trim();
  const dosage =
    typeof product.dosageForm === "object" && product.dosageForm !== null
      ? String((product.dosageForm as { name?: string }).name || "pharmaceutical").trim()
      : String(product.dosageForm || "pharmaceutical").trim();
  const categoryName =
    product.category && typeof product.category === "object" && "name" in product.category && product.category.name
      ? String(product.category.name).trim()
      : String(product.subCategoryName || product.therapeuticClass || "").trim();
  const packaging = String(product.packaging || "standard pack").trim();

  const compPart = composition ? ` formulated with ${composition}` : "";
  const catPart = categoryName ? ` under ${categoryName}` : "";

  return `${name} is a ${dosage} preparation${compPart}${catPart}. Supplied in ${packaging} packaging for authorized stockist and wholesale distribution by Zeal Pharmacure, Surat.`;
};

const run = async (): Promise<void> => {
  try {
    await connectDatabase();

    const products = await Product.find({ isDeleted: false })
      .populate("category", "name")
      .select("_id name composition genericName dosageForm packaging category subCategoryName therapeuticClass shortDescription")
      .lean();

    const ops: Array<{
      updateOne: {
        filter: { _id: mongoose.Types.ObjectId };
        update: { $set: { shortDescription: string } };
      };
    }> = [];

    for (const prod of products) {
      const existing = typeof prod.shortDescription === "string" ? prod.shortDescription.trim() : "";
      if (existing.length > 0) continue;

      const generated = buildSafeShortDescription(prod as any);
      ops.push({
        updateOne: {
          filter: { _id: prod._id as mongoose.Types.ObjectId },
          update: { $set: { shortDescription: generated } },
        },
      });
    }

    let modifiedCount = 0;
    if (ops.length > 0) {
      const result = await Product.bulkWrite(ops);
      modifiedCount = result.modifiedCount || 0;
    }

    console.log(
      `[fillProductDescriptions] Total=${products.length}, Missing=${ops.length}, Updated=${modifiedCount}, Skipped=${products.length - ops.length}`
    );
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
};

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[fillProductDescriptions] Failed:", err);
    process.exit(1);
  });
