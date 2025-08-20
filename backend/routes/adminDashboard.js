const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { adminAuth } = require('../middleware/adminAuth');
const DogProduct = require('../models/DogProduct');
const CatProduct = require('../models/CatProduct');
const FishProduct = require('../models/FishProduct');
const PetAccessory = require('../models/PetAccessory');
const PetHealth = require('../models/PetHealth');
const PetSupply = require('../models/PetSupply');
const Review = require('../models/Review');
const User = require('../models/User');
const Order = require('../models/Order');
const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/products');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Dashboard stats
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const [
      totalUsers,
      totalReviews,
      totalOrders,
      dogProducts,
      catProducts,
      fishProducts,
      petAccessories,
      petHealth,
      petSupplies
    ] = await Promise.all([
      User.countDocuments(),
      Review.countDocuments(),
      Order.countDocuments(),
      DogProduct.countDocuments(),
      CatProduct.countDocuments(),
      FishProduct.countDocuments(),
      PetAccessory.countDocuments(),
      PetHealth.countDocuments(),
      PetSupply.countDocuments()
    ]);

    const totalProducts = dogProducts + catProducts + fishProducts + petAccessories + petHealth + petSupplies;

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalProducts,
        totalReviews,
        totalOrders,
        productBreakdown: {
          dogs: dogProducts,
          cats: catProducts,
          fish: fishProducts,
          accessories: petAccessories,
          health: petHealth,
          supplies: petSupplies
        }
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch dashboard stats' 
    });
  }
});

// Get all users with pagination
router.get('/users', adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    const searchQuery = search ? {
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    } : {};

    const [users, total] = await Promise.all([
      User.find(searchQuery)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(searchQuery)
    ]);

    res.json({
      success: true,
      users,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch users' 
    });
  }
});

// Get all products with pagination
router.get('/products', adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const category = req.query.category || '';
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    let Model;
    let searchQuery = {};

    if (search) {
      searchQuery = {
        $or: [
          { ProductName: { $regex: search, $options: 'i' } },
          { Brand: { $regex: search, $options: 'i' } },
          { SKU: { $regex: search, $options: 'i' } }
        ]
      };
    }

    let products = [];
    let total = 0;

    if (category === 'dogs' || !category) {
      const dogProducts = await DogProduct.find(searchQuery)
        .sort({ CreatedAt: -1 })
        .skip(category === 'dogs' ? skip : 0)
        .limit(category === 'dogs' ? limit : (category ? 0 : limit));
      products = products.concat(dogProducts);
      if (category === 'dogs') {
        total = await DogProduct.countDocuments(searchQuery);
      }
    }

    if (category === 'cats' || !category) {
      const catProducts = await CatProduct.find(searchQuery)
        .sort({ CreatedAt: -1 })
        .skip(category === 'cats' ? skip : 0)
        .limit(category === 'cats' ? limit : (category ? 0 : limit));
      products = products.concat(catProducts);
      if (category === 'cats') {
        total = await CatProduct.countDocuments(searchQuery);
      }
    }

    if (category === 'fish' || !category) {
      const fishProducts = await FishProduct.find(searchQuery)
        .sort({ CreatedAt: -1 })
        .skip(category === 'fish' ? skip : 0)
        .limit(category === 'fish' ? limit : (category ? 0 : limit));
      products = products.concat(fishProducts);
      if (category === 'fish') {
        total = await FishProduct.countDocuments(searchQuery);
      }
    }

    if (category === 'accessories' || !category) {
      const accessoryProducts = await PetAccessory.find(searchQuery)
        .sort({ CreatedAt: -1 })
        .skip(category === 'accessories' ? skip : 0)
        .limit(category === 'accessories' ? limit : (category ? 0 : limit));
      products = products.concat(accessoryProducts);
      if (category === 'accessories') {
        total = await PetAccessory.countDocuments(searchQuery);
      }
    }

    if (category === 'health' || !category) {
      const healthProducts = await PetHealth.find(searchQuery)
        .sort({ CreatedAt: -1 })
        .skip(category === 'health' ? skip : 0)
        .limit(category === 'health' ? limit : (category ? 0 : limit));
      products = products.concat(healthProducts);
      if (category === 'health') {
        total = await PetHealth.countDocuments(searchQuery);
      }
    }

    if (category === 'supplies' || !category) {
      const supplyProducts = await PetSupply.find(searchQuery)
        .sort({ CreatedAt: -1 })
        .skip(category === 'supplies' ? skip : 0)
        .limit(category === 'supplies' ? limit : (category ? 0 : limit));
      products = products.concat(supplyProducts);
      if (category === 'supplies') {
        total = await PetSupply.countDocuments(searchQuery);
      }
    }

    if (!category) {
      products.sort((a, b) => new Date(b.CreatedAt) - new Date(a.CreatedAt));
      products = products.slice(skip, skip + limit);
      total = await DogProduct.countDocuments(searchQuery) + 
             await CatProduct.countDocuments(searchQuery) + 
             await FishProduct.countDocuments(searchQuery) +
             await PetAccessory.countDocuments(searchQuery) +
             await PetHealth.countDocuments(searchQuery) +
             await PetSupply.countDocuments(searchQuery);
    }

    res.json({
      success: true,
      products,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch products' 
    });
  }
});

