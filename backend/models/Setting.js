const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  group: {
    type: String,
    enum: ['general', 'store', 'social', 'payment', 'shipping', 'notification', 'seo'],
    default: 'general'
  },
  description: {
    type: String
  }
}, {
  timestamps: true
});

// Static method to get setting
settingSchema.statics.get = async function(key, defaultValue = null) {
  const setting = await this.findOne({ key });
  return setting ? setting.value : defaultValue;
};

// Static method to set setting
settingSchema.statics.set = async function(key, value, group = 'general', description = '') {
  return await this.findOneAndUpdate(
    { key },
    { value, group, description },
    { upsert: true, new: true }
  );
};

module.exports = mongoose.model('Setting', settingSchema);
