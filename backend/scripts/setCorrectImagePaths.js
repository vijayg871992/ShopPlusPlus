const mongoose = require('mongoose');
const DogProduct = require('../models/DogProduct');
const Review = require('../models/Review');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shopplusplus');
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
  }
};

// Main function to set correct image paths
const setCorrectImagePaths = async () => {
  try {
    await connectDB();
    
    // Based on the frontend code and nginx config, we need absolute paths from domain root
    // The nginx config serves /projects/ShopPlusPlus/assets/ at that exact path
    const correctImagePath = '/projects/ShopPlusPlus/assets/dogProducts.webp';
    
    // Update all dog product reviews - these will work with frontend's ${API_BASE_URL}${image} approach
    // Since reviews append the API_BASE_URL, we need a different approach for reviews
    // Let's set review images to use relative paths that work when combined with API base
    
    console.log('Setting review images to use direct absolute paths...');
    
    // For reviews, we'll modify the frontend approach by using absolute paths
    const reviewResult = await Review.updateMany(
      { productModel: 'DogProduct' },
      { $set: { images: [correctImagePath] }}
    );
    
    console.log(`Updated ${reviewResult.modifiedCount} dog product reviews`);
    
    // Update products to use the absolute path (like the product image display)
    const productResult = await DogProduct.updateMany(
      {},
      { $set: { Images: [correctImagePath] }}
    );
    
    console.log(`Updated ${productResult.modifiedCount} dog products`);
    
    console.log('\n✅ Successfully updated all image paths!');
    
    // Verify the updates
    const sampleReview = await Review.findOne({ productModel: 'DogProduct' });
    const sampleProduct = await DogProduct.findOne({});
    
    console.log('\n📊 Sample paths:');
    console.log(`  Review image: ${sampleReview.images[0]}`);
    console.log(`  Product image: ${sampleProduct.Images[0]}`);
    
    console.log('\n🌐 URLs that will be generated:');
    console.log(`  Product: https://vijayg.dev${sampleProduct.Images[0]}`);
    console.log(`  Review: https://vijayg.dev/shopplusplus/api${sampleReview.images[0]}`);
    
  } catch (error) {
    console.error('Error setting image paths:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

// Run the script
setCorrectImagePaths();