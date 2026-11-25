import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export function requireCloudinaryConfig(_req, res, next) {
  const required = [
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  ];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    return res.status(503).json({
      message: `Stockage d’images non configuré. Variables manquantes : ${missing.join(", ")}.`,
    });
  }
  return next();
}

function getPublicIdFromUrl(url) {
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.hostname !== "res.cloudinary.com") return null;

    const segments = parsedUrl.pathname.split("/").filter(Boolean);
    const uploadIndex = segments.indexOf("upload");
    const versionIndex = segments.findIndex(
      (segment, index) => index > uploadIndex && /^v\d+$/.test(segment),
    );
    if (uploadIndex === -1 || versionIndex === -1) return null;

    const publicIdSegments = segments.slice(versionIndex + 1);
    const lastSegment = publicIdSegments.pop();
    if (!lastSegment) return null;
    publicIdSegments.push(lastSegment.replace(/\.[^.]+$/, ""));
    return decodeURIComponent(publicIdSegments.join("/"));
  } catch {
    return null;
  }
}

export function parseStoredImages(value) {
  if (!value) return [];

  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch {
    parsed = [value];
  }

  const entries = Array.isArray(parsed) ? parsed : [parsed];
  return entries
    .map((entry) => {
      if (typeof entry === "string") {
        return { url: entry, publicId: getPublicIdFromUrl(entry) };
      }
      if (!entry || typeof entry.url !== "string") return null;
      return {
        url: entry.url,
        publicId: entry.publicId || getPublicIdFromUrl(entry.url),
      };
    })
    .filter(Boolean);
}

export async function deleteCloudinaryImages(images) {
  if (!images.length) return;

  const publicIds = images.map((image) => image.publicId);
  if (publicIds.some((publicId) => !publicId)) {
    const error = new Error(
      "Impossible d’identifier une photo Cloudinary de cette annonce.",
    );
    error.statusCode = 409;
    throw error;
  }

  const missing = [
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  ].filter((key) => !process.env[key]);
  if (missing.length) {
    const error = new Error(
      `Stockage d’images non configuré. Variables manquantes : ${missing.join(", ")}.`,
    );
    error.statusCode = 503;
    throw error;
  }

  let result;
  try {
    result = await cloudinary.api.delete_resources(publicIds);
  } catch {
    const error = new Error(
      "Cloudinary n’a pas pu supprimer les photos. L’annonce a été conservée.",
    );
    error.statusCode = 502;
    throw error;
  }

  const failedIds = publicIds.filter(
    (publicId) => !["deleted", "not found"].includes(result.deleted?.[publicId]),
  );
  if (failedIds.length) {
    const error = new Error(
      "Cloudinary n’a pas confirmé la suppression de toutes les photos. L’annonce a été conservée.",
    );
    error.statusCode = 502;
    throw error;
  }
}

const storage = new CloudinaryStorage({
  cloudinary,
  params: { folder: "campus-plus", allowed_formats: ["jpg", "jpeg", "png", "webp"] },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 Mo max
});
