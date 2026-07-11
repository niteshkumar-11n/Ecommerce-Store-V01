const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/wishlist
// @desc    Get user's wishlist
router.get('/', protect, async (req, res) => {
  try {
    const wishlist = await Wishlist.find({ user: req.user._id })
      .populate('product')
      .sort({ createdAt: -1 });
    res.json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/wishlist
// @desc    Add to wishlist
router.post('/', protect, async (req, res) => {
  try {
    const { productId } = req.body;

    const existing = await Wishlist.findOne({ user: req.user._id, product: productId });
    if (existing) return res.status(400).json({ message: 'Already in wishlist' });

    const item = await Wishlist.create({ user: req.user._id, product: productId });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/wishlist/:id
// @desc    Remove from wishlist
router.delete('/:id', protect, async (req, res) => {
  try {
    await Wishlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
