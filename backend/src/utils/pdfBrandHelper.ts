import fs from "fs";
import path from "path";

export const DEFAULT_PDF_COMPANY = {
  name: "Zeal Pharmacure",
  phone: "+91 9909160190",
  email: "zealpharmacure@gmail.com",
  website: "www.zealpharmacure.com",
  headOfficeAddress:
    "7015 - A, 7TH FLOOR, BTM, NEAR SITANAGAR CHOWK, PUNAGAM, SURAT-395010 (Gujarat)",
} as const;

/**
 * Resolves the Zeal logo PNG buffer from disk across standalone and Vercel serverless paths.
 */
export const getPdfLogoBuffer = (preferred: "zeal-logo" | "catalog-logo" = "zeal-logo"): Buffer | null => {
  const zealLogoPaths = [
    path.join(process.cwd(), "Zeal_Website/public/images/zeal-logo.png"),
    path.join(process.cwd(), "admin-panel/public/images/zeal-logo.png"),
    path.join(__dirname, "../../../Zeal_Website/public/images/zeal-logo.png"),
    path.join(__dirname, "../../../admin-panel/public/images/zeal-logo.png"),
  ];

  const assetLogoPaths = [
    path.join(__dirname, "../assets/logo.png"),
    path.join(__dirname, "../../assets/logo.png"),
    path.join(__dirname, "../../../backend/assets/logo.png"),
    path.join(process.cwd(), "backend/assets/logo.png"),
    path.join(process.cwd(), "assets/logo.png"),
    path.join(process.cwd(), "Zeal_Website/public/images/logo.png"),
    path.join(__dirname, "../../../Zeal_Website/public/images/logo.png"),
  ];

  const candidates =
    preferred === "catalog-logo"
      ? [...assetLogoPaths, ...zealLogoPaths]
      : [...zealLogoPaths, ...assetLogoPaths];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        return fs.readFileSync(candidate);
      }
    } catch {
      // Continue trying fallback locations
    }
  }
  return null;
};
