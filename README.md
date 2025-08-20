# ShopPlusPlus — Modern E-Commerce Platform for Pet Products

A full-stack e-commerce system with cart, wishlist, order management, and reviews, built using React, Node.js, Express, and MongoDB. Features JWT + Google OAuth authentication, mobile-friendly UI, and an admin dashboard for product/order management. Deployed at [vijayg.dev/shopplusplus](https://vijayg.dev/shopplusplus).

## 🎯 Live Demo

- 🌐 **Production URL**: [https://vijayg.dev/shopplusplus](https://vijayg.dev/shopplusplus)
- 👤 **Demo Access**: Use Demo Login button (auto-seeded, resets nightly)
- 🛒 **Features**: Product browsing, cart management, order tracking, reviews
- 🔧 **API Endpoint**: `https://vijayg.dev/shopplusplus/api`

### Quick API Test
```bash
# Test health endpoint
curl https://vijayg.dev/shopplusplus/api/health

# Get all products
curl https://vijayg.dev/shopplusplus/api/products

# Get products by category
curl https://vijayg.dev/shopplusplus/api/products?category=cats
```

### Demo Features
- **Niche E-commerce Specialization**: Pet supplies domain expertise
- **Guest Checkout Supported**: No mandatory login required
- **6+ Product Categories**: Curated pet-specific inventory
- **Full Shopping Experience**: Cart, wishlist, and checkout flow
- **Review System**: Customer feedback with admin responses
- **Order Management**: Complete order tracking lifecycle

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Security Implementation](#security-implementation)
- [Installation & Setup](#installation--setup)
- [Production Deployment](#production-deployment)
- [Areas for Improvement](#areas-for-improvement)

## Overview

ShopPlusPlus is a comprehensive e-commerce solution designed for modern online retail, specializing in pet products with features that demonstrate enterprise-grade e-commerce capabilities.

### Key Features

- **Product Management**: 6+ categories with specialized pet products
- **Shopping Experience**: Cart, wishlist, and quick view functionality
- **Order Processing**: Complete checkout flow with order tracking
- **Review System**: Customer reviews with ratings and media uploads
- **Authentication**: JWT-based auth with Google OAuth integration
- **Search & Filter**: Advanced product search with multiple filters
- **Admin Dashboard**: Product, order, and user management
- **Email Notifications**: Order confirmations and status updates
- **Responsive Design**: Mobile-first approach with React
- **SEO Foundation**: Meta tags and structured data for product pages

### Product Categories

| Category | Description | Products |
|----------|------------|----------|
| Cats | Cat food, toys, accessories | 20+ items |
| Dogs | Dog food, treats, grooming | 25+ items |
| Fish | Aquarium supplies, food | 15+ items |
| Pet Accessories | Collars, leashes, beds | 30+ items |
| Health | Medications, supplements | 20+ items |
| Supplies | General pet supplies | 25+ items |

### Technical Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Frontend | React | 18.3.1 |
| Backend | Node.js + Express | Latest |
| Database | MongoDB + Mongoose | 7.0+ |
| Authentication | JWT + Passport.js | Latest |
| Styling | CSS3 + React Icons | Latest |
| Build Tool | Create React App | 5.0.1* |
| Email Service | Nodemailer | Latest |
| Process Management | PM2 | Latest |

***Note: Built originally with CRA before migration to Vite in newer projects (TodoAppPro, Warehouse systems).***

## Architecture

### High-Level Design

```
┌─────────────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                             │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │   Product   │  │  Shopping   │  │   Checkout  │  │   Admin   │ │
│  │   Catalog   │  │    Cart     │  │    Flow     │  │ Dashboard │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                │
                         ┌──────┴──────┐
                         │   Nginx     │
                         │   Proxy     │
                         └──────┬──────┘
                                │
┌─────────────────────────────────────────────────────────────────────┐
│                         API LAYER                                   │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │   Product   │  │    Cart     │  │    Order    │  │   Review  │ │
│  │     API     │  │     API     │  │     API     │  │    API    │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────────────┐
│                      BUSINESS LOGIC                                 │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │  Inventory  │  │   Pricing   │  │   Payment   │  │   Email   │ │
│  │  Management │  │   Engine    │  │  Processing │  │  Service  │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────────────┐
│                       DATABASE LAYER                                │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │  Products   │  │    Users    │  │   Orders    │  │  Reviews  │ │
│  │ Collection  │  │ Collection  │  │ Collection  │  │Collection │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘ │
│                         MongoDB Database                            │
└─────────────────────────────────────────────────────────────────────┘
```

### E-Commerce Flow

```
Browse Products → Add to Cart → Checkout → Payment → Order Confirmation
       ↓              ↓            ↓          ↓            ↓
   Wishlist      Update Qty    Address    Process    Email Receipt
       ↓              ↓            ↓          ↓            ↓
    Reviews      Remove Item   Shipping   Track      Order History
```

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

#### Google OAuth
```http
GET /api/auth/google
```

### Product Endpoints

#### Get All Products
```http
GET /api/products
Query Parameters: 
  - category: cats|dogs|fish|accessories|health|supplies
  - minPrice: number
  - maxPrice: number
  - search: string
  - sort: price_asc|price_desc|name|rating
```

#### Get Product Details
```http
GET /api/products/:id
```

#### Search Products
```http
GET /api/products/search
Query Parameters:
  - q: search query
  - category: product category
```

### Cart Endpoints

#### Get Cart
```http
GET /api/cart
Authorization: Bearer <token>
```

#### Add to Cart
```http
POST /api/cart/add
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "product_id",
  "quantity": 2
}
```

#### Update Cart Item
```http
PUT /api/cart/update/:itemId
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 3
}
```

#### Remove from Cart
```http
DELETE /api/cart/remove/:itemId
Authorization: Bearer <token>
```

### Order Endpoints

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "productId": "product_id",
      "quantity": 2,
      "price": 29.99
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001",
    "country": "India"
  },
  "paymentMethod": "card"
}
```

#### Get User Orders
```http
GET /api/orders/my-orders
Authorization: Bearer <token>
```

#### Get Order Details
```http
GET /api/orders/:orderId
Authorization: Bearer <token>
```

### Review Endpoints

#### Add Product Review
```http
POST /api/products/:productId/reviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5,
  "comment": "Excellent product! My cat loves it.",
  "images": ["image_url1", "image_url2"]
}
```

#### Get Product Reviews
```http
GET /api/products/:productId/reviews
```

### Wishlist Endpoints

#### Add to Wishlist
```http
POST /api/wishlist/add
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "product_id"
}
```

#### Get Wishlist
```http
GET /api/wishlist
Authorization: Bearer <token>
```

## Database Schema

### Products Schema (MongoDB)
```javascript
{
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['cats', 'dogs', 'fish', 'accessories', 'health', 'supplies'],
    required: true 
  },
  price: { type: Number, required: true },
  discountPrice: Number,
  description: String,
  images: [String],
  stock: { type: Number, default: 0 },
  ratings: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  features: [String],
  specifications: Object,
  brand: String,
  tags: [String],
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### Users Schema
```javascript
{
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: String, // Hashed with bcrypt
  googleId: String,
  avatar: String,
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  addresses: [{
    type: { type: String, enum: ['shipping', 'billing'] },
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    isDefault: Boolean
  }],
  wishlist: [{ type: ObjectId, ref: 'Product' }],
  cart: [{
    product: { type: ObjectId, ref: 'Product' },
    quantity: Number,
    addedAt: Date
  }],
  createdAt: { type: Date, default: Date.now }
}
```

### Orders Schema
```javascript
{
  orderId: { type: String, unique: true },
  user: { type: ObjectId, ref: 'User' },
  items: [{
    product: { type: ObjectId, ref: 'Product' },
    quantity: Number,
    price: Number,
    subtotal: Number
  }],
  totalAmount: Number,
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  paymentMethod: String,
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  invoiceNumber: String,
  trackingNumber: String,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### Reviews Schema
```javascript
{
  product: { type: ObjectId, ref: 'Product', required: true },
  user: { type: ObjectId, ref: 'User', required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: String,
  images: [String],
  helpful: { type: Number, default: 0 },
  verified: { type: Boolean, default: false },
  reply: String, // Admin response
  reportCount: { type: Number, default: 0 }, // Abuse handling
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

## Security Implementation

### Authentication Security
- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure token generation and validation
- **Google OAuth**: OAuth 2.0 implementation
- **Session Management**: Secure cookie handling

### Data Protection
- **Input Validation**: Mongoose schema validation
- **NoSQL Injection Prevention**: Input sanitization
- **XSS Protection**: React's built-in protection
- **CORS Configuration**: Restricted origins
- **Rate Limiting**: API endpoint protection

### Payment Security
- **Planned Integration**: Razorpay/Stripe integration (currently checkout flow is mock)
- **Secure Checkout**: HTTPS enforcement ready for payment gateway
- **Data Encryption**: Sensitive data encryption
- **Audit Logging**: Transaction tracking framework in place

## Installation & Setup

### Prerequisites
- Node.js 16.0 or higher
- MongoDB 5.0 or higher
- npm or yarn package manager

### Local Development Setup

1. **Clone Repository**
```bash
git clone <repository-url>
cd ShopPlusPlus
```

2. **Install Dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. **MongoDB Setup**
```bash
# Start MongoDB service
mongod --dbpath /data/db

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

4. **Environment Configuration**

Backend `.env`:
```env
# Server
PORT=8004
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://127.0.0.1:27017/shopplusplus

# JWT
JWT_SECRET=your_jwt_secret_key

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:8004/auth/google/callback

# Email
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Frontend URL
CLIENT_URL=http://localhost:3000
```

5. **Seed Sample Data**
```bash
cd backend
npm run seed
```

6. **Run Development Servers**
```bash
# Backend
cd backend
npm run dev

# Frontend (new terminal)
cd frontend
npm start
```

## Production Deployment

### PM2 Configuration
```javascript
module.exports = {
  apps: [{
    name: 'shopplusplus-backend',
    script: 'server.js',
    cwd: '/var/www/vijayg.dev/projects/ShopPlusPlus/backend',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 8004,
      MONGODB_URI: 'mongodb://127.0.0.1:27017/shopplusplus'
    }
  }]
};
```

### Nginx Configuration
```nginx
# SPA routing fix
location /shopplusplus/ {
    alias /var/www/vijayg.dev/projects/ShopPlusPlus/frontend-dist/;
    try_files $uri $uri/ /index.html;
}

location /shopplusplus/api/ {
    proxy_pass http://127.0.0.1:8004/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_cache_bypass $http_upgrade;
}

# Static files
location /shopplusplus/uploads/ {
    alias /var/www/vijayg.dev/projects/ShopPlusPlus/backend/uploads/;
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

### Build & Deploy Commands
```bash
# Build frontend with environment variables
cd frontend
REACT_APP_API_BASE_URL=https://vijayg.dev/shopplusplus/api \
PUBLIC_URL=/shopplusplus \
npm run build

# Copy to production directory (build folder from CRA)
cp -r build/* ../frontend-dist/

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
```

## Areas for Improvement

### Planned Features
- **Mobile Apps**: Native iOS and Android applications
- **Payment Gateway**: Integrate Razorpay/Stripe
- **Real-time Chat**: Customer support chat
- **AI Recommendations**: Personalized product suggestions
- **Inventory Management**: Advanced stock tracking
- **Multi-vendor Support**: Marketplace functionality
- **Subscription Service**: Pet supply subscriptions
- **Loyalty Program**: Points and rewards system

### Technical Enhancements
- **TypeScript Migration**: Type safety improvements
- **GraphQL API**: Flexible data fetching
- **Redis Caching**: Performance optimization
- **Elasticsearch**: Advanced product search
- **Image CDN**: Cloudinary integration
- **PWA Features**: Offline functionality
- **WebSocket**: Real-time notifications
- **Microservices**: Service decomposition

### Business Features
- **Analytics Dashboard**: Sales and customer insights
- **Marketing Tools**: Email campaigns, discounts
- **Advanced SEO**: Sitemaps, schema markup, social sharing
- **Social Commerce**: Instagram/Facebook integration
- **Affiliate Program**: Partner commissions
- **Gift Cards**: Digital gift certificates
- **Product Bundles**: Package deals
- **Auto-reorder**: Scheduled deliveries

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

### Development Standards
- Follow ESLint configuration
- Write unit tests for new features
- Update documentation
- Ensure all tests pass
- Follow semantic versioning

## 📄 License

MIT License - Free to use, modify, and distribute.

## 🏷️ Keywords & Tags

`#ecommerce` `#shopping-cart` `#pet-products` `#nodejs` `#express` `#mongodb` `#react` `#jwt` `#oauth` `#mongoose` `#fullstack` `#production-ready` `#online-store`

---

**⭐ Star this repository if you found it helpful!**