const Review = require('../models/Review');
const Product = require('../models/BaseModel');
const CatProduct = require('../models/CatProduct');
const DogProduct = require('../models/DogProduct');
const FishProduct = require('../models/FishProduct');
const PetAccessory = require('../models/PetAccessory');
const PetHealth = require('../models/PetHealth');
const PetSupply = require('../models/PetSupply');
const User = require('../models/User');
const Order = require('../models/Order');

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

exports.addReview = async (req, res) => {
    try {
        const { productId, title, description, rating } = req.body;
        const userId = req.user._id;

        if (!productId || !title || !description || !rating) {
            return res.status(400).json({ msg: 'Please provide all required fields' });
        }

        const product = await findProductById(productId);
        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }

        const existingReview = await Review.findOne({ user: userId, productId });
        if (existingReview) {
            return res.status(400).json({ msg: 'You have already reviewed this product.' });
        }

        const user = await User.findById(userId);
        const order = await Order.findOne({ user: userId, 'items.productId': product._id });

        if (!order) {
            return res.status(400).json({ msg: 'You need to purchase the product before reviewing.' });
        }

        // Limit to only 1 image
        const images = req.files && req.files['images'] && req.files['images'].length > 0
            ? [`https://vijayg.dev/shopplusplus/api/uploads/${req.files['images'][0].filename}`]
            : [];


        const review = new Review({
            user: user._id,
            productId: product.ProductID,
            productModel: product.constructor.modelName,
            title,
            description,
            rating,
            images,
            userName: user.name,
            userEmail: user.email,
            userContact: user.mobile,
            orderDate: order.orderDate
        });

        await review.save();

        res.status(201).json(review);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.getReviewsByProduct = async (req, res) => {
    try {
        const productId = req.params.productId;

        const reviews = await Review.find({ productId })
            .populate('user', 'name email');

        res.status(200).json(reviews);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.getReviewsByUser = async (req, res) => {
    console.log('REVIEWS DEBUG - Get user reviews request received');
    console.log('REVIEWS DEBUG - User ID:', req.user?._id);
    
    try {
        const userId = req.user._id;

        console.log('REVIEWS DEBUG - Searching for reviews for user:', userId);
        const reviews = await Review.find({ user: userId }).lean();

        const reviewsWithProductDetails = await Promise.all(reviews.map(async (review) => {
            const product = await findProductById(review.productId);
            
            if (product) {
                return {
                    ...review,
                    productName: product.ProductName,
                    productPrice: product.Price,
                    product_Id: product._id,
                };
            } else {
                return {
                    ...review,
                    productName: 'Unknown Product',
                    productPrice: 'N/A',
                    productDbId: null,
                };
            }
        }));

        console.log('REVIEWS DEBUG - Found', reviewsWithProductDetails.length, 'reviews for user');
        res.status(200).json(reviewsWithProductDetails);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.updateReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { title, description, rating, images } = req.body;
        const userId = req.user._id;

        console.log('UPDATE REVIEW - Review ID:', reviewId);
        console.log('UPDATE REVIEW - User ID:', userId);
        
        // Find the review and ensure it belongs to the current user
        const review = await Review.findOne({ _id: reviewId, user: userId });
        
        if (!review) {
            return res.status(404).json({ msg: 'Review not found or not authorized' });
        }

        // Update the review
        const updatedReview = await Review.findByIdAndUpdate(
            reviewId,
            {
                title: title || review.title,
                description: description || review.description,
                rating: rating || review.rating,
                images: images || review.images,
                updatedAt: new Date()
            },
            { new: true }
        );

        res.status(200).json(updatedReview);
    } catch (err) {
        console.error('Update review error:', err.message);
        res.status(500).send('Server Error');
    }
};

exports.deleteReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const userId = req.user._id;

        console.log('DELETE REVIEW - Review ID:', reviewId);
        console.log('DELETE REVIEW - User ID:', userId);
        
        // Find the review and ensure it belongs to the current user
        const review = await Review.findOne({ _id: reviewId, user: userId });
        
        if (!review) {
            return res.status(404).json({ msg: 'Review not found or not authorized' });
        }

        // Delete the review
        await Review.findByIdAndDelete(reviewId);

        res.status(200).json({ msg: 'Review deleted successfully' });
    } catch (err) {
        console.error('Delete review error:', err.message);
        res.status(500).send('Server Error');
    }
};

exports.uploadImage = async (req, res) => {
    try {
        const userId = req.user._id;
        console.log('IMAGE UPLOAD - User ID:', userId);
        
        if (!req.file) {
            return res.status(400).json({ 
                success: false, 
                message: 'No image file provided' 
            });
        }

        // Create the full URL for the uploaded image
        const imageUrl = `https://vijayg.dev/shopplusplus/api/uploads/${req.file.filename}`;
        
        console.log('IMAGE UPLOAD - Successfully uploaded:', imageUrl);
        
        res.status(200).json({ 
            success: true, 
            imageUrl: imageUrl,
            message: 'Image uploaded successfully'
        });
    } catch (err) {
        console.error('Upload image error:', err.message);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during image upload' 
        });
    }
};
