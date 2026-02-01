const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  customer: {
    name: {
      type: String,
      required: [true, 'اسم العميل مطلوب'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'رقم الهاتف مطلوب'],
      match: [/^07[3-9][0-9]{8}$/, 'رقم الهاتف غير صحيح']
    },
    address: {
      type: String,
      required: [true, 'العنوان مطلوب']
    },
    notes: {
      type: String,
      default: ''
    }
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { 
      type: Number, 
      required: true,
      min: 1
    },
    image: { type: String }
  }],
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  deliveryFee: {
    type: Number,
    required: true,
    default: 5000
  },
  discount: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'electronic'],
    default: 'cash'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'],
    default: 'pending'
  },
  statusHistory: [{
    status: String,
    note: String,
    date: { type: Date, default: Date.now },
    updatedBy: String
  }],
  trackingNumber: {
    type: String,
    default: null
  },
  deliveredAt: {
    type: Date,
    default: null
  },
  ipAddress: {
    type: String,
    select: false
  },
  userAgent: {
    type: String,
    select: false
  }
}, {
  timestamps: true
});

// Generate order number before saving
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const date = new Date();
    const prefix = 'ORD';
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    this.orderNumber = `${prefix}-${dateStr}-${random}`;
  }
  
  // Add to status history if new
  if (this.isNew) {
    this.statusHistory.push({
      status: this.status,
      note: 'تم إنشاء الطلب',
      date: new Date()
    });
  }
  
  next();
});

// Index for tracking
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'customer.phone': 1 });

module.exports = mongoose.model('Order', orderSchema);
