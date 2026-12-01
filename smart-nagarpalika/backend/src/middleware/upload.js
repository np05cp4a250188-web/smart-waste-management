import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import HttpError from '../utils/httpError.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const FOLDER = process.env.CLOUDINARY_FOLDER || 'smart-nagarpalika/complaints';

// Either CLOUDINARY_URL or the three separate variables can be used.
export const storageConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_URL ||
      (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)
  );

if (!process.env.CLOUDINARY_URL && storageConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

// Files are kept in memory (max 3 MB) and streamed to Cloudinary, so nothing is written to the server's disk.
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    ALLOWED.includes(file.mimetype) ? cb(null, true) : cb(new HttpError(400, 'Only JPG, PNG or WEBP images are allowed')),
}).single('image');

// Uploads a multer file and returns { url, publicId }.
export const saveImage = (file) => {
  if (!storageConfigured()) {
    throw new HttpError(503, 'Photo uploads are not available: image storage is not configured on the server');
  }
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: FOLDER, resource_type: 'image', allowed_formats: ['jpg', 'jpeg', 'png', 'webp'] },
        (err, result) => {
          if (err) {
            const badFile = err.http_code === 400;
            if (!badFile) console.error(`[upload] Cloudinary upload failed: ${err.message}`);
            return reject(new HttpError(badFile ? 400 : 502, badFile ? 'The file is not a valid JPG, PNG or WEBP image' : 'Could not store the photo. Please try again.'));
          }
          resolve({ url: result.secure_url, publicId: result.public_id });
        }
      )
      .end(file.buffer);
  });
};

// Best effort: a failed cleanup is logged but never fails the request.
export const removeImage = async (publicId) => {
  if (!publicId || !storageConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.error(`[upload] Could not delete image ${publicId}: ${err.message}`);
  }
};
