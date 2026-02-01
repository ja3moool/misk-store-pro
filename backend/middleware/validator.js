const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'خطأ في البيانات المدخلة',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

// Product validators
exports.validateProduct = [
  body('name')
    .trim()
    .notEmpty().withMessage('اسم المنتج مطلوب')
    .isLength({ max: 200 }).withMessage('اسم المنتج طويل جداً'),
  body('description')
    .trim()
    .notEmpty().withMessage('وصف المنتج مطلوب'),
  body('price')
    .notEmpty().withMessage('السعر مطلوب')
    .isFloat({ min: 0 }).withMessage('السعر يجب أن يكون رقماً موجباً'),
  body('category')
    .notEmpty().withMessage('الفئة مطلوبة')
    .isMongoId().withMessage('معرف الفئة غير صالح'),
  body('brand')
    .notEmpty().withMessage('العلامة التجارية مطلوبة')
    .isIn(['Nouve Life', 'KABOORA', 'أخرى']).withMessage('علامة تجارية غير صالحة'),
  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('الكمية يجب أن تكون رقماً موجباً'),
  handleValidationErrors
];

// Order validators
exports.validateOrder = [
  body('customer.name')
    .trim()
    .notEmpty().withMessage('اسم العميل مطلوب'),
  body('customer.phone')
    .trim()
    .notEmpty().withMessage('رقم الهاتف مطلوب')
    .matches(/^07[3-9][0-9]{8}$/).withMessage('رقم الهاتف غير صحيح (يجب أن يبدأ بـ 07 ويتكون من 11 رقم)'),
  body('customer.address')
    .trim()
    .notEmpty().withMessage('العنوان مطلوب'),
  body('items')
    .isArray({ min: 1 }).withMessage('يجب إضافة منتج واحد على الأقل'),
  body('items.*.product')
    .notEmpty().withMessage('معرف المنتج مطلوب')
    .isMongoId().withMessage('معرف المنتج غير صالح'),
  body('items.*.quantity')
    .notEmpty().withMessage('الكمية مطلوبة')
    .isInt({ min: 1 }).withMessage('الكمية يجب أن تكون 1 على الأقل'),
  handleValidationErrors
];

// Category validators
exports.validateCategory = [
  body('name')
    .trim()
    .notEmpty().withMessage('اسم الفئة مطلوب')
    .isLength({ max: 100 }).withMessage('اسم الفئة طويل جداً'),
  handleValidationErrors
];

// Blog validators
exports.validateBlogPost = [
  body('title')
    .trim()
    .notEmpty().withMessage('عنوان المقال مطلوب')
    .isLength({ max: 200 }).withMessage('العنوان طويل جداً'),
  body('excerpt')
    .trim()
    .notEmpty().withMessage('ملخص المقال مطلوب'),
  body('content')
    .trim()
    .notEmpty().withMessage('محتوى المقال مطلوب'),
  body('category')
    .notEmpty().withMessage('فئة المقال مطلوبة'),
  handleValidationErrors
];

// Login validators
exports.validateLogin = [
  body('username')
    .trim()
    .notEmpty().withMessage('اسم المستخدم مطلوب'),
  body('password')
    .notEmpty().withMessage('كلمة المرور مطلوبe')
    .isLength({ min: 6 }).withMessage('كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
  handleValidationErrors
];

// ID param validator
exports.validateId = [
  param('id')
    .isMongoId().withMessage('معرف غير صالح'),
  handleValidationErrors
];

// Query validators
exports.validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('رقم الصفحة غير صالح'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('عدد العناصر غير صالح'),
  handleValidationErrors
];

// Search validator
exports.validateSearch = [
  query('q')
    .trim()
    .notEmpty().withMessage('كلمة البحث مطلوبة')
    .isLength({ min: 2 }).withMessage('كلمة البحث قصيرة جداً'),
  handleValidationErrors
];
