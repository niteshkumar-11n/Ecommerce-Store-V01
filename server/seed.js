const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const Category = require('./models/Category');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

// Categories
const categories = [
  { name: 'Electronics', icon: '📱', description: 'Gadgets, devices and tech accessories' },
  { name: 'Fashion', icon: '👕', description: 'Clothing, shoes and apparel' },
  { name: 'Accessories', icon: '⌚', description: 'Watches, sunglasses and more' },
  { name: 'Home & Living', icon: '🏠', description: 'Home decor and furnishings' }
];

// Products with real Unsplash images
const products = [
  {
    name: 'Wireless Headphones',
    brand: 'SoundMax',
    description: 'Experience crystal-clear sound with these premium wireless headphones. Enjoy deep bass, active noise cancellation, 40-hour battery life, and a comfortable over-ear design.',
    specifications: 'Driver: 40mm | Bluetooth: 5.3 | Battery: 40hrs | ANC: Yes | Weight: 250g',
    price: 1999,
    discount: 20,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=500&h=500&fit=crop'
    ],
    category: 'Electronics',
    stock: 25,
    rating: 4.8,
    numReviews: 124,
    isFeatured: true,
    isTrending: true
  },
  {
    name: 'Smart Watch Pro',
    brand: 'TechFit',
    description: 'Stay connected with this feature-packed smart watch. Track fitness, receive notifications, monitor heart rate, blood oxygen, and sleep patterns from your wrist.',
    specifications: 'Display: 1.9" AMOLED | Battery: 7 days | Water: IP68 | Sensors: HR, SpO2, GPS',
    price: 2999,
    discount: 15,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1546868871-af0de0ae72be?w=500&h=500&fit=crop'
    ],
    category: 'Accessories',
    stock: 30,
    rating: 4.7,
    numReviews: 89,
    isFeatured: true,
    isTrending: false
  },
  {
    name: 'Gaming Laptop',
    brand: 'NovaTech',
    description: 'Dominate your games with this powerful laptop featuring a 15.6" 144Hz display, RTX graphics, 16GB RAM, and 512GB SSD. Built for performance.',
    specifications: 'CPU: Intel i7-13th | GPU: RTX 4060 | RAM: 16GB | Storage: 512GB NVMe | Display: 15.6" 144Hz',
    price: 54999,
    discount: 10,
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=500&h=500&fit=crop'
    ],
    category: 'Electronics',
    stock: 10,
    rating: 4.9,
    numReviews: 56,
    isFeatured: true,
    isTrending: true
  },
  {
    name: 'Classic Leather Jacket',
    brand: 'UrbanEdge',
    description: 'Elevate your style with this premium genuine leather jacket. Timeless design with slim fit, zippered pockets, and soft inner lining.',
    specifications: 'Material: Genuine Leather | Fit: Slim | Lining: Polyester | Pockets: 4 | Sizes: S-XXL',
    price: 3499,
    discount: 25,
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1520975954732-35dd22299614?w=500&h=500&fit=crop'
    ],
    category: 'Fashion',
    stock: 15,
    rating: 4.5,
    numReviews: 67,
    isFeatured: false,
    isTrending: true
  },
  {
    name: 'Running Sneakers',
    brand: 'SprintX',
    description: 'Lightweight, breathable running sneakers with responsive cushioning and superior grip. Designed for comfort during long runs and everyday wear.',
    specifications: 'Sole: Rubber | Upper: Mesh | Cushioning: EVA | Weight: 280g | Sizes: 6-12',
    price: 2499,
    discount: 30,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&h=500&fit=crop'
    ],
    category: 'Fashion',
    stock: 40,
    rating: 4.6,
    numReviews: 203,
    isFeatured: true,
    isTrending: true
  },
  {
    name: 'Bluetooth Speaker',
    brand: 'BassWave',
    description: 'Portable Bluetooth speaker with 360° surround sound, waterproof IPX7, and 20-hour battery. Take your music anywhere.',
    specifications: 'Power: 20W | Bluetooth: 5.0 | Battery: 20hrs | Waterproof: IPX7 | Weight: 540g',
    price: 1499,
    discount: 0,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1589003077984-894e133dabab?w=500&h=500&fit=crop'
    ],
    category: 'Electronics',
    stock: 35,
    rating: 4.4,
    numReviews: 145,
    isFeatured: false,
    isTrending: false
  },
  {
    name: 'Aviator Sunglasses',
    brand: 'ClassicShade',
    description: 'Classic aviator sunglasses with polarized UV400 lenses and lightweight titanium frame. Perfect blend of style and protection.',
    specifications: 'Lens: Polarized UV400 | Frame: Titanium | Weight: 28g | Style: Aviator',
    price: 899,
    discount: 10,
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&h=500&fit=crop'
    ],
    category: 'Accessories',
    stock: 50,
    rating: 4.3,
    numReviews: 178,
    isFeatured: false,
    isTrending: true
  },
  {
    name: 'Mechanical Keyboard',
    brand: 'KeyForce',
    description: 'Premium mechanical keyboard with RGB backlighting, Cherry MX switches, aluminum frame, and full N-key rollover for gamers and professionals.',
    specifications: 'Switches: Cherry MX Blue | Layout: Full-size | Backlight: RGB | Frame: Aluminum | Cable: USB-C',
    price: 3999,
    discount: 5,
    image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1595044426077-d36d9236d54a?w=500&h=500&fit=crop'
    ],
    category: 'Electronics',
    stock: 20,
    rating: 4.7,
    numReviews: 92,
    isFeatured: true,
    isTrending: false
  }
];

const seedDB = async () => {
  try {
    // Clear existing data
    await Product.deleteMany({});
    await Category.deleteMany({});
    console.log('Cleared products and categories');

    // Seed categories
    await Category.insertMany(categories);
    console.log('Categories seeded');

    // Seed products
    await Product.insertMany(products);
    console.log('Products seeded');

    // Create admin user if not exists
    const adminExists = await User.findOne({ email: 'admin@shopease.com' });
    if (!adminExists) {
      await User.create({
        name: 'Admin',
        email: 'admin@shopease.com',
        phone: '9876543210',
        password: 'admin123',
        role: 'admin'
      });
      console.log('Admin user created (admin@shopease.com / admin123)');
    } else {
      console.log('Admin user already exists');
    }

    console.log('\n✅ Database seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding:', error.message);
    process.exit(1);
  }
};

seedDB();
