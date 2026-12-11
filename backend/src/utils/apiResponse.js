/**
 * Standardized API response helper.
 * Format: { success, message, data }
 */
const apiResponse = (res, statusCode, message, data = null) => {
  return res.status(statusCode).json({
    success: statusCode >= 200 && statusCode < 300,
    message,
    data,
  });
};

module.exports = apiResponse;
