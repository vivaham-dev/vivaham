const express = require('express');
const router = express.Router();
const { getCart, addToCart, removeFromCart } = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

// Route: /api/cart
router.route('/')
  .get(protect, getCart)
  .post(protect, addToCart);

// Route: /api/cart/:itemId
router.route('/:itemId')
  .delete(protect, removeFromCart);

module.exports = router;