import crypto from "crypto";
import Product from "../models/product.model";
import Category from "../models/category.model";
import SubCategory from "../models/subCategory.model";
import Indication from "../models/indication.model";
import ProductEnquiry from "../models/productEnquiry.model";
import FranchiseEnquiry from "../models/franchiseEnquiry.model";
import CareerApplication from "../models/careerApplication.model";
import JobOpening from "../models/jobOpening.model";
import User from "../models/user.model";
import Review from "../models/review.model";
import Media from "../models/media.model";
import { WebsiteVisitDaily, WebsiteVisitorPing } from "../models/websiteVisit.model";
import { buildWhatsAppClickToChatUrl } from "./notification.service";

interface IDashboardOverview {
  summary: {
    totalProducts: number;
    activeProducts: number;
    inactiveProducts: number;
    featuredProducts: number;
    totalCategories: number;
    totalDivisions: number;
    totalIndications: number;
    totalEnquiries: number;
    pendingEnquiries: number;
    contactedEnquiries: number;
    documentsPendingEnquiries: number;
    inTouchEnquiries: number;
    quotedEnquiries: number;
    approvedEnquiries: number;
    closedEnquiries: number;
    totalFranchiseEnquiries: number;
    totalJobOpenings: number;
    totalApplications: number;
    newApplications: number;
    shortlistedApplications: number;
    totalUsers: number;
    totalReviews: number;
    averagePlatformRating: number;
    totalGalleryImages: number;
    yearsInBusiness: number;
    globalReach: number;
    happyClients: number;
  };
  enquiryBreakdowns: {
    byStatus: Array<{ status: string; count: number }>;
    byType: Array<{ type: string; count: number }>;
    byTopStates: Array<{ state: string; count: number }>;
  };
  productBreakdowns: {
    byDosageForm: Array<{ dosageForm: string; count: number }>;
    byCategory: Array<{ category: string; count: number }>;
  };
  trends: {
    enquiriesLast30Days: Array<{ date: string; count: number }>;
    visitorsLast30Days: Array<{ date: string; count: number }>;
    engagementLast30Days: Array<{ date: string; visitors: number; enquiries: number; inquiries?: number; total: number }>;
    totalVisitors: number;
    totalPageViews: number;
    totalEnquiries: number;
  };
  recentActivities: {
    unifiedActivities: Array<{
      id: string;
      type: "ENQUIRY" | "APPLICATION" | "PRODUCT" | "REVIEW";
      title: string;
      createdAt: Date;
      updatedAt: Date;
      status?: string;
      meta?: string;
    }>;
    recentEnquiries: Array<{
      id: string;
      name: string;
      phone: string;
      email: string;
      city: string;
      state: string;
      enquiryType: string;
      status: string;
      createdAt: Date;
      updatedAt: Date;
      instantWhatsAppChatUrl: string;
    }>;
    recentApplications: Array<{
      id: string;
      fullName: string;
      phone: string;
      email: string;
      positionAppliedFor: string;
      totalExperienceYears: number | string;
      qualification: string;
      status: string;
      resumeUrl: string;
      createdAt: Date;
      updatedAt: Date;
    }>;
    recentReviews: Array<{
      id: string;
      reviewerName: string;
      reviewerRole: string;
      rating: number;
      comment: string;
      productName?: string;
      isApproved: boolean;
      createdAt: Date;
      updatedAt: Date;
    }>;
  };
}

