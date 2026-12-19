'use strict';

/**
 * uploadAvatar.js — Multer configuration for avatar image uploads.
 *
 * Security measures implemented:
 * 1. MIME type allowlist — only image/jpeg, image/png, image/webp accepted.
 * 2. File signature (magic bytes) check — validates actual file content,
 *    not just the Content-Type header which is client-controlled.
 * 3. 5 MB size limit per file.
 * 4. Random server-side filename — prevents path traversal and overwrites.
 * 5. Single file only — no multi-file bypass.
 * 6. Upload directory created automatically if missing.
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Ensure uploads directory exists
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'avatars');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Allowed MIME types
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Magic byte signatures for JPEG, PNG, WebP
const FILE_SIGNATURES = [
  { mime: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
  { mime: 'image/png',  bytes: [0x89, 0x50, 0x4e, 0x47] },
  { mime: 'image/webp', bytes: [0x52, 0x49, 0x46, 0x46] }, // RIFF header (WebP)
];

/**
 * Check the first few bytes of a buffer against known image signatures.
 * Returns true if the buffer matches a known safe image format.
 */
const hasValidSignature = (buffer) => {
  return FILE_SIGNATURES.some(({ bytes }) =>
    bytes.every((byte, i) => buffer[i] === byte)
  );
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    // Generate a random filename — never trust the original filename
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeName = `${crypto.randomBytes(16).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(
      Object.assign(new Error('Only JPEG, PNG, and WebP images are allowed.'), { statusCode: 400 }),
      false
    );
  }
  cb(null, true);
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB max
  fileFilter,
});

/**
 * Post-upload file signature validator.
 * Runs after Multer saves the file. Rejects and deletes the file if its
 * actual bytes don't match a known safe image format — catches spoofed MIME types.
 */
const validateFileSignature = (req, res, next) => {
  if (!req.file) return next();

  const buffer = Buffer.alloc(8);
  const fd = fs.openSync(req.file.path, 'r');
  fs.readSync(fd, buffer, 0, 8, 0);
  fs.closeSync(fd);

  if (!hasValidSignature(buffer)) {
    // Delete the already-saved file
    fs.unlinkSync(req.file.path);
    return res.status(400).json({
      success: false,
      message: 'Invalid image file. The file content does not match a valid image format.',
    });
  }

  next();
};

module.exports = { upload, validateFileSignature };
