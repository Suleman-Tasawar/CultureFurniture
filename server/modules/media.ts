import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import multer from "multer";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const EXT_MAP: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export function createMediaModule(uploadDir: string, publicAssetsDir: string) {
  fs.mkdirSync(uploadDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      const ext = EXT_MAP[file.mimetype] || path.extname(file.originalname) || ".jpg";
      const token = crypto.randomBytes(8).toString("hex");
      cb(null, `product-${Date.now()}-${token}${ext}`);
    },
  });

  const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        cb(new Error("Only JPEG, PNG, WebP, and AVIF images are allowed"));
        return;
      }
      cb(null, true);
    },
  });

  function listCatalogAssets(): string[] {
    const assets: string[] = [];
    if (fs.existsSync(publicAssetsDir)) {
      const files = fs.readdirSync(publicAssetsDir);
      for (const file of files) {
        if (/^prod--.*\.(png|jpg|jpeg|webp)$/i.test(file)) {
          assets.push(`/assets/${file}`);
        }
      }
    }
    if (fs.existsSync(uploadDir)) {
      const files = fs.readdirSync(uploadDir);
      for (const file of files) {
        if (/\.(png|jpg|jpeg|webp|avif)$/i.test(file)) {
          assets.push(`/uploads/${file}`);
        }
      }
    }
    return assets;
  }

  return { upload, listCatalogAssets };
}

export type MediaModule = ReturnType<typeof createMediaModule>;