const getDashboardOverview = async (): Promise<IDashboardOverview> => {
  // 1. Parallel counts for summary KPIs
  const [
    totalProducts,
    activeProducts,
    featuredProducts,
    totalCategories,
    totalDivisions,
    totalIndications,
    totalProductEnquiries,
    totalFranchiseEnquiries,
    totalJobOpenings,
    totalApplications,
    newApplications,
    shortlistedApplications,
    totalUsers,
    totalReviews,
    avgReviewAgg,
    totalGalleryImages,
  ] = await Promise.all([
    Product.countDocuments({ isDeleted: false }),
    Product.countDocuments({ isActive: true, isDeleted: false }),
    Product.countDocuments({ isFeatured: true, isDeleted: false }),
    Category.countDocuments({ isDeleted: false }),
    SubCategory.countDocuments({ isDeleted: false }),
    Indication.countDocuments({ isDeleted: false }),
    ProductEnquiry.countDocuments({ isDeleted: false }),
    FranchiseEnquiry.countDocuments({ isDeleted: false }),
    JobOpening.countDocuments({ isDeleted: false }),
    CareerApplication.countDocuments({ isDeleted: false }),
    CareerApplication.countDocuments({ status: "NEW", isDeleted: false }),
    CareerApplication.countDocuments({ status: "SHORTLISTED", isDeleted: false }),
    User.countDocuments({ isDeleted: false }),
    Review.countDocuments({ isDeleted: false }),
    Review.aggregate([
      { $match: { isApproved: true, isDeleted: false } },
      { $group: { _id: null, avgRating: { $avg: "$rating" } } },
    ]),
    Media.countDocuments({ isDeleted: false }),
  ]);

  const totalEnquiries = totalProductEnquiries + totalFranchiseEnquiries;

  const averagePlatformRating =
    avgReviewAgg.length > 0 ? Math.round(avgReviewAgg[0].avgRating * 10) / 10 : 5.0;

  // 2. Aggregations for charts & breakdowns (Including both Product & Franchise Enquiries)
  const [
    productEnquiriesByStatusAgg,
    franchiseEnquiriesByStatusAgg,
    productEnquiriesByTypeAgg,
    productEnquiriesByTopStatesAgg,
    franchiseEnquiriesByTopStatesAgg,
    productsByDosageAgg,
    productsByCategoryAgg,
    productTrendsAgg,
    franchiseTrendsAgg,
  ]: [
      Array<{ _id: string; count: number }>,
      Array<{ _id: string; count: number }>,
      Array<{ _id: string; count: number }>,
      Array<{ _id: string; count: number }>,
      Array<{ _id: string; count: number }>,
      Array<{ _id: string; count: number }>,
      Array<{ _id: string; count: number }>,
      Array<{ _id: string; count: number }>,
      Array<{ _id: string; count: number }>,
    ] = await Promise.all([
      ProductEnquiry.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      FranchiseEnquiry.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ProductEnquiry.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$enquiryType", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ProductEnquiry.aggregate([
        { $match: { isDeleted: false, state: { $ne: "" } } },
        { $group: { _id: "$state", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 7 },
      ]),
      FranchiseEnquiry.aggregate([
        { $match: { isDeleted: false, state: { $ne: "" } } },
        { $group: { _id: "$state", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 7 },
      ]),
      Product.aggregate([
        { $match: { isDeleted: false, dosageForm: { $ne: "" } } },
        { $group: { _id: "$dosageForm", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Product.aggregate([
        { $match: { isDeleted: false } },
        { $lookup: { from: "categories", localField: "category", foreignField: "_id", as: "cat" } },
        { $unwind: { path: "$cat", preserveNullAndEmptyArrays: true } },
        { $group: { _id: { $ifNull: ["$cat.name", "Uncategorized"] }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ProductEnquiry.aggregate([
        { $match: { isDeleted: false, createdAt: { $gte: new Date(Date.now() - 30 * 86400000) } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      FranchiseEnquiry.aggregate([
        { $match: { isDeleted: false, createdAt: { $gte: new Date(Date.now() - 30 * 86400000) } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

  // Combine enquiry statuses across Product & Franchise
  const statusMap = new Map<string, number>();
  for (const s of [...productEnquiriesByStatusAgg, ...franchiseEnquiriesByStatusAgg]) {
    if (s._id) {
      statusMap.set(s._id, (statusMap.get(s._id) || 0) + s.count);
    }
  }
  const combinedEnquiriesByStatus = Array.from(statusMap.entries()).map(([status, count]) => ({ status, count }));

  const pendingEnquiries = (statusMap.get("NEW") || 0) + (statusMap.get("PENDING") || 0);
  const contactedEnquiries = (statusMap.get("CONTACTED") || 0) + (statusMap.get("IN_PROGRESS") || 0);
  const documentsPendingEnquiries = statusMap.get("DOCUMENTS_PENDING") || 0;
  const inTouchEnquiries = (statusMap.get("IN_TOUCH") || 0);
  const quotedEnquiries = statusMap.get("QUOTED") || 0;
  const approvedEnquiries = statusMap.get("APPROVED") || 0;
  const closedEnquiries = (statusMap.get("CLOSED") || 0) + (statusMap.get("REJECTED") || 0);
  const inactiveProducts = Math.max(0, totalProducts - activeProducts);

  // Combine enquiry types across Product & Franchise
  const typeMap = new Map<string, number>();
  for (const t of productEnquiriesByTypeAgg) {
    const label = t._id === "SINGLE_PRODUCT" ? "Product" : t._id === "BULK_PRODUCT" ? "Bulk Order" : (t._id || "Product");
    typeMap.set(label, (typeMap.get(label) || 0) + t.count);
  }
  if (totalFranchiseEnquiries > 0) {
    typeMap.set("Stockists / Distribution", totalFranchiseEnquiries);
  }
  const combinedEnquiriesByType = Array.from(typeMap.entries()).map(([type, count]) => ({ type, count }));

  // Combine top states (normalized so cases like 'Gujarat' and 'gujarat' merge)
  const stateMap = new Map<string, number>();
  for (const st of [...productEnquiriesByTopStatesAgg, ...franchiseEnquiriesByTopStatesAgg]) {
    if (st._id && typeof st._id === "string") {
      const clean = st._id.trim();
      if (clean) {
        const normalizedState = clean
          .split(/\s+/)
          .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(" ");
        stateMap.set(normalizedState, (stateMap.get(normalizedState) || 0) + st.count);
      }
    }
  }
  const combinedEnquiriesByTopStates = Array.from(stateMap.entries())
    .map(([state, count]) => ({ state, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 7);

  // 3. Trends: Real Enquiries & Real Tracked Website Visitors over last 30 days
  const enquiriesTrendMap = new Map<string, number>();
  for (const item of [...productTrendsAgg, ...franchiseTrendsAgg]) {
    enquiriesTrendMap.set(item._id, (enquiriesTrendMap.get(item._id) || 0) + item.count);
  }

  const start30d = new Date();
  start30d.setDate(start30d.getDate() - 29);
  const start30dStr = start30d.toISOString().slice(0, 10);

  const dailyVisitsDocs = await WebsiteVisitDaily.find({
    date: { $gte: start30dStr },
  })
    .select("date uniqueVisitors pageViews")
    .lean();

  const visitsTrendMap = new Map<string, { uniqueVisitors: number; pageViews: number }>();
  for (const doc of dailyVisitsDocs as Array<{ date: string; uniqueVisitors?: number; pageViews?: number }>) {
    if (doc.date) {
      visitsTrendMap.set(doc.date, {
        uniqueVisitors: Number(doc.uniqueVisitors || 0),
        pageViews: Number(doc.pageViews || 0),
      });
    }
  }

  const filled30DaysEnquiries: Array<{ date: string; count: number }> = [];
  const filled30DaysVisitors: Array<{ date: string; count: number }> = [];
  const filled30DaysEngagement: Array<{ date: string; visitors: number; enquiries: number; inquiries: number; total: number }> = [];
  let totalPageViews30d = 0;

  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const inqCount = enquiriesTrendMap.get(dateStr) || 0;
    const visitMetrics = visitsTrendMap.get(dateStr);
    const dayVisitors = visitMetrics?.uniqueVisitors || 0;
    totalPageViews30d += visitMetrics?.pageViews || 0;

    filled30DaysEnquiries.push({ date: dateStr, count: inqCount });
    filled30DaysVisitors.push({ date: dateStr, count: dayVisitors });
    filled30DaysEngagement.push({
      date: dateStr,
      visitors: dayVisitors,
      enquiries: inqCount,
      inquiries: inqCount,
      total: dayVisitors + inqCount,
    });
  }

  // 4. Recent streams
  const [
    recentProductEnquiriesRaw,
    recentFranchiseEnquiriesRaw,
    recentApplicationsRaw,
    recentReviewsRaw,
    recentProductsRaw,
  ] = await Promise.all([
    ProductEnquiry.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    FranchiseEnquiry.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    CareerApplication.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Review.find({ isDeleted: false })
      .populate("product", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Product.find({ isDeleted: false })
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const recentEnquiries = [
    ...recentProductEnquiriesRaw.map((e) => ({
      id: String(e._id),
      name: e.name,
      phone: e.phone,
      email: e.email,
      city: e.city,
      state: e.state,
      enquiryType: e.enquiryType || "PRODUCT",
      status: e.status,
      createdAt: (e as any).createdAt || new Date(),
      updatedAt: (e as any).updatedAt || (e as any).createdAt || new Date(),
      instantWhatsAppChatUrl: buildWhatsAppClickToChatUrl(e.phone, e.name, e.enquiryType || "PRODUCT"),
    })),
    ...recentFranchiseEnquiriesRaw.map((f) => ({
      id: String(f._id),
      name: f.name,
      phone: f.phone,
      email: f.email,
      city: f.city,
      state: f.state,
      enquiryType: "FRANCHISE",
      status: f.status,
      createdAt: (f as any).createdAt || new Date(),
      updatedAt: (f as any).updatedAt || (f as any).createdAt || new Date(),
      instantWhatsAppChatUrl: buildWhatsAppClickToChatUrl(f.phone, f.name, "FRANCHISE"),
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  const recentApplications = recentApplicationsRaw.map((a) => ({
    id: String(a._id),
    fullName: a.fullName,
    phone: a.phone,
    email: a.email,
    positionAppliedFor: a.positionAppliedFor,
    totalExperienceYears: a.totalExperienceYears,
    qualification: a.qualification,
    status: a.status,
    resumeUrl: a.resumeUrl || "",
    createdAt: (a as any).createdAt || new Date(),
    updatedAt: (a as any).updatedAt || (a as any).createdAt || new Date(),
  }));

  const recentReviews = recentReviewsRaw.map((r) => {
    const prod = r.product as { name?: string } | undefined;
    return {
      id: String(r._id),
      reviewerName: r.reviewerName,
      reviewerRole: r.reviewerRole,
      rating: r.rating,
      comment: r.comment,
      productName: prod?.name || "Medicine",
      isApproved: r.isApproved,
      createdAt: (r as any).createdAt || new Date(),
      updatedAt: (r as any).updatedAt || (r as any).createdAt || new Date(),
    };
  });

  // Combine and sort recent activities chronologically
  const unifiedActivities: Array<{
    id: string;
    type: "ENQUIRY" | "APPLICATION" | "PRODUCT" | "REVIEW";
    title: string;
    createdAt: Date;
    updatedAt: Date;
    status?: string;
    meta?: string;
  }> = [
    ...recentEnquiries.map((e) => ({
      id: e.id,
      type: "ENQUIRY" as const,
      title: `Enquiry from ${e.name} (${e.enquiryType || "General"})`,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
      status: e.status,
      meta: [e.city, e.state].filter(Boolean).join(", "),
    })),
    ...recentApplications.map((a) => ({
      id: a.id,
      type: "APPLICATION" as const,
      title: `Job application from ${a.fullName} for ${a.positionAppliedFor}`,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
      status: a.status,
      meta: String(a.qualification || `${a.totalExperienceYears} yrs exp`),
    })),
    ...recentReviews.map((r) => ({
      id: r.id,
      type: "REVIEW" as const,
      title: `Doctor/User review by ${r.reviewerName} (${r.rating}★)`,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      status: r.isApproved ? "Approved" : "Pending",
      meta: r.productName,
    })),
    ...recentProductsRaw.map((p) => ({
      id: String(p._id),
      type: "PRODUCT" as const,
      title: `Product formulation: ${p.name}`,
      createdAt: (p as any).createdAt || new Date(),
      updatedAt: (p as any).updatedAt || (p as any).createdAt || new Date(),
      status: p.isActive !== false ? "Active" : "Inactive",
      meta: p.dosageForm || "Medicine",
    })),
  ]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
    .slice(0, 10);

  return {
    summary: {
      totalProducts,
      activeProducts,
      inactiveProducts,
      featuredProducts,
      totalCategories,
      totalDivisions,
      totalIndications,
      totalEnquiries,
      pendingEnquiries,
      contactedEnquiries,
      documentsPendingEnquiries,
      inTouchEnquiries,
      quotedEnquiries,
      approvedEnquiries,
      closedEnquiries,
      totalFranchiseEnquiries,
      totalJobOpenings,
      totalApplications,
      newApplications,
      shortlistedApplications,
      totalUsers,
      totalReviews,
      averagePlatformRating,
      totalGalleryImages,
      yearsInBusiness: 33,
      globalReach: 28,
      happyClients: 850,
    },
    enquiryBreakdowns: {
      byStatus: combinedEnquiriesByStatus,
      byType: combinedEnquiriesByType,
      byTopStates: combinedEnquiriesByTopStates,
    },
    productBreakdowns: {
      byDosageForm: productsByDosageAgg.map((df) => ({ dosageForm: df._id, count: df.count })),
      byCategory: productsByCategoryAgg.map((c) => ({ category: c._id, count: c.count })),
    },
    trends: {
      enquiriesLast30Days: filled30DaysEnquiries,
      visitorsLast30Days: filled30DaysVisitors,
      engagementLast30Days: filled30DaysEngagement,
      totalVisitors: filled30DaysVisitors.reduce((a, b) => a + b.count, 0),
      totalPageViews: totalPageViews30d,
      totalEnquiries: filled30DaysEnquiries.reduce((a, b) => a + b.count, 0),
    },
    recentActivities: {
      unifiedActivities,
      recentEnquiries,
      recentApplications,
      recentReviews,
    },
  };
};

const BOT_UA_REGEX = /(bot|crawl|spider|slurp|googlebot|bingbot|yandex|duckduckbot|baiduspider|facebookexternalhit|whatsapp|twitterbot|telegrambot|linkedinbot|headless|phantom|lighthouse|curl|wget)/i;

const recordWebsiteVisit = async (params: {
  visitorId?: string;
  userAgent?: string;
  ip?: string;
}): Promise<{ tracked: boolean }> => {
  const ua = String(params.userAgent || "");
  if (BOT_UA_REGEX.test(ua)) {
    return { tracked: false };
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const rawIdentity = (params.visitorId || "").trim() || `${params.ip || "anon"}:${ua}`;
  const identityHash = crypto.createHash("sha256").update(rawIdentity).digest("hex").slice(0, 32);
  const sessionKey = `${identityHash}:${todayStr}`;

  let isNewDailyVisitor = false;
  try {
    await WebsiteVisitorPing.create({
      sessionKey,
      expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
    });
    isNewDailyVisitor = true;
  } catch (err: any) {
    // Duplicate key (E11000) means this visitor already visited today
    if (err?.code !== 11000) {
      throw err;
    }
  }

  await WebsiteVisitDaily.findOneAndUpdate(
    { date: todayStr },
    {
      $inc: {
        pageViews: 1,
        uniqueVisitors: isNewDailyVisitor ? 1 : 0,
      },
    },
    { upsert: true, new: true }
  );

  return { tracked: true };
};

export { getDashboardOverview, recordWebsiteVisit };
export default { getDashboardOverview, recordWebsiteVisit };
