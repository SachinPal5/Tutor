const multer = require('multer');
const { AppError } = require('./errorHandler');

const ALLOWED_PDF_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
const MAX_PDF_SIZE = 20 * 1024 * 1024;
const MAX_VIDEO_SIZE = 500 * 1024 * 1024;

function createUploadMiddleware(allowedTypes, maxSize) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxSize },
    fileFilter: (req, file, cb) => {
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new AppError(`File type ${file.mimetype} not allowed`, 400));
      }
    },
  });
}

const uploadMaterial = createUploadMiddleware(ALLOWED_PDF_TYPES, MAX_PDF_SIZE);
const uploadVideo = createUploadMiddleware(ALLOWED_VIDEO_TYPES, MAX_VIDEO_SIZE);

module.exports = { uploadMaterial, uploadVideo };
