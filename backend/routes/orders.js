const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const { validateOrder, validateId } = require('../middleware/validator');

// Telegram notification helper
const sendTelegramNotification = async (order) => {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    
    if (!botToken || !chatId) return;

    const message = `
🛍️ *طلب جديد #${order.orderNumber}*

👤 *العميل:* ${order.customer.name}
📱 *الهاتف:* ${order.customer.phone}
📍 *العنوان:* ${order.customer.address}
${order.customer.notes ? `📝 *ملاحظات:* ${order.customer.notes}\n` : ''}
💳 *الدفع:* ${order.paymentMethod === 'cash' ? 'نقداً عند الاستلام' : 'إلكتروني'}

🛒 *المنتجات:*
${order.items.map(item => `• ${item.name} × ${item.quantity} = ${(item.price * item.quantity).toLocaleString()} IQD`).join('\n')}

💰 *المجموع الفرعي:* ${order.subtotal.toLocaleString()} IQD
🚚 *التوصيل:* ${order.deliveryFee.toLocaleString()} IQD
✅ *الإجمالي:* ${order.total.toLocaleString()} IQD

📅 *التاريخ:* ${new Date().toLocaleString('ar-IQ')}
    `;

    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown'
      })
    });
  } catch (error) {
    console.error('Telegram notification failed:', error);
  }
};

// @route   GET /api/orders
// @desc    Get all orders (admin)
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'customer.name': { $regex: search, $options: 'i' } },
        { 'customer.phone': { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('items.product', 'name images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Order.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: {
        orders,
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

// @route   POST /api/orders
// @desc    Create order
// @access  Public
router.post('/', validateOrder, async (req, res, next) => {
  try {
    const { customer, items, paymentMethod = 'cash', notes } = req.body;

    // Validate products and calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `المنتج ${item.product} غير موجود`
        });
      }

      if (!product.inStock || product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `المنتج "${product.name}" غير متوفر بالكمية المطلوبة`
        });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.images[0]?.url || null
      });

      // Update stock
      product.stock -= item.quantity;
      product.salesCount += item.quantity;
      await product.save();
    }

    const deliveryFee = subtotal >= 100000 ? 0 : 5000;
    const total = subtotal + deliveryFee;

    // Create order
    const order = await Order.create({
      customer: {
        ...customer,
        notes: notes || ''
      },
      items: orderItems,
      subtotal,
      deliveryFee,
      total,
      paymentMethod,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    // Send notification
    await sendTelegramNotification(order);

    res.status(201).json({
      success: true,
      message: 'تم إنشاء الطلب بنجاح',
      data: {
        orderNumber: order.orderNumber,
        total: order.total,
        status: order.status
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/orders/track/:orderNumber
// @desc    Track order
// @access  Public
router.get('/track/:orderNumber', async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber })
      .populate('items.product', 'name images');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private/Admin
router.get('/:id', protect, adminOnly, validateId, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name images sku');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/orders/:id/status
// @desc    Update order status
// @access  Private/Admin
router.patch('/:id/status', protect, adminOnly, validateId, async (req, res, next) => {
  try {
    const { status, note } = req.body;

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'حالة غير صالحة'
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    // Update status
    order.status = status;
    order.statusHistory.push({
      status,
      note: note || '',
      updatedBy: req.admin.username
    });

    if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    await order.save();

    res.json({
      success: true,
      message: 'تم تحديث حالة الطلب بنجاح',
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/orders/:id/tracking
// @desc    Update tracking number
// @access  Private/Admin
router.patch('/:id/tracking', protect, adminOnly, validateId, async (req, res, next) => {
  try {
    const { trackingNumber } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { trackingNumber },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم تحديث رقم التتبع بنجاح',
      data: order
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
