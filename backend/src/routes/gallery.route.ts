import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import { requireAnyPermission } from "../middleware/role.middleware";
import { uploadGalleryImages } from "../middleware/galleryUpload.middleware";
import PERMISSIONS from "../constants/permissions";
import {
  uploadGalleryImages as uploadImages,
  getGalleryImages,
  updateGalleryImage,
  deleteGalleryImage,
  autoOrganizeGallery,
  batchMoveGalleryImages,
  batchDeleteGalleryImages,
} from "../controllers/gallery.controller";
import asyncHandler from "../utils/asyncHandler";

const galleryRouter = Router();

// Gallery management requires authenticated staff permissions
galleryRouter.use(authMiddleware);

galleryRouter.get(
  "/",
  requireAnyPermission(PERMISSIONS.GALLERY_VIEW, PERMISSIONS.MEDIA_VIEW),
  asyncHandler(getGalleryImages)
);

galleryRouter.post(
  "/auto-organize",
  requireAnyPermission(PERMISSIONS.GALLERY_UPDATE, PERMISSIONS.MEDIA_UPLOAD),
  asyncHandler(autoOrganizeGallery)
);

galleryRouter.post(
  "/batch-move",
  requireAnyPermission(PERMISSIONS.GALLERY_UPDATE, PERMISSIONS.MEDIA_UPLOAD),
  asyncHandler(batchMoveGalleryImages)
);

galleryRouter.post(
  "/batch-delete",
  requireAnyPermission(PERMISSIONS.GALLERY_DELETE, PERMISSIONS.MEDIA_DELETE),
  asyncHandler(batchDeleteGalleryImages)
);

galleryRouter.post(
  "/upload",
  requireAnyPermission(PERMISSIONS.GALLERY_CREATE, PERMISSIONS.MEDIA_UPLOAD),
  uploadGalleryImages,
  asyncHandler(uploadImages)
);

galleryRouter.patch(
  "/:id",
  requireAnyPermission(PERMISSIONS.GALLERY_UPDATE, PERMISSIONS.MEDIA_UPLOAD),
  asyncHandler(updateGalleryImage)
);
galleryRouter.put(
  "/:id",
  requireAnyPermission(PERMISSIONS.GALLERY_UPDATE, PERMISSIONS.MEDIA_UPLOAD),
  asyncHandler(updateGalleryImage)
);

galleryRouter.delete(
  "/:id",
  requireAnyPermission(PERMISSIONS.GALLERY_DELETE, PERMISSIONS.MEDIA_DELETE),
  asyncHandler(deleteGalleryImage)
);

export { galleryRouter };