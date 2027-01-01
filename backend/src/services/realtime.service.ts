import Pusher from "pusher";
import AppError from "../utils/appError";
import HTTP_STATUS from "../constants/httpStatus";

export const REALTIME_CHANNELS = {
  ADMIN_ENQUIRIES: "private-admin-enquiries",
} as const;

export const REALTIME_EVENTS = {
  NEW_ENQUIRY: "enquiry:new",
  ENQUIRY_CONFIRMED: "enquiry:confirmed",
} as const;

export interface IRealtimeEnquiryPreview {
  enquiryId: string;
  enquiryCategory: "PRODUCT" | "FRANCHISE" | "CAREER";
  enquiryType: string;
  senderName: string;
  city: string;
  state: string;
  productName?: string | undefined;
  source?: string | undefined;
  createdAt: string;
}

let cachedClient: Pusher | null = null;
let cachedConfigKey = "";

const getPusherConfig = () => ({
  appId: (process.env.PUSHER_APP_ID || "").trim(),
  key: (process.env.PUSHER_KEY || "").trim(),
  secret: (process.env.PUSHER_SECRET || "").trim(),
  cluster: (process.env.PUSHER_CLUSTER || "").trim(),
});

export const isRealtimeConfigured = (): boolean => {
  const { appId, key, secret, cluster } = getPusherConfig();
  return Boolean(appId && key && secret && cluster);
};

const getPusherClient = (): Pusher | null => {
  const cfg = getPusherConfig();
  if (!cfg.appId || !cfg.key || !cfg.secret || !cfg.cluster) {
    return null;
  }

  const nextKey = `${cfg.appId}:${cfg.key}:${cfg.cluster}`;
  if (cachedClient && cachedConfigKey === nextKey) {
    return cachedClient;
  }

  cachedClient = new Pusher({
    appId: cfg.appId,
    key: cfg.key,
    secret: cfg.secret,
    cluster: cfg.cluster,
    useTLS: true,
  });
  cachedConfigKey = nextKey;
  return cachedClient;
};

/**
 * Authorize a private Pusher channel strictly for the admin enquiries stream.
 * Rejects arbitrary channel names and malformed socket IDs.
 */
export const authorizeAdminEnquiryChannel = (socketId: string, channelName: string) => {
  const cleanSocketId = String(socketId || "").trim();
  const cleanChannel = String(channelName || "").trim();

  if (!/^\d+\.\d+$/.test(cleanSocketId)) {
    throw new AppError("Invalid realtime socket identifier.", HTTP_STATUS.BAD_REQUEST);
  }

  if (cleanChannel !== REALTIME_CHANNELS.ADMIN_ENQUIRIES) {
    throw new AppError("Forbidden realtime channel requested.", HTTP_STATUS.FORBIDDEN);
  }

  const client = getPusherClient();
  if (!client) {
    throw new AppError("Realtime push broker is not configured on this server.", HTTP_STATUS.BAD_REQUEST);
  }

  return client.authorizeChannel(cleanSocketId, cleanChannel);
};

/**
 * Publish minimal non-PII notification preview to authenticated admin listeners.
 * Never transmits phone numbers, emails, drug licenses, or full message text over Pusher.
 * Failures are swallowed gracefully so customer lead submissions are never blocked.
 */
export const publishEnquiryRealtimeEvent = async (
  eventName: typeof REALTIME_EVENTS.NEW_ENQUIRY | typeof REALTIME_EVENTS.ENQUIRY_CONFIRMED,
  preview: IRealtimeEnquiryPreview
): Promise<boolean> => {
  const client = getPusherClient();
  if (!client) {
    return false;
  }

  try {
    const safePayload: IRealtimeEnquiryPreview = {
      enquiryId: String(preview.enquiryId || ""),
      enquiryCategory:
        preview.enquiryCategory === "FRANCHISE"
          ? "FRANCHISE"
          : preview.enquiryCategory === "CAREER"
            ? "CAREER"
            : "PRODUCT",
      enquiryType: String(preview.enquiryType || "GENERAL").slice(0, 32),
      senderName: String(preview.senderName || "Website Visitor").trim().slice(0, 40),
      city: String(preview.city || "India").trim().slice(0, 40),
      state: String(preview.state || "").trim().slice(0, 40),
      productName: preview.productName ? String(preview.productName).trim().slice(0, 60) : undefined,
      source: preview.source ? String(preview.source).trim().slice(0, 40) : undefined,
      createdAt: preview.createdAt || new Date().toISOString(),
    };

    await client.trigger(REALTIME_CHANNELS.ADMIN_ENQUIRIES, eventName, safePayload);
    return true;
  } catch (err) {
    console.warn("Realtime Pusher trigger warning (non-fatal):", (err as Error)?.message || err);
    return false;
  }
};
