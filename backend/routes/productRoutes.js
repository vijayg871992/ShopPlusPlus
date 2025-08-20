/**
 * Product Routes
 * Defines REST API endpoints for product management operations
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const productController = require('../controllers/productController');
const { getSearchSuggestions } = require('../controllers/productController');
const { getSearchResults } = require('../controllers/productController');

// Public routes
router.get('/', productController.getAllProducts);
router.get('/search', getSearchResults);
router.get('/suggestions', getSearchSuggestions);
router.get('/:id', productController.getProduct);
router.get('/category/:category', productController.getProductsByCategory);

// Protected routes (require authentication)
router.post('/create', auth, productController.createProduct);
router.put('/:id', auth, productController.updateProduct);
router.delete('/:id', auth, productController.deleteProduct);


module.exports = router;
