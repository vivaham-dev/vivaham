const express = require('express');
const router = express.Router();
const { 
  createProduct, 
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Routes for /api/products
router.route('/')
  .get(getProducts)
  .post(protect, admin, upload.array('images', 5), createProduct);

// Routes for /api/products/:id
router.route('/:id')
  .get(getProductById)
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);

module.exports = router;