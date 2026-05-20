// backend/middleware/adminAuth.js
const adminAuth = (req, res, next) => {
  // Get admin key from headers
  const adminKey = req.headers['x-admin-key'];
  const adminToken = req.headers['authorization'];
  
  // Admin credentials (store in .env for production)
  const validAdminKey = process.env.ADMIN_KEY || 'admin123';
  const validAdminToken = process.env.ADMIN_TOKEN || 'Bearer admin123';
  
  if (adminKey === validAdminKey || adminToken === validAdminToken) {
    req.isAdmin = true;
    req.adminId = 'admin';
    return next();
  }
  
  res.status(401).json({
    success: false,
    message: 'Unauthorized. Admin access required.',
    error: 'Invalid admin credentials'
  });
};

module.exports = { adminAuth };