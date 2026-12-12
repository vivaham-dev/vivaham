const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  images: [{ type: String }], 
  rentalPrice: { type: Number, required: true },
  securityDeposit: { type: Number, default: 0 },
  quantity: { type: Number, required: true, min: 0 },
  status: { 
    type: String, 
    enum: ['AVAILABLE', 'UNAVAILABLE', 'MAINTENANCE', 'RETIRED'], 
    default: 'AVAILABLE' 
  }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);