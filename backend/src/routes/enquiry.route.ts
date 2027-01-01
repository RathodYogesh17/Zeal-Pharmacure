import { Router } from "express";
import {
  createProductEnquiry,
  createFranchiseEnquiry,
  createEnquiry,
  confirmEnquiry,
  validateDrugLicense,
  getAllProductEnquiries,
  getAllFranchiseEnquiries,
  getAllEnquiries,
  getEnquiry,
  updateEnquiryStatus,
  assignEnquiry,
  addEnquiryNote,
  deleteEnquiry,
  replyEnquiryEmail,
  getRecentNotifications,
  authorizeRealtime,
} from "../controllers/enquiry.controller";
import {
  createProductEnquirySchema,
  createFranchiseEnquirySchema,
  createEnquirySchema,
  validateDlSchema,
  updateEnquiryStatusSchema,
  assignEnquirySchema,
  addEnquiryNoteSchema,
  enquiryQuerySchema,
} from "../validations/enquiry.validation";
import { validate, validateQuery } from "../middleware/validation.middleware";
import { authMiddleware } from "../middleware/auth.middleware";
import { requirePermissions, requireAnyPermission } from "../middleware/role.middleware";
import { enquiryRateLimiter } from "../middleware/rateLimit.middleware";
import PERMISSIONS from "../constants/permissions";
import asyncHandler from "../utils/asyncHandler";

const enquiryRouter = Router();

// =====================================================
// PUBLIC ROUTES (Doctors, Chemists, B2B Stockists / Distribution Partners)
// Protected with enquiryRateLimiter to prevent bot spam while allowing 25 requests/15m
// =====================================================
enquiryRouter.post("/", enquiryRateLimiter, validate(createEnquirySchema), asyncHandler(createEnquiry));
enquiryRouter.post("/product", enquiryRateLimiter, validate(createProductEnquirySchema), asyncHandler(createProductEnquiry));
enquiryRouter.post("/franchise", enquiryRateLimiter, validate(createFranchiseEnquirySchema), asyncHandler(createFranchiseEnquiry));
enquiryRouter.post("/:id/confirm", enquiryRateLimiter, asyncHandler(confirmEnquiry));
enquiryRouter.post("/validate-dl", validate(validateDlSchema), asyncHandler(validateDrugLicense));
enquiryRouter.get("/validate-dl", asyncHandler(validateDrugLicense));

// =====================================================
// PROTECTED ROUTES (Sales Managers, Admins, Staff)
// =====================================================
enquiryRouter.get(
  "/products",
  authMiddleware,
  requireAnyPermission(PERMISSIONS.PRODUCT_ENQUIRY_VIEW, PERMISSIONS.SALES_ENQUIRY_VIEW),
  validateQuery(enquiryQuerySchema),
  asyncHandler(getAllProductEnquiries)
);

enquiryRouter.get(
  "/franchises",
  authMiddleware,
  requireAnyPermission(
    PERMISSIONS.STOCKIST_ENQUIRY_VIEW,
    PERMISSIONS.SALES_ENQUIRY_VIEW,
    PERMISSIONS.FRANCHISE_ENQUIRY_VIEW,
    PERMISSIONS.PRODUCT_ENQUIRY_VIEW
  ),
  validateQuery(enquiryQuerySchema),
  asyncHandler(getAllFranchiseEnquiries)
);

enquiryRouter.get(
  "/",
  authMiddleware,
  requireAnyPermission(
    PERMISSIONS.PRODUCT_ENQUIRY_VIEW,
    PERMISSIONS.STOCKIST_ENQUIRY_VIEW,
    PERMISSIONS.SALES_ENQUIRY_VIEW,
    PERMISSIONS.FRANCHISE_ENQUIRY_VIEW
  ),
  validateQuery(enquiryQuerySchema),
  asyncHandler(getAllEnquiries)
);

enquiryRouter.get(
  "/notifications/recent",
  authMiddleware,
  requireAnyPermission(
    PERMISSIONS.PRODUCT_ENQUIRY_VIEW,
    PERMISSIONS.STOCKIST_ENQUIRY_VIEW,
    PERMISSIONS.SALES_ENQUIRY_VIEW,
    PERMISSIONS.FRANCHISE_ENQUIRY_VIEW,
    PERMISSIONS.APPLICATION_VIEW,
    PERMISSIONS.JOB_VIEW
  ),
  asyncHandler(getRecentNotifications)
);

enquiryRouter.post(
  "/realtime/auth",
  authMiddleware,
  requireAnyPermission(
    PERMISSIONS.PRODUCT_ENQUIRY_VIEW,
    PERMISSIONS.STOCKIST_ENQUIRY_VIEW,
    PERMISSIONS.SALES_ENQUIRY_VIEW,
    PERMISSIONS.FRANCHISE_ENQUIRY_VIEW,
    PERMISSIONS.APPLICATION_VIEW,
    PERMISSIONS.JOB_VIEW
  ),
  asyncHandler(authorizeRealtime)
);

enquiryRouter.get(
  "/:id",
  authMiddleware,
  requireAnyPermission(
    PERMISSIONS.PRODUCT_ENQUIRY_VIEW,
    PERMISSIONS.STOCKIST_ENQUIRY_VIEW,
    PERMISSIONS.SALES_ENQUIRY_VIEW,
    PERMISSIONS.FRANCHISE_ENQUIRY_VIEW
  ),
  asyncHandler(getEnquiry)
);

enquiryRouter.patch(
  "/:id/status",
  authMiddleware,
  requireAnyPermission(
    PERMISSIONS.PRODUCT_ENQUIRY_UPDATE,
    PERMISSIONS.STOCKIST_ENQUIRY_UPDATE,
    PERMISSIONS.SALES_ENQUIRY_UPDATE
  ),
  validate(updateEnquiryStatusSchema),
  asyncHandler(updateEnquiryStatus)
);

enquiryRouter.patch(
  "/:id/assign",
  authMiddleware,
  requireAnyPermission(
    PERMISSIONS.PRODUCT_ENQUIRY_ASSIGN,
    PERMISSIONS.STOCKIST_ENQUIRY_ASSIGN,
    PERMISSIONS.SALES_ENQUIRY_ASSIGN
  ),
  validate(assignEnquirySchema),
  asyncHandler(assignEnquiry)
);

enquiryRouter.post(
  "/:id/notes",
  authMiddleware,
  requireAnyPermission(
    PERMISSIONS.PRODUCT_ENQUIRY_UPDATE,
    PERMISSIONS.STOCKIST_ENQUIRY_UPDATE,
    PERMISSIONS.SALES_ENQUIRY_UPDATE
  ),
  validate(addEnquiryNoteSchema),
  asyncHandler(addEnquiryNote)
);

enquiryRouter.post(
  "/:id/reply-email",
  authMiddleware,
  requireAnyPermission(
    PERMISSIONS.PRODUCT_ENQUIRY_UPDATE,
    PERMISSIONS.STOCKIST_ENQUIRY_UPDATE,
    PERMISSIONS.SALES_ENQUIRY_UPDATE
  ),
  asyncHandler(replyEnquiryEmail)
);

enquiryRouter.delete(
  "/:id",
  authMiddleware,
  requireAnyPermission(
    PERMISSIONS.PRODUCT_ENQUIRY_DELETE,
    PERMISSIONS.STOCKIST_ENQUIRY_DELETE,
    PERMISSIONS.SALES_ENQUIRY_DELETE
  ),
  asyncHandler(deleteEnquiry)
);

export { enquiryRouter };
