import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { generateQrCodeBuffer } from "../utils/qrCodeHelper";

export interface IVisualAidProduct {
  name: string;
  slug?: string;
  genericName?: string;
  composition?: string;
  dosageForm?: string | { name?: string };
  packaging?: string;
  prescriptionType?: string;
  category?: { name?: string } | string;
  subCategoryName?: string;
  subCategory?: { name?: string };
  indicationTags?: string[];
  indications?: Array<{ name?: string } | string>;
  precautions?: string;
  howToUse?: string;
  sideEffects?: string;
  contraindications?: string;
  warnings?: string;
  storage?: string;
  pregnancyInfo?: string;
  lactationInfo?: string;
  averageRating?: number;
  totalReviews?: number;
  featuredImage?: string | { url?: string };
  images?: Array<string | { url?: string }>;
  mediaGallery?: Array<{ url: string; title?: string; altText?: string }>;
  mrp?: number | null;
  productCode?: string;
  strength?: string;
  shortDescription?: string;
  description?: string;
  therapeuticClass?: string;
}

export interface IVisualAidOptions {
  companyName?: string;
  phone?: string;
  email?: string;
  website?: string;
  headOfficeAddress?: string;
}

// =========================================================================
// MNC VISUAL AID COLOR PALETTE (EXACT MATCH WITH LIVE REACT SYSTEM)
// =========================================================================
const THEME = {
  PRIMARY: "#6828DC",          // Zeal Brand Purple
  PRIMARY_LIGHT: "#FAF5FF",    // Soft Purple Background
  PRIMARY_BORDER: "#DDD6FE",   // Light Purple Border
  TEXT_HEADING: "#0F172A",     // Slate 900
  TEXT_BODY: "#334155",        // Slate 700
  TEXT_MUTED: "#64748B",       // Slate 500
  BORDER_LIGHT: "#E2E8F0",     // Slate 200 Border
  BG_ZEBRA: "#F8FAFC",         // Slate 50 Zebra
  WHITE: "#FFFFFF",
};

/**
 * Retrieve Zeal logo buffer from disk (prefers real zeal-logo.png)
 */
const getLogoBuffer = (): Buffer | null => {
  const possiblePaths = [
    path.join(process.cwd(), "Zeal_Website/public/images/zeal-logo.png"),
    path.join(process.cwd(), "admin-panel/public/images/zeal-logo.png"),
    path.join(__dirname, "../../../Zeal_Website/public/images/zeal-logo.png"),
    path.join(__dirname, "../../../admin-panel/public/images/zeal-logo.png"),
    path.join(process.cwd(), "backend/assets/logo.png"),
    path.join(process.cwd(), "assets/logo.png"),
    path.join(process.cwd(), "Zeal_Website/public/images/logo.png"),
  ];

  for (const candidate of possiblePaths) {
    try {
      if (fs.existsSync(candidate)) {
        return fs.readFileSync(candidate);
      }
    } catch {}
  }
  return null;
};

/**
 * Load single image from local disk or remote URL with timeout
 */
