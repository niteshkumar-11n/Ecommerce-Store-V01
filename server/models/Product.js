const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Product name is required'], trim: true },
  brand: { type: String, default: 'Generic' },
  category: { type: String, required: [true, 'Category is required'] },
  price: { type: Number, required: [true, 'Price is required'], default: 0 },
  discount: { type: Number, default: 0, min: 0, max: 100 },
  stock: { type: Number, required: true, default: 0 },
  description: { type: String, required: [true, 'Description is required'] },
  specifications: { type: String, default: '' },
  images: [{ type: String }],
  image: { type: String, default: '' },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false }
}, { timestamps: true });

// Virtual for discounted price
productSchema.virtual('discountedPrice').get(function () {
  return Math.round(this.price - (this.price * this.discount / 100));
});

// Ensure virtuals are included in JSON
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
