import { v2 as cloudinary } from "cloudinary";
import path from "node:path";

export const uploadToCloudinary = (buffer, fileName, contentType) => {
  const config = cloudinary.config();

  if (!config.cloud_name || !config.api_key || !config.api_secret) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  const isImage = contentType.startsWith("image/");

  return new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      {
        folder: "cortex-ai",
        public_id: isImage ? path.parse(fileName).name : fileName,
        resource_type: isImage ? "image" : "raw",
        overwrite: false
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result?.secure_url) {
          reject(new Error("Cloudinary upload completed without a secure URL."));
          return;
        }

        resolve(result.secure_url);
      }
    );

    upload.end(buffer);
  });
};
