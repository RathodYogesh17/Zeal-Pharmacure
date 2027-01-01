import mongoose from "mongoose";
import Content from "../models/content.model";
import "../models/user.model";
import "../models/media.model";
import AppError from "../utils/appError";
import HTTP_STATUS from "../constants/httpStatus";
import MESSAGES from "../constants/messages";
import { buildPagination } from "../utils/pagination";
import { escapeRegex } from "../config/security";
import type {
  ICreateContentRequest,
  IUpdateContentRequest,
  IContentQuery,
} from "../types/content.types";
import type { IAuthenticatedUser } from "../types/user.types";

const auditPopulate = [
  { path: "createdBy", select: "name email role" },
  { path: "updatedBy", select: "name email role" },
  { path: "mediaIds", select: "url originalName mimeType size" },
];

const defaultCmsSeeds: Array<{
  key: string;
  slug: string;
  title: string;
  description: string;
  contentType: "PAGE" | "SECTION" | "BANNER" | "FAQ" | "POLICY" | "SETTING";
  section: string;
  content: unknown;
  seo?: Record<string, unknown>;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt: Date;
  isActive: boolean;
  isDeleted: boolean;
}> = [
    {
      key: "about-us",
      slug: "about-us",
      title: "About Zeal Pharmaceuticals",
      description: "Company history, vision, mission, and leadership message.",
      contentType: "PAGE",
      section: "company",
      content: {
        companyStory:
          "Zeal Pharmaceuticals is an ISO 9001:2015 and WHO-GMP compliant pharmaceutical enterprise dedicated to enhancing human healthcare through cutting-edge formulation sciences, rigorous clinical standards, and nationwide Stockists Distribution partnerships.",
        mission:
          "To provide high-quality, affordable and clinically reliable pharmaceutical formulations while building trusted relationships with doctors, healthcare professionals and distribution partners through ethical business practices.",
        vision:
          "To become a trusted pharmaceutical marketing and distribution company across India, recognized for quality formulations, reliable supply chains, strong stockist partnerships and excellence in healthcare distribution.",
        directorName: "Board of Directors",
        directorTitle: "Executive Leadership, Zeal Pharmaceuticals",
        directorMessage:
          "At Zeal Pharma, quality is never an accident; it is always the result of high intention, sincere effort, intelligent direction, and skillful execution. We welcome ambitious pharma entrepreneurs to grow with us.",
        stats: [
          { label: "Approved Formulations", value: "250+", icon: "Pill" },
          { label: "Active Stockist Partners", value: "650+", icon: "Users" },
          { label: "States & UTs Covered", value: "22+", icon: "MapPin" },
          { label: "WHO-GMP Certified", value: "100%", icon: "ShieldCheck" },
        ],
      },
      seo: {
        metaTitle: "About Us | Zeal Pharmaceuticals - WHO-GMP Stockists Distribution",
        metaDescription:
          "Learn about Zeal Pharmaceuticals, our state-of-the-art WHO-GMP manufacturing facilities, and authorized Stockists Distribution programs.",
        keywords: ["Zeal Pharma", "Stockists Distribution Gujarat", "WHO-GMP Pharma Manufacturer"],
      },
      status: "PUBLISHED",
      publishedAt: new Date("2024-01-01"),
      isActive: true,
      isDeleted: false,
    },
    {
      key: "certifications",
      slug: "certifications",
      title: "Manufacturing Standards & Certifications",
      description: "WHO-GMP, ISO 9001:2015, GLP, and Schedule M certifications.",
      contentType: "PAGE",
      section: "compliance",
      content: {
        intro:
          "Our formulation facilities operate under stringent Good Manufacturing Practices (cGMP) ensuring zero-defect packaging, chemical stability, and peak clinical bioavailability.",
        items: [
          {
            id: "who-gmp",
            title: "WHO-GMP Certification",
            code: "GMP/FDCA/WHO-COMPLIANT",
            issuer: "Food and Drugs Control Administration (FDCA)",
            validUntil: "Permanent / Ongoing Compliance",
            description:
              "Certified for adherence to international World Health Organization Good Manufacturing Practices for solid orals, liquids, and topical formulations.",
          },
          {
            id: "iso-9001",
            title: "ISO 9001:2015 Quality Management System",
            code: "ISO-QMS-9001",
            issuer: "International Organization for Standardization",
            validUntil: "Current",
            description:
              "Certified QMS covering pharmaceutical design, formulation development, quality control testing, and national logistics.",
          },
          {
            id: "glp",
            title: "Good Laboratory Practices (GLP)",
            code: "GLP-LAB-STABILITY",
            issuer: "National Quality Council",
            validUntil: "Current",
            description:
              "Fully equipped analytical testing laboratory featuring modern HPLC, dissolution testing apparatus, and microbiological incubators.",
          },
          {
            id: "schedule-m",
            title: "Schedule M Compliance",
            code: "SCH-M/DRUGS-COSMETICS-ACT",
            issuer: "State Drug Regulatory Authority",
            validUntil: "Current",
            description:
              "Strict compliance with Indian Drugs & Cosmetics Act Schedule M requirements for cleanrooms, AHUs, and sterile water systems.",
          },
        ],
      },
      seo: {
        metaTitle: "Certifications & Quality Standards | Zeal Pharmaceuticals",
        metaDescription: "WHO-GMP, ISO 9001:2015, and Schedule M certifications of Zeal Pharmaceuticals.",
      },
      status: "PUBLISHED",
      publishedAt: new Date("2024-01-01"),
      isActive: true,
      isDeleted: false,
    },
    {
      key: "faqs",
      slug: "faqs",
      title: "Common Questions About Zeal Pharma",
      description: "Find answers about becoming an authorized stockist or distributor, product availability, wholesale orders, business requirements and partnership support.",
      contentType: "FAQ",
      section: "franchise",
      content: {
        title: "Common Questions About Zeal Pharma",
        description: "Find answers about becoming an authorized stockist or distributor, product availability, wholesale orders, business requirements and partnership support.",
        items: [
          {
            id: "faq-1",
            category: "Stockists Distribution",
            question: "Does Zeal Pharmaceuticals provide exclusive Stockists Distribution rights?",
            answer: "Zeal Pharmacure offers stockist and distribution opportunities across eligible territories. Territory allocation and exclusivity, where applicable, are subject to company approval and a formal distribution agreement.",
            sortOrder: 1,
          },
          {
            id: "faq-2",
            category: "Eligibility & Licenses",
            question: "What legal documents are mandatory to apply for Stockists Distribution?",
            answer: "Applicants may be required to provide valid business registration details, applicable wholesale drug licence, GST registration, PAN and other relevant business documents. Final requirements depend on the business category and applicable regulations.",
            sortOrder: 2,
          },
          {
            id: "faq-3",
            category: "Order & Dispatch",
            question: "How quickly are orders dispatched after confirmation?",
            answer: "Orders are processed after confirmation and applicable payment or credit approval. Dispatch timelines depend on product availability, order quantity and delivery location. Our team will share the expected dispatch schedule.",
            sortOrder: 3,
          },
          {
            id: "faq-4",
            category: "Promotional Support",
            question: "What promotional inputs and marketing collaterals are provided?",
            answer: "Depending on the partnership arrangement, eligible stockists may receive product catalogues, promotional materials, product information and marketing support to help develop their local business.",
            sortOrder: 4,
          },
          {
            id: "faq-5",
            category: "Order & Dispatch",
            question: "What is the minimum initial order value for becoming a stockist?",
            answer: "Initial order requirements depend on the selected product portfolio and business arrangement. Contact our business development team to understand the applicable minimum order value and wholesale pricing.",
            sortOrder: 5,
          },
        ],
      },
      seo: {
        metaTitle: "Stockists Distribution FAQs | Zeal Pharmaceuticals",
        metaDescription: "Answers to common questions regarding Stockists Distribution, Drug License, and wholesale margins.",
      },
      status: "PUBLISHED",
      publishedAt: new Date("2024-01-01"),
      isActive: true,
      isDeleted: false,
    },
    {
      key: "banners",
      slug: "home-banners",
      title: "Homepage Hero Banners",
      description: "Rotating banners on homepage.",
      contentType: "BANNER",
      section: "home",
      content: [
        {
          id: "banner-1",
          title: "Become an Authorized Stockist with Zeal Pharmacure",
          subtitle:
            "Partner with Zeal Pharmacure to access a growing portfolio of quality pharmaceutical formulations, competitive wholesale opportunities and dedicated distribution support across India.",
          badge: "QUALITY-FOCUSED WHOLESALE & STOCKIST DISTRIBUTION",
          imageUrl: "/banners/home_animated_world.jpg",
          ctaText: "Become a Stockist",
          ctaLink: "/contact",
          secondaryCtaText: "Explore Products",
          secondaryCtaLink: "/products",
          sortOrder: 1,
          isActive: true,
        },
        {
          id: "banner-2",
          title: "Reliable Pharmaceutical Supply for Growing Distribution Businesses",
          subtitle:
            "Access a wide range of pharmaceutical formulations with organized inventory management, reliable dispatch and distribution support.",
          badge: "PAN-INDIA DISTRIBUTION NETWORK",
          imageUrl: "/banners/home_animated_depot.jpg",
          ctaText: "Explore Our Products",
          ctaLink: "/products",
          secondaryCtaText: "Become a Stockist",
          secondaryCtaLink: "/contact",
          sortOrder: 2,
          isActive: true,
        },
        {
          id: "banner-3",
          title: "Grow Your Pharmaceutical Business with Dedicated Partner Support",
          subtitle:
            "Strengthen your market presence with promotional materials, product information resources and marketing support designed to help our distribution partners grow.",
          badge: "PARTNER GROWTH & MARKETING SUPPORT",
          imageUrl: "/banners/home_animated_marketing.jpg",
          ctaText: "Request Partner Support",
          ctaLink: "/contact",
          secondaryCtaText: "View Our Products",
          secondaryCtaLink: "/products",
          sortOrder: 3,
          isActive: true,
        },
      ],
      seo: {
        metaTitle: "Zeal Pharmaceuticals - Premier Stockists & Distribution Partner",
      },
      status: "PUBLISHED",
      publishedAt: new Date("2024-01-01"),
      isActive: true,
      isDeleted: false,
    },
    {
      key: "contact-info",
      slug: "contact-info",
      title: "Corporate & Contact Information",
      description: "Office, manufacturing plant addresses, and contact numbers.",
      contentType: "SETTING",
      section: "corporate",
      content: {
        companyName: "Zeal Pharmaceuticals",
        headOfficeAddress: "7015 - A, 7TH FLOOR, BTM, NEAR SITANAGAR CHOWK, PUNAGAM, SURAT-395010 (Gujarat)",
        plantAddress: "7015 - A, 7TH FLOOR, BTM, NEAR SITANAGAR CHOWK, PUNAGAM, SURAT-395010 (Gujarat)",
        phone: "+91 9909160190",
        salesHelpline: "+91 9909160190",
        hrHelpline: "+91 9909160190",
        email: "zealpharmacure@gmail.com",
        salesEmail: "zealpharmacure@gmail.com",
        whatsappNumber: "+91 9909160190",
        gstNumber: "24AAACZ1234F1Z5",
        drugLicenseNumber: "20B-123456 / 21B-123456",
        workingHours: "Monday - Saturday: 9:30 AM - 6:30 PM",
      },
      status: "PUBLISHED",
      publishedAt: new Date("2024-01-01"),
      isActive: true,
      isDeleted: false,
    },
  ];

