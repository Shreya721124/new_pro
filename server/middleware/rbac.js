/**
 * Role-Based Access Control (RBAC) middleware factory.
 *
 * Usage:
 *   router.get('/admin-only', protect, authorize('admin'), handler)
 *   router.get('/any-user',   protect, authorize('admin', 'employee'), handler)
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: [${roles.join(', ')}]. Your role: ${req.user.role}`,
      });
    }

    next();
  };
};

/**
 * selfOrAdmin — allows the resource owner OR any admin.
 * Compares req.user._id with req.params.id (or a custom field).
 *
 * Usage:
 *   router.get('/:id', protect, selfOrAdmin(), handler)
 */
const selfOrAdmin = (idField = 'id') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const isAdmin = req.user.role === 'admin';
    const isSelf = req.user._id.toString() === req.params[idField] ||
                   req.user.employeeId?.toString() === req.params[idField];

    if (!isAdmin && !isSelf) {
      return res.status(403).json({
        success: false,
        message: 'You can only access your own resources.',
      });
    }

    next();
  };
};

module.exports = { authorize, selfOrAdmin };
