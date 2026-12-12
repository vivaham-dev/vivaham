const Product = require('../models/Product');
const Booking = require('../models/Booking');
const User = require('../models/User');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'CUSTOMER' });
    
    // Count active bookings
    const activeBookings = await Booking.countDocuments({ 
      bookingStatus: { $in: ['PENDING', 'CONFIRMED', 'READY FOR COLLECTION', 'RENTED'] } 
    });

    // Calculate total expected revenue from non-failed/cancelled bookings
    const revenueCalc = await Booking.aggregate([
      { $match: { bookingStatus: { $ne: 'FAILED' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    const totalRevenue = revenueCalc.length > 0 ? revenueCalc[0].total : 0;

    res.json({
      totalProducts,
      totalCustomers,
      activeBookings,
      totalRevenue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all bookings for admin view
// @route   GET /api/admin/bookings
// @access  Private/Admin
const getAllBookings = async (req, res) => {
  try {
    // Populate user info so the admin sees who made the booking
    const bookings = await Booking.find({})
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all registered customers
// @route   GET /api/admin/customers
// @access  Private/Admin
const getAllCustomers = async (req, res) => {
  try {
    // Fetch only customers, excluding their password hashes
    const customers = await User.find({ role: 'CUSTOMER' }).select('-passwordHash');
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats, getAllBookings, getAllCustomers };