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

// Main function to update image paths
const updateImagePaths = async () => {
  try {
    await connectDB();
    
    const correctImagePath = '/projects/ShopPlusPlus/assets/dogProducts.webp';
    
    // Update all dog products
    const productResult = await DogProduct.updateMany(
      {},
      { $set: { Images: [correctImagePath] }}
    );
    
    console.log(`Updated ${productResult.modifiedCount} dog products`);
    
    // Update all dog product reviews
    const reviewResult = await Review.updateMany(
      { productModel: 'DogProduct' },
      { $set: { images: [correctImagePath] }}
    );
    
    console.log(`Updated ${reviewResult.modifiedCount} dog product reviews`);
    
    console.log('\n✅ Successfully updated all image paths!');
    
    // Verify the updates
    const sampleProduct = await DogProduct.findOne({});
    const sampleReview = await Review.findOne({ productModel: 'DogProduct' });
    
    console.log('\n📊 Sample data:');
    console.log(`  Product image: ${sampleProduct.Images[0]}`);
    console.log(`  Review image: ${sampleReview.images[0]}`);
    
  } catch (error) {
    console.error('Error updating image paths:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

// Run the script
updateImagePaths();