// Get all reviews with pagination
router.get('/reviews', adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    const searchQuery = search ? {
      $or: [
        { title: { $regex: search, $options: 'i' } },
        { userName: { $regex: search, $options: 'i' } },
        { productId: { $regex: search, $options: 'i' } }
      ]
    } : {};

    const [reviews, total] = await Promise.all([
      Review.find(searchQuery)
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'name email'),
      Review.countDocuments(searchQuery)
    ]);

    res.json({
      success: true,
      reviews,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch reviews' 
    });
  }
});

// Delete user
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    res.json({ 
      success: true, 
      message: 'User deleted successfully' 
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete user' 
    });
  }
});

// Delete review
router.delete('/reviews/:id', adminAuth, async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ 
        success: false, 
        message: 'Review not found' 
      });
    }
    res.json({ 
      success: true, 
      message: 'Review deleted successfully' 
    });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete review' 
    });
  }
});

// Get single product
router.get('/products/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    let product = null;

    // Try each model to find the product
    const models = [DogProduct, CatProduct, FishProduct, PetAccessory, PetHealth, PetSupply];
    for (const Model of models) {
      product = await Model.findById(id);
      if (product) break;
    }

    if (!product) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found' 
      });
    }

    res.json({ 
      success: true, 
      product 
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch product' 
    });
  }
});

// Update product
router.put('/products/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Find the product first to determine its model
    let product = null;
    let Model = null;
    const models = [
      { model: DogProduct, name: 'DogProduct' },
      { model: CatProduct, name: 'CatProduct' },
      { model: FishProduct, name: 'FishProduct' },
      { model: PetAccessory, name: 'PetAccessory' },
      { model: PetHealth, name: 'PetHealth' },
      { model: PetSupply, name: 'PetSupply' }
    ];

    for (const { model } of models) {
      product = await model.findById(id);
      if (product) {
        Model = model;
        break;
      }
    }

    if (!product) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found' 
      });
    }

    const updatedProduct = await Model.findByIdAndUpdate(
      id, 
      { ...updates, UpdatedAt: new Date() },
      { new: true, runValidators: true }
    );

    res.json({ 
      success: true, 
      message: 'Product updated successfully',
      product: updatedProduct 
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update product' 
    });
  }
});

// Get single review
router.get('/reviews/:id', adminAuth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id).populate('user', 'name email');
    if (!review) {
      return res.status(404).json({ 
        success: false, 
        message: 'Review not found' 
      });
    }
    res.json({ 
      success: true, 
      review 
    });
  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch review' 
    });
  }
});

// Update review
router.put('/reviews/:id', adminAuth, async (req, res) => {
  try {
    // First, get the existing review to preserve required fields
    const existingReview = await Review.findById(req.params.id);
    if (!existingReview) {
      return res.status(404).json({ 
        success: false, 
        message: 'Review not found' 
      });
    }

    // Extract only the fields we want to allow updating
    const allowedFields = {
      title: req.body.title,
      rating: req.body.rating,
      description: req.body.description || req.body.text, // Support both field names
      images: req.body.images,
      userName: req.body.userName,
      userEmail: req.body.userEmail,
      userContact: req.body.userContact,
      productId: req.body.productId,
      orderDate: req.body.orderDate,
      updatedAt: new Date()
    };

    // Remove undefined fields to avoid overwriting with undefined
    Object.keys(allowedFields).forEach(key => {
      if (allowedFields[key] === undefined) {
        delete allowedFields[key];
      }
    });

    // Update the review without overwriting required fields like 'user'
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { $set: allowedFields },
      { new: true, runValidators: true }
    );

    res.json({ 
      success: true, 
      message: 'Review updated successfully',
      review 
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update review',
      error: error.message 
    });
  }
});

// Image upload endpoint
router.post('/upload-image', adminAuth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file uploaded'
      });
    }

    // Construct the image URL that will be accessible via the frontend
    const imageUrl = `https://vijayg.dev/shopplusplus/api/uploads/products/${req.file.filename}`;

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      imageUrl: imageUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload image'
    });
  }
});

module.exports = router;