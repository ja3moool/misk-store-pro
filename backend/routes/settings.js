const express = require('express');
const router = express.Router();
const Setting = require('../models/Setting');
const { protect, adminOnly } = require('../middleware/auth');

// Default settings
const defaultSettings = {
  storeName: 'Misk Store',
  storeDescription: 'وكيل معتمد لأرقى منتجات العناية والقهوة العربية',
  storePhone: '07XX XXX XXXX',
  storeEmail: 'info@miskstore.com',
  storeAddress: 'البصرة، العراق',
  workHours: '9 صباحاً - 9 مساءً',
  deliveryFee: 5000,
  freeDeliveryThreshold: 100000,
  instagramUrl: 'https://www.instagram.com/_9lolo9/',
  facebookUrl: '',
  whatsappNumber: '',
  telegramBotToken: '',
  telegramChatId: '',
  metaTitle: 'Misk Store - متجر مسك | وكيل معتمد في العراق',
  metaDescription: 'وكيل معتمد لأرقى منتجات العناية والقهوة العربية في العراق',
  happyCustomers: 5000,
  customerRating: 4.8,
  warrantyDays: 7,
  deliveryTime: '2-5 أيام'
};

// @route   GET /api/settings
// @desc    Get all public settings
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const settings = await Setting.find({ group: { $in: ['general', 'store', 'social', 'seo'] } });
    
    const result = { ...defaultSettings };
    settings.forEach(setting => {
      result[setting.key] = setting.value;
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/settings/admin
// @desc    Get all settings (admin)
// @access  Private/Admin
router.get('/admin/all', protect, adminOnly, async (req, res, next) => {
  try {
    const settings = await Setting.find();
    
    const result = { ...defaultSettings };
    settings.forEach(setting => {
      result[setting.key] = setting.value;
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/settings/:key
// @desc    Get single setting
// @access  Public
router.get('/:key', async (req, res, next) => {
  try {
    const value = await Setting.get(req.params.key, defaultSettings[req.params.key]);

    res.json({
      success: true,
      data: { key: req.params.key, value }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/settings
// @desc    Update settings
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const updates = req.body;
    const results = [];

    for (const [key, value] of Object.entries(updates)) {
      const setting = await Setting.set(key, value, 'general');
      results.push(setting);
    }

    res.json({
      success: true,
      message: 'تم تحديث الإعدادات بنجاح',
      data: results
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/settings/:key
// @desc    Update single setting
// @access  Private/Admin
router.put('/:key', protect, adminOnly, async (req, res, next) => {
  try {
    const { value, group = 'general', description } = req.body;

    const setting = await Setting.set(req.params.key, value, group, description);

    res.json({
      success: true,
      message: 'تم تحديث الإعداد بنجاح',
      data: setting
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
