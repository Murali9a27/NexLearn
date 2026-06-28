const { v2: cloudinary } = require('cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

if (process.env.NODE_ENV !== 'test' && !process.env.CLOUDINARY_CLOUD_NAME) {
  console.warn('[cloudinary] Missing credentials — uploads will fail');
}

module.exports = cloudinary;
