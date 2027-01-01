import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { getJwtSecret } from "../config/security";

const generateAccessToken = (payload: Record<string, unknown>): string => {
  const expiresIn = (process.env.JWT_ACCESS_EXPIRES as SignOptions["expiresIn"]) || "15d";
  return jwt.sign(payload, getJwtSecret("JWT_ACCESS_SECRET"), { expiresIn });
};

const generateRefreshToken = (payload: Record<string, unknown>): string => {
  const expiresIn = (process.env.JWT_REFRESH_EXPIRES as SignOptions["expiresIn"]) || "30d";
  return jwt.sign(payload, getJwtSecret("JWT_REFRESH_SECRET"), { expiresIn });
};

export { generateAccessToken, generateRefreshToken };
