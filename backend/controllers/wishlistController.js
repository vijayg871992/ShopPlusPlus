const Wishlist = require('../models/Wishlist');
const Product = require('../models/BaseModel');
const CatProduct = require('../models/CatProduct');
const DogProduct = require('../models/DogProduct');
const FishProduct = require('../models/FishProduct');
const PetAccessory = require('../models/PetAccessory');
const PetHealth = require('../models/PetHealth');
const PetSupply = require('../models/PetSupply');

const findProductById = async (productId) => {
    try {
        // First try to find in unified products collection
        const product = await Product.findOne({ ProductID: productId });
        if (product) {
            return product;
        }
        
        // Fallback to old separate collections if they exist
        const fallbackProduct = await CatProduct.findOne({ ProductID: productId })
            || await DogProduct.findOne({ ProductID: productId })
            || await FishProduct.findOne({ ProductID: productId })
            || await PetAccessory.findOne({ ProductID: productId })
            || await PetHealth.findOne({ ProductID: productId })
            || await PetSupply.findOne({ ProductID: productId });
        
        return fallbackProduct;
    } catch (error) {
        console.error('Error finding product by ID:', error);
        return null;
    }
};


exports.addToWishlist = async (req, res) => {
    try {
        const { productId, productModel } = req.body;
        const userId = req.user._id;

        let wishlist = await Wishlist.findOne({ user: userId });
        if (!wishlist) {
            wishlist = new Wishlist({ user: userId, products: [] });
        }

        const product = await findProductById(productId);
        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }
        
        wishlist.products.push({ productId, productModel });
        await wishlist.save();

        res.status(200).json(wishlist);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.removeFromWishlist = async (req, res) => {
    try {
        const { productId } = req.body;
        const userId = req.user._id;

        let wishlist = await Wishlist.findOne({ user: userId });
        if (!wishlist) {
            return res.status(404).json({ msg: 'Wishlist not found' });
        }

        wishlist.products = wishlist.products.filter(item => item.productId.toString() !== productId);

        await wishlist.save();

        res.status(200).json(wishlist);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.getWishlist = async (req, res) => {
    console.log('WISHLIST DEBUG - Get wishlist request received');
    console.log('WISHLIST DEBUG - User ID:', req.user?.id);
    
    try {
        const userId = req.user._id;
        console.log('WISHLIST DEBUG - Searching for wishlist for user:', userId);
        const wishlist = await Wishlist.findOne({ user: userId });

        if (!wishlist) {
            console.log('WISHLIST DEBUG - Wishlist not found for user:', userId);
            return res.status(200).json({ user: userId, products: [] });
        }
        
        console.log('WISHLIST DEBUG - Wishlist found with', wishlist.products.length, 'items');

        const populatedProducts = await Promise.all(wishlist.products.map(async (item) => {
            const product = await findProductById(item.productId);
            return { ...item._doc, productDetails: product };
        }));

        res.status(200).json({ ...wishlist._doc, products: populatedProducts });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
