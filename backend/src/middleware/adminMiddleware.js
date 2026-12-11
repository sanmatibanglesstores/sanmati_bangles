/**
 * Ensures the authenticated user has the 'admin' role.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  res.status(403);
  return next(new Error('Access denied. Admin privileges required.'));
};

module.exports = adminOnly;
