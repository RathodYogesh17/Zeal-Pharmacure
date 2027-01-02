import type { Request, Response } from "express";

const envAllowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || "")
  .split(",")
  .map((value) => value.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const staticAllowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "https://admin.zealpharmacure.com",
  "https://zealpharmacure.com",
  "https://www.zealpharmacure.com",
  process.env.CLIENT_URL,
  process.env.ADMIN_URL,
  ...envAllowedOrigins,
]
  .filter((value): value is string => Boolean(value && value.trim()))
  .map((value) => value.trim().replace(/\/+$/, ""));

const ALLOWED_ORIGIN_PATTERNS = [
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
  /^https:\/\/([a-z0-9-]+\.)*zealpharmacure\.com$/i,
  /^https:\/\/zeal-[a-z0-9-]+\.vercel\.app$/i,
];

export const isOriginAllowed = (origin?: string): boolean => {
  if (!origin) return false;
  const normalized = origin.trim().replace(/\/+$/, "");
  if (staticAllowedOrigins.includes(normalized)) return true;
  return ALLOWED_ORIGIN_PATTERNS.some((pattern) => pattern.test(normalized));
};

export const applyCorsHeaders = (req: Request, res: Response): void => {
  const origin = req.headers?.origin;
  if (origin && isOriginAllowed(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
  }
};

export const getJwtSecret = (secretName: "JWT_ACCESS_SECRET" | "JWT_REFRESH_SECRET"): string => {
  const secret = process.env[secretName]?.trim();
  if (!secret) {
    throw new Error(`[SECURITY CONFIG ERROR] ${secretName} environment variable is required.`);
  }
  return secret;
};

export const escapeRegex = (raw: string): string =>
  String(raw).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const escapeHtml = (raw: unknown): string =>
  String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
