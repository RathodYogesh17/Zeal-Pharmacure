import QRCode from "qrcode";

/**
 * Generates a compact crisp PNG QR code buffer for PDF embedding.
 * Returns null if QR generation fails so PDF generation never blocks.
 */
export const generateQrCodeBuffer = async (targetUrl: string): Promise<Buffer | null> => {
  const cleanUrl = String(targetUrl || "").trim();
  if (!cleanUrl) return null;

  try {
    return await QRCode.toBuffer(cleanUrl, {
      type: "png",
      width: 160,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: "#1E1B4B",
        light: "#FFFFFF",
      },
    });
  } catch {
    return null;
  }
};
