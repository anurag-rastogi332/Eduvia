import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cloudinary, configured } from "../config/cloudinary.js";

const uploadDirectory = fileURLToPath(new URL("../uploads/", import.meta.url));
const fileExtensions = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};

export async function uploadFile(file, folder) {
  if (!file) throw new Error("Please select a file.");
  if (!configured) {
    if (process.env.NODE_ENV === "production") throw new Error("Cloudinary is not configured.");
    const fileName = `${randomUUID()}${fileExtensions[file.mimetype] || ""}`;
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, fileName), file.buffer);
    return {
      url: `/uploads/${fileName}`,
      name: file.originalname
    };
  }
  const dataUri = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder: `eduvia/${folder}`,
    resource_type: "auto"
  });
  return { url: result.secure_url, name: file.originalname };
}
