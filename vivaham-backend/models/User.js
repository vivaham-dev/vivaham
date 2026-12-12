const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String }, // Optional for Google Sign-In users
  googleId: { type: String },
  avatar: { type: String },
  phone: { type: String, default: '' }, // Optional for Google Sign-In users
  role: { 
    type: String, 
    enum: ['CUSTOMER', 'ADMIN'], 
    default: 'CUSTOMER' 
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);