let cmsSeedCompleted = false;
let cmsSeedPromise: Promise<void> | null = null;

/**
 * Ensures default CMS content exists in database and normalizes existing documents
 * once per server cold start (eliminates 8 redundant DB writes/queries per HTTP call).
 */
const ensureCmsSeeded = async (): Promise<void> => {
  if (cmsSeedCompleted) return;
  if (!cmsSeedPromise) {
    cmsSeedPromise = runCmsSeedOnce()
      .then(() => {
        cmsSeedCompleted = true;
      })
      .catch((err) => {
        cmsSeedPromise = null;
        throw err;
      });
  }
  await cmsSeedPromise;
};

const runCmsSeedOnce = async (): Promise<void> => {
  // Normalize any existing documents that were created without isDeleted or status
  await Content.updateMany(
    { isDeleted: { $exists: false } },
    { $set: { isDeleted: false } }
  );
  await Content.updateMany(
    { status: { $exists: false } },
    { $set: { status: "PUBLISHED" } }
  );
  await Content.updateMany(
    { isActive: { $exists: false } },
    { $set: { isActive: true } }
  );

  for (const seed of defaultCmsSeeds) {
    const existing = await Content.findOne({ key: seed.key });
    if (!existing) {
      await Content.create(seed);
    } else {
      const updateFields: Record<string, unknown> = {};
      if (existing.isDeleted === undefined || existing.isDeleted === null) updateFields.isDeleted = false;
      if (!existing.status) updateFields.status = "PUBLISHED";
      if (!existing.contentType) updateFields.contentType = seed.contentType;
      if (!existing.slug) updateFields.slug = seed.slug;
      if (existing.isActive === undefined || existing.isActive === null) updateFields.isActive = true;
      if (!existing.publishedAt) updateFields.publishedAt = seed.publishedAt || new Date();
      if (seed.key === "contact-info" && existing.content) {
        const c = existing.content as Record<string, unknown>;
        const updatedContact: Record<string, unknown> = { ...c };
        let hasChanges = false;

        if (
          String(c.phone || '').includes('74360') ||
          String(c.salesHelpline || '').includes('74360') ||
          String(c.hrHelpline || '').includes('74360') ||
          String(c.whatsappNumber || '').includes('74360') ||
          String(c.phone || '').includes('93162') ||
          String(c.salesHelpline || '').includes('93162') ||
          String(c.hrHelpline || '').includes('93162') ||
          String(c.whatsappNumber || '').includes('93162')
        ) {
          updatedContact.phone = "+91 9909160190";
          updatedContact.salesHelpline = "+91 9909160190";
          updatedContact.hrHelpline = "+91 9909160190";
          updatedContact.whatsappNumber = "+91 9909160190";
          hasChanges = true;
        }

        if (
          !c.headOfficeAddress ||
          !String(c.headOfficeAddress).includes("7015 - A") ||
          !String(c.headOfficeAddress).includes("SITANAGAR CHOWK")
        ) {
          updatedContact.headOfficeAddress = "7015 - A, 7TH FLOOR, BTM, NEAR SITANAGAR CHOWK, PUNAGAM, SURAT-395010 (Gujarat)";
          updatedContact.plantAddress = "7015 - A, 7TH FLOOR, BTM, NEAR SITANAGAR CHOWK, PUNAGAM, SURAT-395010 (Gujarat)";
          hasChanges = true;
        }

        if (
          !c.email ||
          String(c.email).includes("info@zealpharma.com") ||
          !String(c.email).includes("zealpharmacure@gmail.com")
        ) {
          updatedContact.email = "zealpharmacure@gmail.com";
          updatedContact.salesEmail = "zealpharmacure@gmail.com";
          hasChanges = true;
        }

        if (hasChanges) {
          updateFields.content = updatedContact;
        }
      }
      if (seed.key === "faqs" && existing.content) {
        const currentFaqContent = existing.content as Record<string, any>;
        const defaultFaqContent = seed.content as Record<string, any>;
        const currentItems = Array.isArray(currentFaqContent.items) ? currentFaqContent.items : [];
        const defaultItems = Array.isArray(defaultFaqContent.items) ? defaultFaqContent.items : [];
        const oldAnswerMarkers: Record<number, string[]> = {
          1: ["Yes. We offer strictly protected territory rights backed by a formal Stockists Distribution Agreement"],
          2: ["A valid Wholesale Drug License (Form 20B and Form 21B)"],
          3: ["Orders are dispatched within 24 to 48 hours of confirmation", "Orders are promptly dispatched from our Surat Central Depot"],
          4: ["We supply comprehensive promotional inputs free of charge"],
          5: ["We offer flexible initial investment brackets starting from"],
        };
        let faqCopyChanged = false;
        const updatedItems = currentItems.map((item: Record<string, any>) => {
          const sortOrder = Number(item.sortOrder);
          const defaultItem = defaultItems.find((candidate: Record<string, any>) => Number(candidate.sortOrder) === sortOrder);
          const legacyAnswer = oldAnswerMarkers[sortOrder]?.some((marker) => String(item.answer || "").startsWith(marker));
          if (!defaultItem || !legacyAnswer) return item;
          faqCopyChanged = true;
          return { ...item, question: defaultItem.question, answer: defaultItem.answer, category: defaultItem.category };
        });

        const updatedFaqContent = { ...currentFaqContent };
        if (!updatedFaqContent.title || updatedFaqContent.title === "Frequently Asked Questions (Stockists Distribution)") {
          updatedFaqContent.title = defaultFaqContent.title;
          faqCopyChanged = true;
        }
        if (!updatedFaqContent.description || updatedFaqContent.description === "Common questions from prospective stockists, distributors, and chemists.") {
          updatedFaqContent.description = defaultFaqContent.description;
          faqCopyChanged = true;
        }
        if (faqCopyChanged) {
          updatedFaqContent.items = updatedItems;
          updateFields.content = updatedFaqContent;
        }

        if (!existing.title || existing.title === "Frequently Asked Questions (Stockists Distribution)") {
          updateFields.title = seed.title;
        }
        if (!existing.description || existing.description === "Common questions regarding Stockists Distribution, commercial terms, and orders.") {
          updateFields.description = seed.description;
        }
      }
      if (Object.keys(updateFields).length > 0) {
        await Content.updateOne({ _id: existing._id }, { $set: updateFields });
      }
    }
  }
};

