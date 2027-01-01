import type { Request, Response } from "express";
import * as enquiryService from "../services/enquiry.service";
import { authorizeAdminEnquiryChannel, isRealtimeConfigured } from "../services/realtime.service";
import { validateDrugLicenseNumber } from "../utils/dlValidator";
import HTTP_STATUS from "../constants/httpStatus";
import MESSAGES from "../constants/messages";
import { sendSuccess } from "../utils/apiResponse";
import { recordAuditLog } from "../utils/auditLogger";
import type {
  IEnquiryRequest,
  ICreateEnquiryRequest,
  ICreateProductEnquiryRequest,
  ICreateFranchiseEnquiryRequest,
  IUpdateEnquiryStatusRequest,
  IAssignEnquiryRequest,
  IAddEnquiryNoteRequest,
  IEnquiryQuery,
} from "../types/enquiry.types";
import type { IAuthenticatedUser } from "../types/user.types";

const createProductEnquiry = async (req: Request, res: Response): Promise<void> => {
  const body: ICreateProductEnquiryRequest = req.body;
  if (!body.name && (body as any).fullName) {
    body.name = (body as any).fullName;
  }
  if (!body.city || !body.city.trim()) {
    body.city = "General";
  }
  if (!body.state || !body.state.trim()) {
    body.state = "Gujarat";
  }
  const result = await enquiryService.createProductEnquiry(body);
  sendSuccess(res, HTTP_STATUS.CREATED, "Product enquiry submitted successfully", result);
};

const createFranchiseEnquiry = async (req: Request, res: Response): Promise<void> => {
  const body: ICreateFranchiseEnquiryRequest = req.body;
  if (!body.name && (body as any).fullName) {
    body.name = (body as any).fullName;
  }
  if (!body.city || !body.city.trim()) {
    body.city = "General";
  }
  if (!body.state || !body.state.trim()) {
    body.state = "Gujarat";
  }
  const result = await enquiryService.createFranchiseEnquiry(body);
  sendSuccess(
    res,
    HTTP_STATUS.CREATED,
    "Stockists / Distribution enquiry submitted successfully.",
    result
  );
};

const createEnquiry = async (req: Request, res: Response): Promise<void> => {
  const body: ICreateEnquiryRequest = req.body;
  if (!body.name && (body as any).fullName) {
    body.name = (body as any).fullName;
  }
  if (!body.city || !body.city.trim()) {
    body.city = "General";
  }
  if (!body.state || !body.state.trim()) {
    body.state = "Gujarat";
  }
  const result = await enquiryService.createEnquiry(body);
  sendSuccess(res, HTTP_STATUS.CREATED, MESSAGES.ENQUIRY_CREATED, result);
};

const validateDrugLicense = async (req: Request, res: Response): Promise<void> => {
  const rawDl = String(
    req.body?.drugLicenseNumber ||
      req.query?.drugLicenseNumber ||
      req.query?.dl ||
      ""
  );
  const state = (req.body?.state || req.query?.state)
    ? String(req.body?.state || req.query?.state)
    : undefined;

  const result = validateDrugLicenseNumber(rawDl, state);
  sendSuccess(
    res,
    HTTP_STATUS.OK,
    result.isValid
      ? "Drug License format is valid"
      : (result.error || "Invalid Drug License format"),
    result
  );
};

const getAllProductEnquiries = async (req: IEnquiryRequest, res: Response): Promise<void> => {
  const query: IEnquiryQuery = req.validatedQuery ?? (req.query as IEnquiryQuery);
  const result = await enquiryService.getAllProductEnquiries(query);
  sendSuccess(res, HTTP_STATUS.OK, "Product enquiries fetched successfully", result);
};

const getAllFranchiseEnquiries = async (req: IEnquiryRequest, res: Response): Promise<void> => {
  const query: IEnquiryQuery = req.validatedQuery ?? (req.query as IEnquiryQuery);
  const result = await enquiryService.getAllFranchiseEnquiries(query);
  sendSuccess(res, HTTP_STATUS.OK, "Franchise enquiries fetched successfully", result);
};

const getAllEnquiries = async (req: IEnquiryRequest, res: Response): Promise<void> => {
  const query: IEnquiryQuery = req.validatedQuery ?? (req.query as IEnquiryQuery);
  const user = req.user ? (req.user as unknown as IAuthenticatedUser) : undefined;
  const result = await enquiryService.getAllEnquiries(query, user);
  sendSuccess(res, HTTP_STATUS.OK, MESSAGES.ENQUIRIES_FETCHED, result);
};

const getEnquiry = async (req: Request, res: Response): Promise<void> => {
  const result = await enquiryService.getEnquiryById(String(req.params.id));
  sendSuccess(res, HTTP_STATUS.OK, MESSAGES.ENQUIRY_FETCHED, result);
};

