const express = require('express');
const router = express.Router();
const {
  createBooking,
  getProductAvailability,
  getActiveBookingsSummary,
  getMyBookings,
  trackBooking,
  updateBookingStatus
} = require('../controllers/bookingController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', createBooking);
router.get('/active-summary', getActiveBookingsSummary);
router.get('/availability/:productId', getProductAvailability);
router.get('/my', protect, getMyBookings);
router.post('/track', trackBooking);
router.put('/:id/status', protect, admin, updateBookingStatus);

module.exports = router;