const createContent = async (body: ICreateContentRequest, user?: IAuthenticatedUser) => {
  await ensureCmsSeeded();

  const cleanKey = body.key.toLowerCase().trim();
  const existing = await Content.findOne({ key: cleanKey });
  if (existing && existing.isDeleted !== true) {
    throw new AppError("Content key already exists", HTTP_STATUS.CONFLICT);
  }

  const seoData = body.seo || body.metadata;
  const status = body.status || "PUBLISHED";
  const publishedAt =
    status === "PUBLISHED"
      ? body.publishedAt
        ? new Date(body.publishedAt)
        : new Date()
      : body.publishedAt
        ? new Date(body.publishedAt)
        : null;

  const contentDocData = {
    key: cleanKey,
    slug: body.slug ? body.slug.trim().toLowerCase() : cleanKey,
    title: body.title.trim(),
    description: body.description?.trim() || "",
    contentType: body.contentType || "SECTION",
    section: body.section?.trim() || "",
    content: body.content,
    mediaIds: body.mediaIds ? body.mediaIds.map((id) => new mongoose.Types.ObjectId(id)) : [],
    seo: {
      metaTitle: seoData?.metaTitle?.trim() || "",
      metaDescription: seoData?.metaDescription?.trim() || "",
      keywords: seoData?.keywords || [],
      canonicalUrl: seoData?.canonicalUrl?.trim() || "",
      ogTitle: seoData?.ogTitle?.trim() || "",
      ogDescription: seoData?.ogDescription?.trim() || "",
      ogImage: seoData?.ogImage || null,
    },
    sortOrder: Number(body.sortOrder) || 0,
    status,
    publishedAt,
    scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    createdBy: user?._id ? new mongoose.Types.ObjectId(user._id) : null,
    updatedBy: user?._id ? new mongoose.Types.ObjectId(user._id) : null,
    isDeleted: false,
    deletedAt: null,
    deletedBy: null,
  };

  if (existing) {
    const doc = await Content.findByIdAndUpdate(existing._id, contentDocData, {
      new: true,
      runValidators: true,
    });
    return Content.findById(doc!._id).populate(auditPopulate).lean();
  }

  const doc = await Content.create(contentDocData);
  return Content.findById(doc._id).populate(auditPopulate).lean();
};

