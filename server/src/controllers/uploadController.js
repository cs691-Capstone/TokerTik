import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import multer from "multer";

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "uploads");
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const parse = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
}).single("image");

function detectExtension(buffer) {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpg";
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  const head = buffer.subarray(0, 6).toString("latin1");
  if (head === "GIF87a" || head === "GIF89a") return "gif";
  if (buffer.subarray(0, 4).toString("latin1") === "RIFF" && buffer.subarray(8, 12).toString("latin1") === "WEBP") {
    return "webp";
  }
  return null;
}

export function uploadImage(req, res) {
  parse(req, res, async (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? `Image must be ${MAX_UPLOAD_BYTES / 1024 / 1024} MB or smaller`
          : 'Upload one image in the "image" field';
      return res.status(400).json({ message });
    }
    if (!req.file) return res.status(400).json({ message: "No image uploaded" });

    const extension = detectExtension(req.file.buffer);
    if (!extension) {
      return res.status(400).json({ message: "Only JPEG, PNG, WebP, or GIF images are allowed" });
    }

    try {
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      const filename = `${randomUUID()}.${extension}`;
      await fs.writeFile(path.join(UPLOAD_DIR, filename), req.file.buffer);
      res.status(201).json({ url: `/uploads/${filename}` });
    } catch (writeError) {
      console.error(writeError);
      res.status(500).json({ message: "Could not save the image" });
    }
  });
}
