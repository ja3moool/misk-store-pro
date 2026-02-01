const express = require('express');
const router = express.Router();
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

// Configure multer storage
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('نوع الملف غير مدعوم. يُسمح فقط بـ JPG, PNG, WEBP'), false);
    }
  }
});

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// @route   POST /api/upload/image
// @desc    Upload image
// @access  Private/Admin
router.post('/image', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'لم يتم اختيار ملف'
      });
    }

    const { width = 800, height = null, quality = 85 } = req.body;

    // Generate unique filename
    const timestamp = Date.now();
    const filename = `image-${timestamp}.webp`;
    const filepath = path.join(uploadsDir, filename);

    // Process image with sharp
    let sharpInstance = sharp(req.file.buffer);

    // Resize
    if (height) {
      sharpInstance = sharpInstance.resize(parseInt(width), parseInt(height), {
        fit: 'cover',
        position: 'center'
      });
    } else {
      sharpInstance = sharpInstance.resize(parseInt(width), null, {
        withoutEnlargement: true
      });
    }

    // Convert to webp and save
    await sharpInstance
      .webp({ quality: parseInt(quality) })
      .toFile(filepath);

    // Generate URL
    const imageUrl = `/uploads/${filename}`;

    res.json({
      success: true,
      message: 'تم رفع الصورة بنجاح',
      data: {
        url: imageUrl,
        filename,
        size: req.file.size
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/upload/multiple
// @desc    Upload multiple images
// @access  Private/Admin
router.post('/multiple', upload.array('images', 5), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'لم يتم اختيار ملفات'
      });
    }

    const { width = 800, quality = 85 } = req.body;
    const uploadedFiles = [];

    for (const file of req.files) {
      const timestamp = Date.now();
      const filename = `image-${timestamp}-${Math.random().toString(36).substr(2, 9)}.webp`;
      const filepath = path.join(uploadsDir, filename);

      await sharp(file.buffer)
        .resize(parseInt(width), null, { withoutEnlargement: true })
        .webp({ quality: parseInt(quality) })
        .toFile(filepath);

      uploadedFiles.push({
        url: `/uploads/${filename}`,
        filename,
        size: file.size
      });
    }

    res.json({
      success: true,
      message: `تم رفع ${uploadedFiles.length} صورة بنجاح`,
      data: uploadedFiles
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/upload/:filename
// @desc    Delete uploaded image
// @access  Private/Admin
router.delete('/:filename', async (req, res, next) => {
  try {
    const { filename } = req.params;
    const filepath = path.join(uploadsDir, filename);

    // Security check - prevent directory traversal
    if (filename.includes('..') || filename.includes('/')) {
      return res.status(400).json({
        success: false,
        message: 'اسم ملف غير صالح'
      });
    }

    if (!fs.existsSync(filepath)) {
      return res.status(404).json({
        success: false,
        message: 'الملف غير موجود'
      });
    }

    fs.unlinkSync(filepath);

    res.json({
      success: true,
      message: 'تم حذف الملف بنجاح'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