const getContentByKey = async (keyOrSlug: string, isPublic = true) => {
  await ensureCmsSeeded();

  const clean = keyOrSlug.toLowerCase().trim();
  const filter: Record<string, unknown> = {
    $or: [{ key: clean }, { slug: clean }],
    isDeleted: { $ne: true },
  };

  if (isPublic) {
    filter.isActive = { $ne: false };
    filter.status = { $nin: ["DRAFT", "ARCHIVED"] };
  }

  const doc = await Content.findOne(filter).populate(auditPopulate).lean();
  if (!doc) {
    throw new AppError(MESSAGES.CONTENT_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return doc;
};

const getAllPublicContent = async () => {
  await ensureCmsSeeded();
  return Content.find({
    isActive: { $ne: false },
    isDeleted: { $ne: true },
    status: { $nin: ["DRAFT", "ARCHIVED"] },
  })
    .select("key slug title description contentType section content mediaIds seo sortOrder updatedAt")
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean();
};

const getAllContentAdmin = async (query: IContentQuery = {}) => {
  await ensureCmsSeeded();

  const filter: Record<string, unknown> = { isDeleted: { $ne: true } };

  if (query.contentType) {
    filter.contentType = query.contentType;
  }

  if (query.section) {
    filter.section = query.section.trim();
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.isActive !== undefined) {
    filter.isActive = query.isActive === "true";
  }

  if (query.search && query.search.trim()) {
    const searchRegex = { $regex: escapeRegex(query.search.trim()), $options: "i" };
    filter.$or = [
      { key: searchRegex },
      { slug: searchRegex },
      { title: searchRegex },
      { description: searchRegex },
      { section: searchRegex },
    ];
  }

  const { page, limit, skip } = buildPagination(Number(query.page ?? 1), Number(query.limit ?? 50));

  const [contents, total] = await Promise.all([
    Content.find(filter)
      .populate(auditPopulate)
      .sort({ sortOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Content.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);
  return { contents, total, page, limit, totalPages };
};

const updateContent = async (
  keyOrId: string,
  body: IUpdateContentRequest,
  user?: IAuthenticatedUser
) => {
  await ensureCmsSeeded();

  const clean = keyOrId.toLowerCase().trim();

  // Look for existing content document by _id, key, or slug
  let existing = null;
  if (mongoose.Types.ObjectId.isValid(clean)) {
    existing = await Content.findOne({
      $or: [{ _id: clean }, { key: clean }, { slug: clean }],
    });
  } else {
    existing = await Content.findOne({
      $or: [{ key: clean }, { slug: clean }],
    });
  }

  const updatePayload: Record<string, unknown> = {
    isDeleted: false,
    updatedBy: user?._id ? new mongoose.Types.ObjectId(user._id) : null,
  };

  if (body.content !== undefined) updatePayload.content = body.content;
  if (body.title !== undefined) updatePayload.title = body.title.trim();
  if (body.slug !== undefined) updatePayload.slug = body.slug.trim().toLowerCase();
  if (body.description !== undefined) updatePayload.description = body.description.trim();
  if (body.contentType !== undefined) updatePayload.contentType = body.contentType;
  if (body.section !== undefined) updatePayload.section = body.section.trim();
  if (body.sortOrder !== undefined) updatePayload.sortOrder = Number(body.sortOrder);
  if (body.isActive !== undefined) updatePayload.isActive = Boolean(body.isActive);

  if (body.mediaIds !== undefined) {
    updatePayload.mediaIds = body.mediaIds.map((id) => new mongoose.Types.ObjectId(id));
  }

  if (body.status !== undefined) {
    updatePayload.status = body.status;
    if (body.status === "PUBLISHED" && !existing?.publishedAt && !body.publishedAt) {
      updatePayload.publishedAt = new Date();
    }
  } else if (!existing?.status) {
    updatePayload.status = "PUBLISHED";
  }

  if (body.publishedAt !== undefined) {
    updatePayload.publishedAt = body.publishedAt ? new Date(body.publishedAt) : null;
  }

  if (body.scheduledAt !== undefined) {
    updatePayload.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
  }

  const seoData = body.seo || body.metadata;
  if (seoData !== undefined) {
    updatePayload.seo = {
      metaTitle: seoData.metaTitle?.trim() || "",
      metaDescription: seoData.metaDescription?.trim() || "",
      keywords: seoData.keywords || [],
      canonicalUrl: seoData.canonicalUrl?.trim() || "",
      ogTitle: seoData.ogTitle?.trim() || "",
      ogDescription: seoData.ogDescription?.trim() || "",
      ogImage: seoData.ogImage || null,
    };
  }

  if (!existing) {
    const created = await Content.create({
      key: clean,
      slug: body.slug ? body.slug.trim().toLowerCase() : clean,
      title: body.title || clean.toUpperCase(),
      content: body.content ?? {},
      createdBy: user?._id ? new mongoose.Types.ObjectId(user._id) : null,
      isDeleted: false,
      status: "PUBLISHED",
      publishedAt: new Date(),
      isActive: true,
      ...updatePayload,
    });
    return Content.findById(created._id).populate(auditPopulate).lean();
  }

  const updated = await Content.findByIdAndUpdate(existing._id, updatePayload, {
    new: true,
    runValidators: true,
  })
    .populate(auditPopulate)
    .lean();

  return updated;
};

const deleteContent = async (keyOrId: string, user?: IAuthenticatedUser) => {
  const clean = keyOrId.toLowerCase().trim();
  const filter: Record<string, unknown> = {
    isDeleted: { $ne: true },
  };

  if (mongoose.Types.ObjectId.isValid(clean)) {
    filter.$or = [{ _id: clean }, { key: clean }, { slug: clean }];
  } else {
    filter.$or = [{ key: clean }, { slug: clean }];
  }

  const deleted = await Content.findOneAndUpdate(
    filter,
    {
      isDeleted: true,
      deletedAt: new Date(),
      deletedBy: user?._id ? new mongoose.Types.ObjectId(user._id) : null,
    },
    { new: true }
  ).lean();

  if (!deleted) {
    throw new AppError(MESSAGES.CONTENT_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return {
    _id: deleted._id,
    key: deleted.key,
    title: deleted.title,
    isDeleted: deleted.isDeleted,
    deletedAt: deleted.deletedAt,
  };
};

export {
  ensureCmsSeeded,
  createContent,
  getContentByKey,
  getAllPublicContent,
  getAllContentAdmin,
  updateContent,
  deleteContent,
};
