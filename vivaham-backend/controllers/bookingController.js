const jwt = require('jsonwebtoken');
const Booking = require('../models/Booking');
const Product = require('../models/Product');

const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED', 'READY FOR COLLECTION', 'RENTED'];

// @desc    Create a new booking (Places a soft hold until Admin approves)
// @route   POST /api/bookings
// @access  Public (Optional Auth)
const createBooking = async (req, res) => {
  try {
    const { items, guestDetails, paymentMode } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    if (!guestDetails || !guestDetails.name || !guestDetails.phone) {
      return res.status(400).json({ message: 'Please provide your full name and phone number.' });
    }

    let userId = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
      } catch {
        // Proceed gracefully as guest
      }
    }

    const bookingItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: 'One or more products were not found.' });
      }

      const start = new Date(item.startDate);
      const end = new Date(item.endDate);

      if (isNaN(start) || isNaN(end) || end < start) {
        return res.status(400).json({ message: `Invalid rental dates for '${product.name}'.` });
      }

      // Block if all available units of this piece are already ON HOLD or BOOKED for these dates
      const overlappingBookings = await Booking.find({
        bookingStatus: { $in: ACTIVE_STATUSES },
        items: {
          $elemMatch: {
            productId: product._id,
            startDate: { $lte: end },
            endDate: { $gte: start }
          }
        }
      });

      if (overlappingBookings.length >= (product.quantity || 1)) {
        return res.status(400).json({
          message: `Unavailable: '${product.name}' is already on hold or booked during your selected dates.`
        });
      }

      const diffTime = Math.abs(end - start);
      const rentalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
      const quantity = item.quantity || 1;
      const subtotal = product.rentalPrice * rentalDays * quantity;

      totalAmount += subtotal;

      bookingItems.push({
        productId: product._id,
        productName: product.name,
        quantity,
        rentalPrice: product.rentalPrice,
        startDate: start,
        endDate: end,
        subtotal
      });
    }

    let bookingNumber;
    let isUnique = false;
    while (!isUnique) {
      bookingNumber = 'JR' + Math.floor(1000 + Math.random() * 9000);
      const existing = await Booking.findOne({ bookingNumber });
      if (!existing) isUnique = true;
    }

    const booking = new Booking({
      bookingNumber,
      ...(userId && { userId }),
      guestDetails: {
        name: guestDetails.name,
        phone: guestDetails.phone,
        email: guestDetails.email || ''
      },
      items: bookingItems,
      startDate: bookingItems[0].startDate,
      endDate: bookingItems[0].endDate,
      totalAmount,
      paymentMode: paymentMode || 'CASH'
    });

    const createdBooking = await booking.save();
    res.status(201).json(createdBooking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get unavailable date windows for a single product (Public)
// @route   GET /api/bookings/availability/:productId
// @access  Public
const getProductAvailability = async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const activeBookings = await Booking.find({
      bookingStatus: { $in: ACTIVE_STATUSES },
      'items.productId': product._id
    });

    const bookedRanges = [];
    activeBookings.forEach((b) => {
      b.items.forEach((item) => {
        if (item.productId.toString() === product._id.toString()) {
          bookedRanges.push({
            startDate: item.startDate,
            endDate: item.endDate,
            state: b.bookingStatus === 'PENDING' ? 'ON_HOLD' : 'BOOKED'
          });
        }
      });
    });

    res.json({
      quantity: product.quantity || 1,
      productStatus: product.status,
      bookedRanges
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get lightweight active booking summary across all products (Public)
// @route   GET /api/bookings/active-summary
// @access  Public
const getActiveBookingsSummary = async (req, res) => {
  try {
    const activeBookings = await Booking.find({
      bookingStatus: { $in: ACTIVE_STATUSES }
    }).select('bookingStatus items.productId items.startDate items.endDate');

    const summary = [];
    activeBookings.forEach((b) => {
      b.items.forEach((item) => {
        summary.push({
          productId: item.productId,
          startDate: item.startDate,
          endDate: item.endDate,
          state: b.bookingStatus === 'PENDING' ? 'ON_HOLD' : 'BOOKED'
        });
      });
    });

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in customer's booking history
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      $or: [
        { userId: req.user._id },
        { 'guestDetails.email': req.user.email }
      ]
    }).sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Track a booking by Booking ID and Phone Number
// @route   POST /api/bookings/track
// @access  Public
const trackBooking = async (req, res) => {
  try {
    const { bookingNumber, phone } = req.body;

    if (!bookingNumber || !phone) {
      return res.status(400).json({ message: 'Please enter both your Booking ID and Phone Number.' });
    }

    const booking = await Booking.findOne({
      bookingNumber: bookingNumber.trim().toUpperCase(),
      'guestDetails.phone': phone.trim()
    });

    if (!booking) {
      return res.status(404).json({ message: 'No booking found with that ID and phone number.' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update booking status (Approve, Reject, Return, Complete)
// @route   PUT /api/bookings/:id/status
// @access  Private/Admin
const updateBookingStatus = async (req, res) => {
  try {
    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { bookingStatus: req.body.status },
      { new: true }
    );

    if (!updatedBooking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json(updatedBooking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createBooking,
  getProductAvailability,
  getActiveBookingsSummary,
  getMyBookings,
  trackBooking,
  updateBookingStatus
};