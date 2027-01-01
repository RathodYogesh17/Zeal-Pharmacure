import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import HTTP_STATUS from "./constants/httpStatus";
import errorMiddleware from "./middleware/error.middleware";
import connectDatabase from "./config/database/database";
import { isOriginAllowed } from "./config/security";
import { generalApiLimiter } from "./middleware/rateLimit.middleware";

import "./models/user.model";
import "./models/role.model";
import "./models/media.model";
import "./models/category.model";
import "./models/subCategory.model";

import router from "./routes";

const app = express();
app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (curl, server-to-server) or explicitly allowlisted origins only
      if (!origin || isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// Never expose candidate resume uploads publicly through static middleware
app.use("/uploads/resumes", (_req, res) => {
  res.status(HTTP_STATUS.FORBIDDEN).json({ success: false, message: "Direct resume access is forbidden." });
});

app.use(
  "/uploads",
  (_req, res, next) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
  },
  express.static(path.resolve(process.cwd(), "uploads"))
);

// Root & Health Check
app.get("/", (_req, res) => {
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: "Zeal Pharmaceuticals API Server is Live & Running",
    status: "healthy",
  });
});

app.get("/health", (_req, res) => {
  res.status(HTTP_STATUS.OK).json({ success: true, message: "Zeal Pharma API is running" });
});

// Ensure DB connected (essential for Vercel serverless functions)
app.use(async (_req, _res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    next(err);
  }
});

// Main API Routes
app.use("/api", generalApiLimiter, router);
app.use(errorMiddleware);

export default app;
