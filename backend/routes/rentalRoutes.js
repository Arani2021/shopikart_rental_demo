const express = require('express');
const router = express.Router();
const RentalProduct = require('../models/rental');
const RentalBooking = require('../models/RentalBooking');
const { protect, admin } = require('../middleware/authMiddleware'); // ✅ Destructure koro

// @desc    Get all rental products with filters
// @route   GET /api/rentals/products
// @access  Public
router.get('/products', async (req, res) => {
  try {
    const { category, location, minPrice, maxPrice } = req.query;
    let query = {};
    
    if (category) query.category = category;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
    }
    
    const products = await RentalProduct.find(query)
      .populate('owner', 'name email')
      .sort('-createdAt');
    
    res.json(products);
  } catch (error) {
    console.error('Error fetching rental products:', error);
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get single rental product
// @route   GET /api/rentals/products/:id
// @access  Public
router.get('/products/:id', async (req, res) => {
  try {
    const product = await RentalProduct.findById(req.params.id)
      .populate('owner', 'name email phone');
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Error fetching rental product:', error);
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add rental product (Admin only)
// @route   POST /api/rentals/products
// @access  Private/Admin
router.post('/products', protect, admin, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      images,
      pricePerDay,
      location,
      specifications
    } = req.body;

    const product = new RentalProduct({
      title,
      description,
      category,
      images,
      pricePerDay,
      location,
      specifications,
      owner: req.user._id 
    });
    
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    console.error('Error creating rental product:', error);
    res.status(400).json({ message: error.message });
  }
});

// @desc    Update rental product
// @route   PUT /api/rentals/products/:id
// @access  Private/Admin
router.put('/products/:id', protect, admin, async (req, res) => {
  try {
    const product = await RentalProduct.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Update fields
    product.title = req.body.title || product.title;
    product.description = req.body.description || product.description;
    product.category = req.body.category || product.category;
    product.images = req.body.images || product.images;
    product.pricePerDay = req.body.pricePerDay || product.pricePerDay;
    product.location = req.body.location || product.location;
    product.availability = req.body.availability !== undefined ? req.body.availability : product.availability;
    product.specifications = req.body.specifications || product.specifications;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    console.error('Error updating rental product:', error);
    res.status(400).json({ message: error.message });
  }
});

// @desc    Delete rental product
// @route   DELETE /api/rentals/products/:id
// @access  Private/Admin
router.delete('/products/:id', protect, admin, async (req, res) => {
  try {
    const product = await RentalProduct.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await product.deleteOne();
    res.json({ message: 'Product removed successfully' });
  } catch (error) {
    console.error('Error deleting rental product:', error);
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create rental booking
// @route   POST /api/rentals/bookings
// @access  Private
router.post('/bookings', protect, async (req, res) => {
  try {
    const { productId, startDate, endDate, customerDetails } = req.body;
    
    const product = await RentalProduct.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    // Check availability for selected dates
    const existingBookings = await RentalBooking.find({
      product: productId,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        {
          startDate: { $lte: new Date(endDate) },
          endDate: { $gte: new Date(startDate) }
        }
      ]
    });
    
    if (existingBookings.length > 0) {
      return res.status(400).json({ 
        message: 'Product not available for selected dates. Please choose different dates.' 
      });
    }
    
    // Calculate total days and price
    const totalDays = Math.ceil(
      (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)
    );
    
    if (totalDays <= 0) {
      return res.status(400).json({ 
        message: 'End date must be after start date' 
      });
    }
    
    const totalPrice = totalDays * product.pricePerDay;
    
    const booking = new RentalBooking({
      product: productId,
      user: req.user._id, // ✅ req.user.id থেকে req.user._id
      startDate,
      endDate,
      totalDays,
      totalPrice,
      customerDetails
    });
    
    const createdBooking = await booking.save();
    res.status(201).json(createdBooking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get user's bookings
// @route   GET /api/rentals/bookings/my
// @access  Private
router.get('/bookings/my', protect, async (req, res) => {
  try {
    const bookings = await RentalBooking.find({ user: req.user._id }) 
      .populate('product')
      .sort('-createdAt');
    
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all bookings (Admin only)
// @route   GET /api/rentals/bookings
// @access  Private/Admin
router.get('/bookings', protect, admin, async (req, res) => {
  try {
    const bookings = await RentalBooking.find({})
      .populate('product')
      .populate('user', 'name email phone')
      .sort('-createdAt');
    
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching all bookings:', error);
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update booking status
// @route   PUT /api/rentals/bookings/:id
// @access  Private/Admin
router.put('/bookings/:id', protect, admin, async (req, res) => {
  try {
    const booking = await RentalBooking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Update status fields
    if (req.body.status) booking.status = req.body.status;
    if (req.body.paymentStatus) booking.paymentStatus = req.body.paymentStatus;

    const updatedBooking = await booking.save();
    res.json(updatedBooking);
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(400).json({ message: error.message });
  }
});

// @desc    Cancel booking
// @route   DELETE /api/rentals/bookings/:id
// @access  Private (User can cancel their own booking)
router.delete('/bookings/:id', protect, async (req, res) => {
  try {
    const booking = await RentalBooking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking or is admin
    if (booking.user.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    booking.status = 'cancelled';
    await booking.save();
    
    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;