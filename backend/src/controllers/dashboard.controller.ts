import type { Request, Response } from "express";
import * as dashboardService from "../services/dashboard.service";
import HTTP_STATUS from "../constants/httpStatus";
import MESSAGES from "../constants/messages";
import { sendSuccess } from "../utils/apiResponse";

const getDashboardStats = async (_req: Request, res: Response): Promise<void> => {
  const result = await dashboardService.getDashboardOverview();
  sendSuccess(res, HTTP_STATUS.OK, MESSAGES.DASHBOARD_STATS_FETCHED, result);
};

const trackWebsiteVisit = async (req: Request, res: Response): Promise<void> => {
  try {
    const visitorId = typeof req.body?.visitorId === "string" ? req.body.visitorId : "";
    const userAgent = String(req.headers["user-agent"] || "");
    const ip = String(req.ip || req.socket?.remoteAddress || "");
    const result = await dashboardService.recordWebsiteVisit({ visitorId, userAgent, ip });
    sendSuccess(res, HTTP_STATUS.OK, "Visit recorded", result);
  } catch {
    sendSuccess(res, HTTP_STATUS.OK, "Visit acknowledged", { tracked: false });
  }
};

export { getDashboardStats, trackWebsiteVisit };
export default { getDashboardStats, trackWebsiteVisit };
