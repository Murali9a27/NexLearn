const multer = require('multer');
const ApiError = require('../utils/ApiError');

const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_IMAGE_MIMES.includes(file.mimetype)) {
      return cb(new ApiError(400, 'Only JPG, PNG, WebP, and GIF images are allowed'));
    }
    cb(null, true);
  },
});

// Wrap multer error messages into ApiError shape
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new ApiError(400, 'File too large. Maximum size is 2MB.'));
    }
    return next(new ApiError(400, err.message));
  }
  next(err);
};

module.exports = { imageUpload, handleMulterError };
