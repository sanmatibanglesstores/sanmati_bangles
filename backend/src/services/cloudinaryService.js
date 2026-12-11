const cloudinary = require('../config/cloudinary');
const env = require('../config/env');

/**
 * Uploads an image buffer to Cloudinary under the specified folder.
 * Falls back to a clear error if Cloudinary credentials are not configured.
 */
const uploadBufferToCloudinary = (buffer, folder = 'avani-jewellers/products') => {
  if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
    throw new Error('Cloudinary is not configured. Please set CLOUDINARY_* environment variables.');
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        // Preserve PNG transparency when uploading background-removed images
        transformation: [{ quality: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
};

/**
 * Deletes an image from Cloudinary by publicId.
 */
const deleteFromCloudinary = async (publicId) => {
  if (!publicId || !env.cloudinary.cloudName) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error(`Failed to delete Cloudinary asset ${publicId}:`, error.message);
  }
};

module.exports = { uploadBufferToCloudinary, deleteFromCloudinary };
