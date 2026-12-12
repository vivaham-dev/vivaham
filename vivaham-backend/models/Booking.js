const mongoose = require('mongoose');

const bookingItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  rentalPrice: { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  subtotal: { type: Number, required: true }
});

const bookingSchema = new mongoose.Schema({
  bookingNumber: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  guestDetails: {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true }
  },
  items: [bookingItemSchema],
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  totalAmount: { type: Number, required: true },
  bookingStatus: { 
    type: String, 
    enum: ['PENDING', 'CONFIRMED', 'READY FOR COLLECTION', 'RENTED', 'RETURNED', 'COMPLETED', 'CANCELLED', 'FAILED'],
    default: 'PENDING' 
  },
  paymentStatus: { 
    type: String, 
    enum: ['PENDING', 'PAID', 'REFUNDED', 'FAILED'], 
    default: 'PENDING' 
  },
  paymentMode: { 
    type: String, 
    enum: ['CASH', 'UPI', 'CARD', 'BANK TRANSFER', 'OTHER'],
    default: 'CASH'
  }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);