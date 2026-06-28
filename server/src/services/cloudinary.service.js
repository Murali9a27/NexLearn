const cloudinary = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

// Upload a buffer to Cloudinary using the upload_stream API
const uploadBuffer = (buffer, options = {}) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'auto',
        folder: 'learning-platform',
        ...options,
      },
      (error, result) => {
        if (error) return reject(new ApiError(500, `Cloudinary upload failed: ${error.message}`));
        resolve(result);
      }
    );
    stream.end(buffer);
  });

const uploadAvatar = (buffer, userId) =>
  uploadBuffer(buffer, {
    folder: 'learning-platform/avatars',
    public_id: `user_${userId}`,
    overwrite: true,
    transformation: [
      { width: 400, height: 400, crop: 'fill', gravity: 'face' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  });

const destroyAsset = async (publicId) => {
  if (!publicId) return null;
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    // Don't crash app flow if cleanup fails — just log
    console.error('[cloudinary] destroy failed:', publicId, err.message);
    return null;
  }
};

module.exports = { uploadBuffer, uploadAvatar, destroyAsset };
