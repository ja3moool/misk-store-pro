const express = require('express');
const router = express.Router();
const BlogPost = require('../models/BlogPost');
const { protect, adminOnly } = require('../middleware/auth');
const { validateBlogPost, validateId } = require('../middleware/validator');

// @route   GET /api/blog
// @desc    Get all published blog posts
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category } = req.query;

    const filter = { published: true };
    if (category) filter.category = category;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [posts, total] = await Promise.all([
      BlogPost.find(filter)
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      BlogPost.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/blog/featured
// @desc    Get featured blog posts
// @access  Public
router.get('/featured/list', async (req, res, next) => {
  try {
    const posts = await BlogPost.find({ published: true, featured: true })
      .sort({ publishedAt: -1 })
      .limit(3)
      .lean();

    res.json({
      success: true,
      data: posts
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/blog/:slug
// @desc    Get single blog post by slug
// @access  Public
router.get('/post/:slug', async (req, res, next) => {
  try {
    const post = await BlogPost.findOne({ 
      slug: req.params.slug,
      published: true 
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'المقال غير موجود'
      });
    }

    // Increment views
    post.views += 1;
    await post.save({ validateBeforeSave: false });

    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/blog/admin/all
// @desc    Get all blog posts (admin)
// @access  Private/Admin
router.get('/admin/all', protect, adminOnly, async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [posts, total] = await Promise.all([
      BlogPost.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      BlogPost.countDocuments()
    ]);

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/blog
// @desc    Create blog post
// @access  Private/Admin
router.post('/', protect, adminOnly, validateBlogPost, async (req, res, next) => {
  try {
    const post = await BlogPost.create(req.body);

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المقال بنجاح',
      data: post
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/blog/:id
// @desc    Update blog post
// @access  Private/Admin
router.put('/:id', protect, adminOnly, validateId, async (req, res, next) => {
  try {
    const post = await BlogPost.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'المقال غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم تحديث المقال بنجاح',
      data: post
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/blog/:id
// @desc    Delete blog post
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, validateId, async (req, res, next) => {
  try {
    const post = await BlogPost.findByIdAndDelete(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'المقال غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم حذف المقال بنجاح'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
