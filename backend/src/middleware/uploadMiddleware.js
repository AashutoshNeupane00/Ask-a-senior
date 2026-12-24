import crypto from "node:crypto";
import fs from "node:fs";
import multer from "multer";
import { UPLOAD_DIR } from "../utils/files.js";

const extensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

const upload = multer({
  // The file gets a random name, so the name the user sent is never used.
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + extensions[file.mimetype]),
  }),
  limits: { fileSize: MAX_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (extensions[file.mimetype]) return cb(null, true);
    cb(Object.assign(new Error("Only JPG, PNG or WebP images are allowed"), { status: 400 }));
  },
});

// The type sent by the browser can be faked, so also check the first bytes of the file.
function looksLikeImage(filePath) {
  const bytes = Buffer.alloc(12);
  const fd = fs.openSync(filePath, "r");
  fs.readSync(fd, bytes, 0, 12, 0);
  fs.closeSync(fd);

  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const isWebp = bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP";
  return isJpeg || isPng || isWebp;
}

// Use on a route to accept one optional image in the given form field, e.g. uploadImage("profilePicture").
export function uploadImage(field) {
  const single = upload.single(field);

  return (req, res, next) => {
    single(req, res, (error) => {
      if (error instanceof multer.MulterError) {
        const message = error.code === "LIMIT_FILE_SIZE" ? "Image must be 2 MB or smaller" : "Invalid file upload";
        return res.status(400).json({ message });
      }
      if (error) return next(error);

      if (req.file) {
        // If the request fails later (for example bad input), do not keep the saved file.
        res.on("finish", () => {
          if (res.statusCode >= 400) fs.unlink(req.file.path, () => {});
        });
        if (!looksLikeImage(req.file.path)) {
          return res.status(400).json({ message: "The file is not a valid image" });
        }
      }
      next();
    });
  };
}
