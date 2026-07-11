# ShopEase - Full Stack E-Commerce Platform 🛍️

A production-grade full-stack e-commerce web application built with the MERN Stack (MongoDB, Express.js, Node.js) and a vanilla HTML/CSS/JS frontend with Bootstrap 5.

## 🚀 Features

### Customer Features
- **Home Page**: Hero banner, categories, featured/trending/latest products, newsletter
- **Product Listing**: Search, filter by category/price, sort, pagination
- **Product Detail**: Image gallery with zoom, reviews, specifications, related products
- **Shopping Cart**: Quantity controls, coupon codes (SHOP10, SAVE20, FIRST50), GST, delivery charges
- **Checkout**: Shipping address, payment methods (COD/UPI/Card), order summary
- **Authentication**: Register, login, password toggle, form validation
- **User Dashboard**: Profile management, order history, wishlist, change password

### Admin Features
- **Dashboard**: Total products, orders, users, revenue stats
- **Product Management**: Add/delete products with image upload
- **Order Management**: View all orders, update status (Pending → Processing → Shipped → Delivered)
- **User Management**: View users, block/unblock, delete users

## 🛠️ Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Bootstrap 5, Vanilla JS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcrypt |
| Upload | Multer |

## 📁 Project Structure
```
Ecommerce-Store/
├── client/
│   ├── css/ (style.css, auth.css, product.css, cart.css, dashboard.css)
│   ├── js/ (auth.js, index.js, products.js, product.js, cart.js, checkout.js, dashboard.js)
│   ├── index.html, products.html, product.html, cart.html
│   ├── checkout.html, login.html, register.html
│   ├── profile.html, wishlist.html
├── server/
│   ├── config/db.js
│   ├── middleware/ (authMiddleware.js, adminMiddleware.js)
│   ├── models/ (User, Product, Order, Category, Review, Wishlist, Cart)
│   ├── routes/ (auth, products, orders, users, wishlist, cart)
│   ├── uploads/products/
│   ├── utils/generateToken.js
│   ├── server.js, seed.js, .env
```

## 🚀 Setup & Run

1. **Install dependencies**:
   ```bash
   cd server && npm install
   ```

2. **Seed the database**:
   ```bash
   npm run seed
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

4. **Open in browser**: http://localhost:5000

## 👤 Default Admin
- Email: `admin@shopease.com`
- Password: `admin123`

## 📡 API Routes
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/profile | Get profile |
| PUT | /api/auth/profile | Update profile |
| PUT | /api/auth/password | Change password |
| GET | /api/products | Get all products |
| GET | /api/products/:id | Get product by ID |
| POST | /api/products | Add product (Admin) |
| PUT | /api/products/:id | Update product (Admin) |
| DELETE | /api/products/:id | Delete product (Admin) |
| POST | /api/products/:id/reviews | Add review |
| POST | /api/orders | Create order |
| GET | /api/orders/myorders | Get my orders |
| GET | /api/orders | Get all orders (Admin) |
| PUT | /api/orders/:id | Update order status (Admin) |
| GET/POST/DELETE | /api/wishlist | Wishlist CRUD |
| GET/POST/DELETE | /api/cart | Cart CRUD |
| GET/DELETE/PUT | /api/users | User management (Admin) |

## 🎨 Design
- Premium dark theme with glassmorphism
- Gradient accents and micro-animations
- Responsive design (mobile-first)
- Bootstrap Icons
- Skeleton loaders and toast notifications
