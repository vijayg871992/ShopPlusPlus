const express = require('express');
const cors = require('cors');
const connectDB = require('./Database/DBConnection'); 
const userRoutes = require('./routes/user');
const productRoutes = require('./routes/productRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const purchaseRoutes = require('./routes/purchaseRoutes');  
const adminAuthRoutes = require('./routes/adminAuth');
const adminDashboardRoutes = require('./routes/adminDashboard');
const path = require('path');
const auth = require('./routes/auth');
const passport = require('./config/passport');
require('dotenv').config();
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json()); 
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
})); 

connectDB();

// Session middleware should be defined before routes
app.use(session({
  secret: process.env.SESSION_SECRET || '4A!b@C3d#E5f$G7h',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 60 * 1000 } 
}));

// Initialize Passport
app.use(passport.initialize());

// API routes - these must come BEFORE the static files and wildcard route
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/purchases', purchaseRoutes); 
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/auth', auth); 
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

// Static files and SPA fallback - these must come AFTER API routes
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Wildcard route for SPA routing - this must be LAST
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});