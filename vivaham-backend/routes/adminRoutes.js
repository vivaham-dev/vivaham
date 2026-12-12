const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllBookings, getAllCustomers } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

// All routes in this file require both 'protect' and 'admin' middleware
router.route('/dashboard').get(protect, admin, getDashboardStats);
router.route('/bookings').get(protect, admin, getAllBookings);
router.route('/customers').get(protect, admin, getAllCustomers);

module.exports = router;