import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Uploaded images are saved here (backend/uploads). The folder is not uploaded to GitHub.
export const UPLOAD_DIR = fileURLToPath(new URL("../../uploads", import.meta.url));
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Deletes an old upload. Only files inside the uploads folder can be removed.
export function deleteUpload(urlPath) {
  if (typeof urlPath !== "string" || !urlPath.startsWith("/uploads/")) return;
  fs.unlink(path.join(UPLOAD_DIR, path.basename(urlPath)), () => {});
}