const updateEnquiryStatus = async (req: IEnquiryRequest, res: Response): Promise<void> => {
  const body: IUpdateEnquiryStatusRequest = req.body;
  const user = req.user ? (req.user as unknown as IAuthenticatedUser) : undefined;
  const result = await enquiryService.updateEnquiryStatus(String(req.params.id), body, user);
  void recordAuditLog({
    userId: req.user?._id,
    action: "ENQUIRY_STATUS_CHANGE",
    module: "ENQUIRY",
    targetType: "Enquiry",
    targetId: String(req.params.id),
    req,
    metadata: { newStatus: body.status, notes: body.note },
  });
  sendSuccess(res, HTTP_STATUS.OK, MESSAGES.ENQUIRY_STATUS_UPDATED, result);
};

const assignEnquiry = async (req: IEnquiryRequest, res: Response): Promise<void> => {
  const body: IAssignEnquiryRequest = req.body;
  const user = req.user ? (req.user as unknown as IAuthenticatedUser) : undefined;
  const result = await enquiryService.assignEnquiry(String(req.params.id), body, user);
  void recordAuditLog({
    userId: req.user?._id,
    action: "ENQUIRY_ASSIGN",
    module: "ENQUIRY",
    targetType: "Enquiry",
    targetId: String(req.params.id),
    req,
    metadata: { assignedTo: body.assignedTo },
  });
  sendSuccess(res, HTTP_STATUS.OK, MESSAGES.ENQUIRY_ASSIGNED, result);
};

const addEnquiryNote = async (req: IEnquiryRequest, res: Response): Promise<void> => {
  const body: IAddEnquiryNoteRequest = req.body;
  const user = req.user ? (req.user as unknown as IAuthenticatedUser) : undefined;
  const result = await enquiryService.addEnquiryNote(String(req.params.id), body, user);
  void recordAuditLog({
    userId: req.user?._id,
    action: "ENQUIRY_NOTE_ADD",
    module: "ENQUIRY",
    targetType: "Enquiry",
    targetId: String(req.params.id),
    req,
    metadata: { noteLength: body.note?.length || 0 },
  });
  sendSuccess(res, HTTP_STATUS.OK, MESSAGES.ENQUIRY_NOTE_ADDED, result);
};

const deleteEnquiry = async (req: IEnquiryRequest, res: Response): Promise<void> => {
  const user = req.user ? (req.user as unknown as IAuthenticatedUser) : undefined;
  const result = await enquiryService.deleteEnquiry(String(req.params.id), user);
  void recordAuditLog({
    userId: req.user?._id,
    action: "ENQUIRY_DELETE",
    module: "ENQUIRY",
    targetType: "Enquiry",
    targetId: String(req.params.id),
    req,
  });
  sendSuccess(res, HTTP_STATUS.OK, MESSAGES.ENQUIRY_DELETED, result);
};

const confirmEnquiry = async (req: Request, res: Response): Promise<void> => {
  const result = await enquiryService.confirmEnquiry(String(req.params.id));
  sendSuccess(res, HTTP_STATUS.OK, "Enquiry confirmed and sales management notified successfully.", result);
};

const replyEnquiryEmail = async (req: IEnquiryRequest, res: Response): Promise<void> => {
  const user = req.user ? (req.user as unknown as IAuthenticatedUser) : undefined;
  const { message, subject } = req.body;
  const result = await enquiryService.replyEnquiryEmail(String(req.params.id), message, user, subject);
  void recordAuditLog({
    userId: req.user?._id,
    action: "ENQUIRY_EMAIL_REPLY",
    module: "ENQUIRY",
    targetType: "Enquiry",
    targetId: String(req.params.id),
    req,
    metadata: { subject: subject || "Enquiry Response" },
  });
  sendSuccess(res, HTTP_STATUS.OK, result.message, result);
};

const getRecentNotifications = async (req: IEnquiryRequest, res: Response): Promise<void> => {
  const user = req.user ? (req.user as unknown as IAuthenticatedUser) : undefined;
  const limit = Number(req.query?.limit) || 15;
  const result = await enquiryService.getRecentEnquiryNotifications(user, limit);
  sendSuccess(res, HTTP_STATUS.OK, "Recent notifications fetched successfully", {
    ...result,
    realtimeEnabled: isRealtimeConfigured(),
  });
};

const authorizeRealtime = async (req: IEnquiryRequest, res: Response): Promise<void> => {
  const socketId = String(req.body?.socket_id || "");
  const channelName = String(req.body?.channel_name || "");
  const authResponse = authorizeAdminEnquiryChannel(socketId, channelName);
  res.status(HTTP_STATUS.OK).json(authResponse);
};

export {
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
};
