const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');

// @route   GET /api/stats/dashboard
// @desc    Get dashboard statistics
// @access  Private/Admin
router.get('/dashboard', async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    // Parallel queries for better performance
    const [
      totalOrders,
      todayOrders,
      thisMonthOrders,
      lastMonthOrders,
      totalRevenue,
      thisMonthRevenue,
      productsCount,
      activeProducts,
      lowStockProducts,
      ordersByStatus
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.countDocuments({ createdAt: { $gte: thisMonth } }),
      Order.countDocuments({ 
        createdAt: { 
          $gte: lastMonth, 
          $lt: thisMonth 
        } 
      }),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.aggregate([
        { 
          $match: { 
            createdAt: { $gte: thisMonth },
            status: { $ne: 'cancelled' }
          } 
        },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Product.countDocuments(),
      Product.countDocuments({ active: true }),
      Product.countDocuments({ stock: { $lt: 10 } }),
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ])
    ]);

    // Format orders by status
    const statusCounts = {
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0
    };
    ordersByStatus.forEach(item => {
      statusCounts[item._id] = item.count;
    });

    // Calculate growth
    const monthlyGrowth = lastMonthOrders > 0 
      ? ((thisMonthOrders - lastMonthOrders) / lastMonthOrders * 100).toFixed(1)
      : 100;

    res.json({
      success: true,
      data: {
        orders: {
          total: totalOrders,
          today: todayOrders,
          thisMonth: thisMonthOrders,
          lastMonth: lastMonthOrders,
          growth: parseFloat(monthlyGrowth),
          byStatus: statusCounts
        },
        revenue: {
          total: totalRevenue[0]?.total || 0,
          thisMonth: thisMonthRevenue[0]?.total || 0
        },
        products: {
          total: productsCount,
          active: activeProducts,
          lowStock: lowStockProducts
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/stats/sales
// @desc    Get sales statistics
// @access  Private/Admin
router.get('/sales', async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const sales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          total: { $sum: '$total' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1, '_id.day': -1 } }
    ]);

    res.json({
      success: true,
      data: sales.map(s => ({
        date: `${s._id.year}-${String(s._id.month).padStart(2, '0')}-${String(s._id.day).padStart(2, '0')}`,
        total: s.total,
        count: s.count
      }))
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/stats/top-products
// @desc    Get top selling products
// @access  Private/Admin
router.get('/top-products', async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const topProducts = await Product.find()
      .sort({ salesCount: -1 })
      .limit(parseInt(limit))
      .select('name salesCount views price stock')
      .lean();

    res.json({
      success: true,
      data: topProducts
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
