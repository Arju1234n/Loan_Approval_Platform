const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');
const { CONSTRAINTS, validateDocumentMeta } = require('../config/contracts');

const DEFAULT_UPLOAD_DIR = path.resolve(__dirname, '../../uploads');

function getUploadDir() {
  return path.resolve(process.env.UPLOAD_DIR || DEFAULT_UPLOAD_DIR);
}

const UPLOAD_DIR = getUploadDir();

function hasValidMagicBytes(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return false;
  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: CONSTRAINTS.MAX_DOCUMENT_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const extError = validateDocumentMeta({
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: 1, // actual size checked after read + multer limit
    });
    if (extError) {
      return cb(new AppError(extError, 422, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  },
});

function persistValidatedDocument(file) {
  if (!file) {
    throw new AppError('No document file uploaded.', 400, 'FILE_REQUIRED');
  }
  const metaError = validateDocumentMeta({
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
  });
  if (metaError) {
    throw new AppError(metaError, 422, 'INVALID_FILE');
  }

  const ext = path.extname(file.originalname).toLowerCase();
  if (!hasValidMagicBytes(file.buffer, ext)) {
    throw new AppError('File signature does not match declared file format.', 422, 'INVALID_FILE_SIGNATURE');
  }

  const targetDir = getUploadDir();
  fs.mkdirSync(targetDir, { recursive: true });
  const storedName = `${randomUUID()}${ext}`;
  const targetPath = path.join(targetDir, storedName);
  fs.writeFileSync(targetPath, file.buffer, { mode: 0o600 });

  return {
    originalName: path.basename(file.originalname).slice(0, 120),
    storedName,
    mimeType: file.mimetype.toLowerCase(),
    size: file.size,
  };
}

function resolveSafeUploadPath(storedName) {
  const targetDir = getUploadDir();
  const safeBase = path.basename(String(storedName || ''));
  const resolved = path.resolve(targetDir, safeBase);
  if (!resolved.startsWith(targetDir + path.sep)) {
    throw new AppError('Invalid file path.', 400, 'INVALID_FILE_PATH');
  }
  return resolved;
}

module.exports = {
  upload,
  persistValidatedDocument,
  resolveSafeUploadPath,
  getUploadDir,
  UPLOAD_DIR,
};
