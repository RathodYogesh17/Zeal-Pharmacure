import multer, { type FileFilterCallback } from "multer";
import path from "path";
import fs from "fs";
import os from "os";
import type { Request, Response, NextFunction } from "express";
import { isCloudinaryConfigured, uploadRawToCloudinary } from "../services/cloudinary.service";

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const resumeDir = isServerless
  ? path.join(os.tmpdir(), "uploads", "resumes")
  : path.resolve(process.cwd(), "uploads", "resumes");

// Ensure uploads/resumes directory exists safely
try {
  if (!fs.existsSync(resumeDir)) {
    fs.mkdirSync(resumeDir, { recursive: true });
  }
} catch {
  // Silently ignore in read-only environments
}

type UploadedFile = Express.Multer.File;

const storage = multer.diskStorage({
  destination: (
    _req: Request,
    _file: UploadedFile,
    cb: (error: Error | null, destination: string) => void
  ) => {
    cb(null, resumeDir);
  },
  filename: (
    _req: Request,
    file: UploadedFile,
    cb: (error: Error | null, filename: string) => void
  ) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = file.originalname
      ? path.extname(file.originalname).toLowerCase()
      : ".pdf";
    cb(null, `resume-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (
  _req: Request,
  file: UploadedFile,
  cb: FileFilterCallback
) => {
  const allowedExtensions = [".pdf", ".doc", ".docx"];
  const ext = path.extname(file.originalname).toLowerCase();

  const allowedMimeTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  if (allowedExtensions.includes(ext) && allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
    return;
  }

  cb(new Error("Only valid PDF, DOC, and DOCX files are allowed for resumes."));
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB maximum
  },
});

const multerSingleResume = upload.single("resume");

const uploadResume = (req: Request, res: Response, next: NextFunction): void => {
  multerSingleResume(req, res, (err: any) => {
    if (err) {
      res.status(400).json({
        success: false,
        message: err.message || "Invalid resume upload.",
      });
      return;
    }
    next();
  });
};

/**
 * Helper middleware that formats uploaded resume metadata into req.body
 * Automatically uploads to Cloudinary if configured.
 */
const attachResumeMetadata = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  if (req.file) {
    let finalUrl = `/uploads/resumes/${req.file.filename}`;

    if (isCloudinaryConfigured()) {
      try {
        const cld = await uploadRawToCloudinary(req.file.path, {
          folder: "resumes",
          originalName: req.file.originalname,
        });
        finalUrl = cld.url;
        if (process.env.NODE_ENV !== "production") {
          console.log(`[CLOUDINARY] Resume uploaded to cloud: ${finalUrl}`);
        }
        // Remove local temp file after successful cloud upload
        try {
          if (req.file.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
          }
        } catch {
          // ignore cleanup failures
        }
      } catch (err) {
        console.warn("[CLOUDINARY] Resume upload to cloud failed, using local fallback:", err);
      }
    }

    req.body.resumeUrl = finalUrl;
    req.body.resumeOriginalName = req.file.originalname;
    req.body.resumeMimeType = req.file.mimetype;
    req.body.resumeSize = req.file.size;
  }
  next();
};

export { resumeDir, uploadResume, attachResumeMetadata };
