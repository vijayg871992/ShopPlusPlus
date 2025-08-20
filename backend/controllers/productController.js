/**
 * Product Controller
 * Handles CRUD operations for pet product management across multiple categories
 */
const ProductDetails = require('../models/BaseModel');
const DogProduct = require('../models/DogProduct');
const CatProduct = require('../models/CatProduct');
const FishProduct = require('../models/FishProduct');
const PetSupply = require('../models/PetSupply');
const PetHealth = require('../models/PetHealth');
const PetAccessory = require('../models/PetAccessory');

/**
 * Create a new product in the specified category
 * @param {Object} req - Express request object containing product data and category
 * @param {Object} res - Express response object
 */
const createProduct = async (req, res) => {
  try {
    const { category } = req.body;
    let product;

    switch (category) {
      case 'DogProduct':
        product = new DogProduct(req.body);
        break;
      case 'CatProduct':
        product = new CatProduct(req.body);
        break;
      case 'FishProduct':
        product = new FishProduct(req.body);
        break;
      case 'PetSupply':
        product = new PetSupply(req.body);
        break;
      case 'PetHealth':
        product = new PetHealth(req.body);
        break;
      case 'PetAccessory':
        product = new PetAccessory(req.body);
        break;
      default:
        return res.status(400).send('Invalid product category');
    }

    await product.save();
    res.status(201).send(product);
  } catch (error) {
    res.status(500).send(error);
  }
};

/**
 * Retrieve a specific product by ID
 * @param {Object} req - Express request object containing product ID in params
 * @param {Object} res - Express response object
 */
const getProduct = async (req, res) => {
  try {
    const product = await ProductDetails.findById(req.params.id);
    if (!product) {
      return res.status(404).send('Product not found');
    }
    res.send(product);
  } catch (error) {
    res.status(500).send(error);
  }
};

/**
 * Retrieve all products from a specific category
 * @param {Object} req - Express request object containing category in params
 * @param {Object} res - Express response object
 */
const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    let products;

    switch (category) {
      case 'DogProduct':
        products = await DogProduct.find({});
        break;
      case 'CatProduct':
        products = await CatProduct.find({});
        break;
      case 'FishProduct':
        products = await FishProduct.find({});
        break;
      case 'PetSupply':
        products = await PetSupply.find({});
        break;
      case 'PetHealth':
        products = await PetHealth.find({});
        break;
      case 'PetAccessory':
        products = await PetAccessory.find({});
        break;
      default:
        return res.status(400).send('Invalid product category');
    }

    res.send(products);
  } catch (error) {
    res.status(500).send(error);
  }
};

/**
 * Update an existing product
 * @param {Object} req - Express request object containing product ID and update data
 * @param {Object} res - Express response object
 */
const updateProduct = async (req, res) => {
  try {
    const product = await ProductDetails.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) {
      return res.status(404).send('Product not found');
    }
    res.send(product);
  } catch (error) {
    res.status(500).send(error);
  }
};

/**
 * Delete a product by ID
 * @param {Object} req - Express request object containing product ID in params
 * @param {Object} res - Express response object
 */
const deleteProduct = async (req, res) => {
  try {
    const product = await ProductDetails.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).send('Product not found');
    }
    res.send('Product deleted');
  } catch (error) {
    res.status(500).send(error);
  }
};

/**
 * Get product name suggestions for search autocomplete
 * @param {Object} req - Express request object containing search query
 * @param {Object} res - Express response object
 */
const getSearchSuggestions = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).send('Query parameter is missing');
    }

    const products = await ProductDetails.find({
      ProductName: { $regex: query, $options: 'i' } 
    }).limit(10).select('ProductName');

    const suggestions = products.map(product => product.ProductName);
    res.send(suggestions);
  } catch (error) {
    console.error('Error fetching search suggestions:', error);
    res.status(500).send('Internal Server Error');
  }
};



/**
 * Search for products by name with regex matching
 * @param {Object} req - Express request object containing search query
 * @param {Object} res - Express response object
 */
const getSearchResults = async (req, res) => {
  try {
    const { query } = req.query;
    const products = await ProductDetails.find({
      ProductName: { $regex: query, $options: 'i' }
    });

    res.send(products);
  } catch (error) {
    res.status(500).send(error);
  }
};

/**
 * Retrieve all products from all categories
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getAllProducts = async (req, res) => {
  try {
    const [dogProducts, catProducts, fishProducts, petSupplies, petHealth, petAccessories] = await Promise.all([
      DogProduct.find({}),
      CatProduct.find({}),
      FishProduct.find({}),
      PetSupply.find({}),
      PetHealth.find({}),
      PetAccessory.find({})
    ]);

    const allProducts = [
      ...dogProducts,
      ...catProducts,
      ...fishProducts,
      ...petSupplies,
      ...petHealth,
      ...petAccessories
    ];

    res.json(allProducts);
  } catch (error) {
    console.error('Error fetching all products:', error);
    res.status(500).json({ message: 'Error fetching products', error: error.message });
  }
};

module.exports = {
  createProduct,
  getProduct,
  getProductsByCategory,
  getAllProducts,
  updateProduct,
  deleteProduct,
  getSearchSuggestions,
  getSearchResults
};