const loadSingleImage = async (rawUrl: string): Promise<Buffer | null> => {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const cleanUrl = rawUrl.trim();
  if (!cleanUrl) return null;

  // 1. Local path
  if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://") && !cleanUrl.startsWith("data:")) {
    const candidates = [
      path.join(process.cwd(), cleanUrl),
      path.join(process.cwd(), "backend", cleanUrl),
      path.join(process.cwd(), "public", cleanUrl),
      path.join(process.cwd(), "Zeal_Website/public", cleanUrl),
      path.join(process.cwd(), cleanUrl.replace(/^\//, "")),
      path.join(process.cwd(), "backend/public", cleanUrl.replace(/^\//, "")),
      path.join(process.cwd(), "Zeal_Website/public", cleanUrl.replace(/^\//, "")),
    ];
    for (const cand of candidates) {
      try {
        if (fs.existsSync(cand)) {
          return fs.readFileSync(cand);
        }
      } catch {}
    }
  }

  // 2. Remote URL with timeout
  if (cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://")) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch(cleanUrl, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const ab = await res.arrayBuffer();
        return Buffer.from(ab);
      }
    } catch {
      clearTimeout(timer);
    }
  }

  return null;
};

/**
 * Generate a high-resolution, print-ready 2-Page A4 Visual Aid PDF
 * Exactly matching the live React component design system (VisualAidDocument.tsx).
 */
export const generateVisualAidPdf = async (
  product: IVisualAidProduct,
  options: IVisualAidOptions = {}
): Promise<Buffer> => {
  // Pre-load logo, primary image, and extra gallery images concurrently
  const primaryUrl =
    (typeof product.featuredImage === "string" ? product.featuredImage : product.featuredImage?.url) ||
    ((product as any).imageUrl as string) ||
    "";

  const galleryUrls: string[] = [];
  if (Array.isArray(product.mediaGallery)) {
    product.mediaGallery.forEach((item) => {
      const u = typeof item === "string" ? item : item?.url;
      if (u && u !== primaryUrl && !galleryUrls.includes(u)) {
        galleryUrls.push(u);
      }
    });
  }

  const productOnlineUrl = product.slug
    ? `https://zealpharmacure.com/products/${product.slug}`
    : "https://zealpharmacure.com/products";

  const [logoBuffer, primaryImageBuffer, extraImageBuffers, qrBuffer] = await Promise.all([
    Promise.resolve(getLogoBuffer()),
    loadSingleImage(primaryUrl),
    Promise.all(galleryUrls.slice(0, 4).map((u) => loadSingleImage(u))),
    generateQrCodeBuffer(productOnlineUrl),
  ]);

  const validExtraBuffers = extraImageBuffers.filter(Boolean) as Buffer[];

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        autoFirstPage: true,
        margins: { top: 20, bottom: 20, left: 24, right: 24 },
        info: {
          Title: `${product.name} - Scientific Visual Aid & Product Monograph`,
          Author: "ZEAL PHARMACURE",
          Subject: `Clinical Visual Aid and Formulation Monograph for ${product.name}`,
          CreationDate: new Date(),
        },
      });

      const buffers: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => buffers.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(buffers)));
      doc.on("error", (err: Error) => reject(err));

      const margin = 24;
      const contentWidth = 595.28 - margin * 2; // ~547.28 pt

      const companyName = options.companyName || "ZEAL PHARMACURE";
      const phone = options.phone || "+91 9909160190";
      const email = options.email || "zealpharmacure@gmail.com";
      const website = options.website || "www.zealpharmacure.com";

      const categoryName = (
        typeof product.category === "object" ? product.category?.name : String(product.category || "")
      ) || product.subCategoryName || product.therapeuticClass || "Therapeutic Formulation";

      const dosageText = (
        typeof product.dosageForm === "object"
          ? product.dosageForm?.name || "TABLET"
          : String(product.dosageForm || "TABLET")
      ).toUpperCase();

      const genericText = product.genericName || product.composition || "Precision Formulation";

      // Helper: Draw Master Corporate Header
      const drawHeader = () => {
        const hY = 22;
        // Logo Box
        doc.roundedRect(margin, hY, 40, 40, 6).fillAndStroke(THEME.WHITE, THEME.BORDER_LIGHT);
        if (logoBuffer) {
          try {
            doc.image(logoBuffer, margin + 3, hY + 3, { fit: [34, 34], align: "center", valign: "center" });
          } catch {}
        }

        // Company Name + Slogan
        doc.font("Helvetica-Bold").fontSize(13.5).fillColor(THEME.PRIMARY).text(companyName, margin + 48, hY + 6);
        doc.font("Helvetica-Bold").fontSize(8).fillColor(THEME.TEXT_MUTED).text("A Legacy of Better Healthcare", margin + 48, hY + 24);

        // Right Badges
        const bY = hY + 10;
        const b2W = 96;
        const b2X = margin + contentWidth - b2W;
        doc.roundedRect(b2X, bY, b2W, 19, 4).fillAndStroke(THEME.PRIMARY_LIGHT, THEME.PRIMARY_BORDER);
        doc.font("Helvetica-Bold").fontSize(7.2).fillColor(THEME.PRIMARY).text("QUALITY FORMULATION", b2X, bY + 5.5, { width: b2W, align: "center" });

        const b1W = 80;
        const b1X = b2X - b1W - 6;
        doc.roundedRect(b1X, bY, b1W, 19, 4).fillAndStroke(THEME.PRIMARY_LIGHT, THEME.PRIMARY_BORDER);
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.PRIMARY).text("ISO 9001:2015", b1X, bY + 5.5, { width: b1W, align: "center" });

        // Underline
        doc.moveTo(margin, hY + 46).lineTo(margin + contentWidth, hY + 46).lineWidth(1).strokeColor(THEME.BORDER_LIGHT).stroke();
      };

      // Helper: Draw Footer
      const drawFooter = (pageNum: number) => {
        const fY = 812;
        doc.moveTo(margin, fY - 8).lineTo(margin + contentWidth, fY - 8).lineWidth(1).strokeColor(THEME.BORDER_LIGHT).stroke();

        doc.font("Helvetica-Bold").fontSize(8.5).fillColor(THEME.PRIMARY).text(companyName, margin, fY, { continued: true });
        doc.font("Helvetica").fontSize(8.5).fillColor(THEME.BORDER_LIGHT).text("   •   ", { continued: true });
        doc.font("Helvetica-Bold").fontSize(8).fillColor(THEME.TEXT_BODY).text(`${phone}   •   ${email}   •   ${website}`);

        doc.font("Helvetica-Bold").fontSize(9).fillColor(THEME.PRIMARY).text(`PAGE ${pageNum} OF 2`, margin, fY, {
          width: contentWidth,
          align: "right",
        });
      };

      // =========================================================================
      // ========================== PAGE 1 =======================================
      // =========================================================================
      drawHeader();

      // 1. Product Identity Banner (PAGE 1 ONLY)
      let curY = 76;
      const bannerH = 54;
      doc.roundedRect(margin, curY, contentWidth, bannerH, 7).fill(THEME.PRIMARY);

      // Category
      doc
        .font("Helvetica-Bold")
        .fontSize(7)
        .fillColor("#EDE9FE")
        .text(`${categoryName.toUpperCase()} • ${(product.therapeuticClass || "THERAPEUTIC FORMULATION").toUpperCase()}`, margin + 14, curY + 8);

      // Product Name
      doc
        .font("Helvetica-Bold")
        .fontSize(16)
        .fillColor(THEME.WHITE)
        .text(product.name.toUpperCase(), margin + 14, curY + 19, { width: 380, ellipsis: true });

      // Formula
      doc
        .font("Helvetica-Bold")
        .fontSize(7.5)
        .fillColor("#EDE9FE")
        .text("FORMULA: ", margin + 14, curY + 39, { continued: true });
      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(THEME.WHITE)
        .text(genericText, { width: 370, ellipsis: true });

      // Right Badges on Banner
      const dosageW = Math.max(55, dosageText.length * 6 + 16);
      const dosageX = margin + contentWidth - dosageW - 12;
      doc.roundedRect(dosageX, curY + 10, dosageW, 18, 4).fill(THEME.WHITE);
      doc.font("Helvetica-Bold").fontSize(8).fillColor(THEME.PRIMARY).text(dosageText, dosageX, curY + 14.5, { width: dosageW, align: "center" });

      if (product.mrp && Number(product.mrp) > 0) {
        const mrpStr = `MRP ₹${Number(product.mrp).toLocaleString("en-IN")}`;
        const mrpW = Math.max(68, mrpStr.length * 5.5 + 14);
        const mrpX = margin + contentWidth - mrpW - 12;
        doc.roundedRect(mrpX, curY + 31, mrpW, 16, 4).fillAndStroke("rgba(255,255,255,0.22)", "rgba(255,255,255,0.4)");
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.WHITE).text(mrpStr, mrpX, curY + 35, { width: mrpW, align: "center" });
      }

      curY += bannerH + 10; // ~140 pt

      // 2. Hero Showcase: Packshot Stage + Clinical Profile
      const showcaseH = validExtraBuffers.length > 0 ? 135 : 160;
      doc.roundedRect(margin, curY, contentWidth, showcaseH, 8).fillAndStroke(THEME.BG_ZEBRA, THEME.BORDER_LIGHT);

      // Left: 3D Packshot Pedestal
      const pedestalW = 195;
      const pedestalH = showcaseH - 16;
      doc.roundedRect(margin + 8, curY + 8, pedestalW, pedestalH, 6).fill(THEME.WHITE);
      if (primaryImageBuffer) {
        try {
          doc.image(primaryImageBuffer, margin + 14, curY + 14, {
            fit: [pedestalW - 12, pedestalH - 12],
            align: "center",
            valign: "center",
          });
        } catch {}
      }

      // Right: Formulation Profile & Details
      const rightX = margin + pedestalW + 18;
      const rightW = contentWidth - pedestalW - 26;

      // Clinical Rationale Card
      doc.roundedRect(rightX, curY + 8, rightW, showcaseH > 140 ? 52 : 44, 6).fillAndStroke(THEME.WHITE, THEME.BORDER_LIGHT);
      doc.font("Helvetica-Bold").fontSize(6.8).fillColor(THEME.TEXT_MUTED).text("THERAPEUTIC RATIONALE & CLINICAL FOCUS", rightX + 8, curY + 13);
      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(THEME.TEXT_BODY)
        .text(
          product.shortDescription ||
            product.description ||
            "Precision-formulated pharmaceutical dosage form engineered for verified bioavailability and high therapeutic index.",
          rightX + 8,
          curY + 23,
          { width: rightW - 16, height: showcaseH > 140 ? 32 : 24, ellipsis: true }
        );

      // Packaging & Supply Channel stats (2 mini cards)
      const statY = curY + (showcaseH > 140 ? 66 : 58);
      const halfW = (rightW - 6) / 2;
      doc.roundedRect(rightX, statY, halfW, 28, 5).fillAndStroke(THEME.WHITE, THEME.BORDER_LIGHT);
      doc.font("Helvetica-Bold").fontSize(6.5).fillColor(THEME.TEXT_MUTED).text("PACKAGING UNIT", rightX + 6, statY + 5);
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(THEME.TEXT_HEADING).text(product.packaging || "Standard Unit", rightX + 6, statY + 15, { width: halfW - 12, ellipsis: true });

      doc.roundedRect(rightX + halfW + 6, statY, halfW, 28, 5).fillAndStroke(THEME.WHITE, THEME.BORDER_LIGHT);
      doc.font("Helvetica-Bold").fontSize(6.5).fillColor(THEME.TEXT_MUTED).text("SUPPLY CHANNEL", rightX + halfW + 12, statY + 5);
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(THEME.PRIMARY).text("Stockist & Wholesale", rightX + halfW + 12, statY + 15);

      // 3 Assurances
      const bulletY = statY + 34;
      const bullets = [
        "Manufactured through WHO-GMP certified third-party partners.",
        "Barrier-protected packaging designed for stability and safe storage.",
        "Marketed by Zeal Pharmacure, Surat for authorized distribution partners.",
      ];
      bullets.forEach((b, idx) => {
        const bLineY = bulletY + idx * 11;
        if (bLineY < curY + showcaseH - 8) {
          doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.PRIMARY).text("✓ ", rightX, bLineY, { continued: true });
          doc.font("Helvetica").fontSize(7.5).fillColor(THEME.TEXT_BODY).text(b);
        }
      });

      curY += showcaseH + 10;

      // 3. Extra Images Section (Pure Images, No text below!)
      if (validExtraBuffers.length > 0) {
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.TEXT_MUTED).text("PACKSHOT ANGLES & PACKAGING PRESENTATION", margin, curY);
        curY += 12;

        const imgCardCount = Math.min(4, validExtraBuffers.length);
        const gap = 8;
        const cardW = (contentWidth - gap * (imgCardCount - 1)) / imgCardCount;
        const cardH = 75;

        for (let i = 0; i < imgCardCount; i++) {
          const cX = margin + i * (cardW + gap);
          doc.roundedRect(cX, curY, cardW, cardH, 6).fillAndStroke(THEME.WHITE, THEME.BORDER_LIGHT);
          try {
            doc.image(validExtraBuffers[i]!, cX + 4, curY + 4, {
              fit: [cardW - 8, cardH - 8],
              align: "center",
              valign: "center",
            });
          } catch {}
        }
        curY += cardH + 10;
      }

      // 4. Commercial Specifications Table
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(THEME.TEXT_HEADING).text("REGULATORY DOSSIER & COMMERCIAL SPECIFICATIONS", margin, curY);
      curY += 13;

      const specRows = [
        { label: "Pharmaceutical Strength / Grade", value: product.strength || "Standard Pharmacopoeial Specification (IP/BP)" },
        { label: "Prescription Schedule", value: product.prescriptionType || "Schedule H (Rx Only)" },
        { label: "Formulation Product Code", value: product.productCode || `ZP-${(product.slug || product.name || "FORM").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8)}`, isCode: true },
        { label: "Target Therapeutic Division", value: product.subCategoryName || product.therapeuticClass || categoryName },
        { label: "Quality & Manufacturing Standards", value: "ISO 9001:2015 Quality Management • WHO-GMP Partners" },
        { label: "Supply & Distribution Hub", value: "Surat, Gujarat, India (Wholesale & Stockist Supply)" },
      ];

      const rowH = validExtraBuffers.length > 0 ? 19 : 23;
      doc.roundedRect(margin, curY, contentWidth, rowH * specRows.length, 6).strokeColor(THEME.BORDER_LIGHT).stroke();

      specRows.forEach((r, idx) => {
        const rY = curY + idx * rowH;
        if (idx % 2 === 1) {
          doc.rect(margin + 0.5, rY + 0.5, contentWidth - 1, rowH - 1).fill(THEME.BG_ZEBRA);
        }
        if (idx < specRows.length - 1) {
          doc.moveTo(margin, rY + rowH).lineTo(margin + contentWidth, rY + rowH).lineWidth(0.5).strokeColor(THEME.BORDER_LIGHT).stroke();
        }

        // Label Column
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.TEXT_MUTED).text(r.label, margin + 10, rY + (rowH - 8) / 2, { width: 180, lineBreak: false });
        doc.moveTo(margin + 190, rY).lineTo(margin + 190, rY + rowH).lineWidth(0.5).strokeColor(THEME.BORDER_LIGHT).stroke();

        // Value Column
        doc
          .font("Helvetica-Bold")
          .fontSize(8)
          .fillColor(r.isCode ? THEME.PRIMARY : THEME.TEXT_HEADING)
          .text(r.value, margin + 200, rY + (rowH - 8) / 2, { width: contentWidth - 210, lineBreak: false, ellipsis: true });
      });

      drawFooter(1);

      // =========================================================================
      // ========================== PAGE 2 =======================================
      // =========================================================================
      doc.addPage();
      drawHeader();

      let p2Y = 82;

      // 1. Clinical Indications
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(THEME.TEXT_HEADING).text("APPROVED CLINICAL INDICATIONS & THERAPEUTIC SCOPE", margin, p2Y);
      p2Y += 14;

      const rawIndications: string[] = [];
      if (Array.isArray(product.indications)) {
        product.indications.forEach((ind: any) => {
          if (typeof ind === "object" && ind?.name) rawIndications.push(ind.name);
          else if (typeof ind === "string" && ind.trim()) rawIndications.push(ind.trim());
        });
      }
      if (Array.isArray(product.indicationTags)) {
        product.indicationTags.forEach((tag) => {
          if (tag && !rawIndications.includes(tag)) rawIndications.push(tag);
        });
      }
      const indications = rawIndications.length > 0 ? rawIndications.slice(0, 4) : [product.therapeuticClass || "Clinical Therapeutic Indications as Directed by Physician"];

      const indColW = (contentWidth - 10) / 2;
      const indCardH = 28;
      for (let i = 0; i < Math.min(4, indications.length); i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const iX = margin + col * (indColW + 10);
        const iY = p2Y + row * (indCardH + 6);
        doc.roundedRect(iX, iY, indColW, indCardH, 5).fillAndStroke(THEME.WHITE, THEME.BORDER_LIGHT);
        doc.rect(iX, iY, 3, indCardH).fill(THEME.PRIMARY);
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.PRIMARY).text("✓ ", iX + 8, iY + 9, { continued: true });
        doc.font("Helvetica-Bold").fontSize(7.8).fillColor(THEME.TEXT_HEADING).text(indications[i]!, { width: indColW - 24, lineBreak: false, ellipsis: true });
      }

      p2Y += Math.ceil(Math.min(4, indications.length) / 2) * (indCardH + 6) + 14;

      // 2. Dosage & Administration
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(THEME.TEXT_HEADING).text("DOSAGE & RECOMMENDED ADMINISTRATION", margin, p2Y);
      p2Y += 14;

      const dosageH = 50;
      doc.roundedRect(margin, p2Y, contentWidth, dosageH, 6).fillAndStroke(THEME.WHITE, THEME.BORDER_LIGHT);
      doc.font("Helvetica-Bold").fontSize(7).fillColor(THEME.TEXT_MUTED).text("PHYSICIAN PRESCRIBING GUIDELINE:", margin + 12, p2Y + 8);
      doc.font("Helvetica").fontSize(8).fillColor(THEME.TEXT_HEADING).text(
        product.howToUse ||
          "Dosage strictly as directed by the Registered Medical Practitioner (RMP). Swallow whole with water; do not crush or chew unless advised.",
        margin + 12,
        p2Y + 20,
        { width: contentWidth - 140, height: 26, ellipsis: true }
      );

      // Regimen Chip on Right
      doc.roundedRect(margin + contentWidth - 110, p2Y + 8, 98, 34, 4).fillAndStroke(THEME.PRIMARY_LIGHT, THEME.PRIMARY_BORDER);
      doc.font("Helvetica-Bold").fontSize(6.5).fillColor(THEME.TEXT_MUTED).text("STANDARD REGIMEN", margin + contentWidth - 110, p2Y + 13, { width: 98, align: "center" });
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(THEME.PRIMARY).text(dosageText, margin + contentWidth - 110, p2Y + 23, { width: 98, align: "center" });

      p2Y += dosageH + 16;

      // 3. Clinical Safety Monograph & Precautionary Advisory
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(THEME.TEXT_HEADING).text("CLINICAL SAFETY MONOGRAPH & PRECAUTIONARY ADVISORY", margin, p2Y);
      p2Y += 14;

      const cardH = 65;
      const cardW = (contentWidth - 10) / 2;

      // Contraindications
      doc.roundedRect(margin, p2Y, cardW, cardH, 6).fillAndStroke(THEME.WHITE, THEME.BORDER_LIGHT);
      doc.rect(margin, p2Y, 3, cardH).fill(THEME.PRIMARY);
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.PRIMARY).text("CONTRAINDICATIONS", margin + 10, p2Y + 8);
      doc.font("Helvetica").fontSize(7.5).fillColor(THEME.TEXT_BODY).text(
        product.contraindications || "Known hypersensitivity to active substance or excipients. Severe uncompensated hepatic or acute renal insufficiency.",
        margin + 10,
        p2Y + 20,
        { width: cardW - 20, height: 40, ellipsis: true }
      );

      // Precautions
      const pColX = margin + cardW + 10;
      doc.roundedRect(pColX, p2Y, cardW, cardH, 6).fillAndStroke(THEME.WHITE, THEME.BORDER_LIGHT);
      doc.rect(pColX, p2Y, 3, cardH).fill("#7C3AED");
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.PRIMARY).text("CLINICAL PRECAUTIONS", pColX + 10, p2Y + 8);
      doc.font("Helvetica").fontSize(7.5).fillColor(THEME.TEXT_BODY).text(
        product.precautions || product.warnings || "Exercise caution in patients with history of gastrointestinal ulceration. Regular clinical monitoring advised during prolonged therapy.",
        pColX + 10,
        p2Y + 20,
        { width: cardW - 20, height: 40, ellipsis: true }
      );

      p2Y += cardH + 8;

      // Side effects & Pregnancy box
      doc.roundedRect(margin, p2Y, contentWidth, 38, 6).fillAndStroke(THEME.BG_ZEBRA, THEME.BORDER_LIGHT);
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.TEXT_HEADING).text("Reported Adverse Reactions: ", margin + 10, p2Y + 8, { continued: true });
      doc.font("Helvetica").fontSize(7.5).fillColor(THEME.TEXT_BODY).text(
        product.sideEffects || "Generally well-tolerated. Transient mild gastrointestinal symptoms may occur in sensitive individuals.",
        { width: contentWidth - 20, lineBreak: false, ellipsis: true }
      );

      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.TEXT_HEADING).text("Pregnancy & Lactation Advisory: ", margin + 10, p2Y + 21, { continued: true });
      doc.font("Helvetica").fontSize(7.5).fillColor(THEME.TEXT_BODY).text(
        product.pregnancyInfo || product.lactationInfo || "Use during pregnancy or lactation strictly upon authorized clinical advice by an RMP.",
        { width: contentWidth - 20, lineBreak: false, ellipsis: true }
      );

      p2Y += 50;

      // 4. Regulatory Warning & Storage Directives
      const regW1 = contentWidth * 0.58;
      const regW2 = contentWidth - regW1 - 10;
      const regH = 46;

      doc.roundedRect(margin, p2Y, regW1, regH, 6).fillAndStroke(THEME.BG_ZEBRA, THEME.BORDER_LIGHT);
      doc.rect(margin, p2Y, 3, regH).fill(THEME.TEXT_MUTED);
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.TEXT_HEADING).text("SCHEDULE H PRESCRIPTION WARNING", margin + 10, p2Y + 8);
      doc.font("Helvetica-Bold").fontSize(7).fillColor(THEME.TEXT_MUTED).text(
        "WARNING: To be sold by retail on the prescription of a Registered Medical Practitioner (RMP) only. Not for self-administration.",
        margin + 10,
        p2Y + 20,
        { width: regW1 - 20, lineBreak: true }
      );

      const reg2X = margin + regW1 + 10;
      doc.roundedRect(reg2X, p2Y, regW2, regH, 6).fillAndStroke(THEME.BG_ZEBRA, THEME.BORDER_LIGHT);
      doc.rect(reg2X, p2Y, 3, regH).fill(THEME.TEXT_MUTED);
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(THEME.TEXT_HEADING).text("STORAGE & HANDLING", reg2X + 10, p2Y + 8);
      doc.font("Helvetica").fontSize(7).fillColor(THEME.TEXT_MUTED).text(
        product.storage || "Store below 25°C in a dry and cool place. Protect from moisture and direct sunlight.",
        reg2X + 10,
        p2Y + 20,
        { width: regW2 - 20, height: 22, ellipsis: true }
      );

      // 5. Scannable QR Code Call-To-Action Box (Offline PDF -> Online Enquiry)
      const qrBoxY = p2Y + regH + 14;
      const qrBoxH = 66;
      doc.roundedRect(margin, qrBoxY, contentWidth, qrBoxH, 7).fillAndStroke(THEME.PRIMARY_LIGHT, THEME.PRIMARY_BORDER);
      if (qrBuffer) {
        try {
          doc.roundedRect(margin + 10, qrBoxY + 7, 52, 52, 5).fill(THEME.WHITE);
          doc.image(qrBuffer, margin + 12, qrBoxY + 9, { width: 48, height: 48 });
        } catch {
          // Ignore QR draw fallback
        }
      }
      const qrTextX = qrBuffer ? margin + 74 : margin + 14;
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(THEME.PRIMARY).text(
        "SCAN QR TO ORDER OR REQUEST WHOLESALE QUOTE ONLINE",
        qrTextX,
        qrBoxY + 12,
        { width: contentWidth - 90, lineBreak: false, ellipsis: true }
      );
      doc.font("Helvetica").fontSize(7.5).fillColor(THEME.TEXT_BODY).text(
        `View live packshots, composition, verified reviews & submit instant stockist/bulk enquiries for ${product.name}:`,
        qrTextX,
        qrBoxY + 26,
        { width: contentWidth - 90, lineBreak: true }
      );
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor("#0F172A").text(
        `${productOnlineUrl}   |   WhatsApp / Call: ${phone}`,
        qrTextX,
        qrBoxY + 47,
        { width: contentWidth - 90, lineBreak: false, ellipsis: true }
      );

      drawFooter(2);

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

export default {
  generateVisualAidPdf,
};
