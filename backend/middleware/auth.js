const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'غير مصرح، يرجى تسجيل الدخول'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if admin still exists
      const admin = await Admin.findById(decoded.id);

      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'المستخدم غير موجود'
        });
      }

      // Check if admin is active
      if (!admin.active) {
        return res.status(401).json({
          success: false,
          message: 'الحساب معطل، تواصل مع المشرف'
        });
      }

      // Check if password was changed after token was issued
      if (admin.changedPasswordAfter(decoded.iat)) {
        return res.status(401).json({
          success: false,
          message: 'تم تغيير كلمة المرور، يرجى تسجيل الدخول مرة أخرى'
        });
      }

      // Add admin to request
      req.admin = admin;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'جلسة غير صالحة، يرجى تسجيل الدخول'
      });
    }
  } catch (error) {
    next(error);
  }
};

// Admin only middleware
exports.adminOnly = (req, res, next) => {
  if (req.admin && req.admin.role === 'admin') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'غير مصرح، يتطلب صلاحيات مشرف'
    });
  }
};

// Check permissions middleware
exports.checkPermission = (...permissions) => {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({
        success: false,
        message: 'غير مصرح'
      });
    }

    // Admin role has all permissions
    if (req.admin.role === 'admin') {
      return next();
    }

    // Check if admin has required permission
    const hasPermission = permissions.some(permission => 
      req.admin.permissions.includes(permission)
    );

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح، ليس لديك الصلاحيات الكافية'
      });
    }

    next();
  };
};

// Generate JWT token
exports.generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};
