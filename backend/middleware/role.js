const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrative security privilege required.',
    });
  }
  next();
};

module.exports = { requireAdmin };
