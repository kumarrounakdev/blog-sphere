// Use it like authorizeRoles('admin') or authorizeRoles('author', 'admin').
// It runs after protect, so req.user is already the logged-in account.
function authorizeRoles(...roles) {
  return function authorize(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    return next();
  };
}

module.exports = { authorizeRoles };