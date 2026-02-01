const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'اسم المنتج مطلوب'],
    trim: true,
    maxlength: [200, 'اسم المنتج لا يمكن أن يتجاوز 200 حرف']
  },
  description: {
    type: String,
    required: [true, 'وصف المنتج مطلوب'],
    maxlength: [2000, 'الوصف لا يمكن أن يتجاوز 2000 حرف']
  },
  price: {
    type: Number,
    required: [true, 'السعر مطلوب'],
    min: [0, 'السعر لا يمكن أن يكون سالباً']
  },
  comparePrice: {
    type: Number,
    min: [0, 'السعر التقريبي لا يمكن أن يكون سالباً'],
    default: null
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'الفئة مطلوبة']
  },
  brand: {
    type: String,
    enum: ['Nouve Life', 'KABOORA', 'أخرى'],
    required: [true, 'العلامة التجارية مطلوبة']
  },
  images: [{
    url: { type: String, required: true },
    alt: { type: String, default: '' },
    isMain: { type: Boolean, default: false }
  }],
  stock: {
    type: Number,
    required: [true, 'الكمية مطلوبة'],
    min: [0, 'الكمية لا يمكن أن تكون سالبة'],
    default: 0
  },
  sku: {
    type: String,
    unique: true,
    sparse: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  active: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  attributes: [{
    name: String,
    value: String
  }],
  ratings: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  reviews: [{
    customerName: String,
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    date: { type: Date, default: Date.now },
    approved: { type: Boolean, default: false }
  }],
  views: {
    type: Number,
    default: 0
  },
  salesCount: {
    type: Number,
    default: 0
  },
  weight: {
    type: Number,
    default: 0
  },
  metaTitle: {
    type: String,
    maxlength: 70
  },
  metaDescription: {
    type: String,
    maxlength: 160
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for discount percentage
productSchema.virtual('discountPercentage').get(function() {
  if (this.comparePrice && this.comparePrice > this.price) {
    return Math.round(((this.comparePrice - this.price) / this.comparePrice) * 100);
  }
  return 0;
});

// Virtual for availability
productSchema.virtual('inStock').get(function() {
  return this.stock > 0;
});

// Index for search
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, active: 1 });
productSchema.index({ brand: 1 });
productSchema.index({ featured: 1 });
productSchema.index({ price: 1 });

// Pre-save middleware to generate SKU
productSchema.pre('save', async function(next) {
  if (!this.sku) {
    const prefix = this.brand === 'Nouve Life' ? 'NV' : 
                   this.brand === 'KABOORA' ? 'KB' : 'MS';
    const timestamp = Date.now().toString(36).toUpperCase();
    this.sku = `${prefix}-${timestamp}`;
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
