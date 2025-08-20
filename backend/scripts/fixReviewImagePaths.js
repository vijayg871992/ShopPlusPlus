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

// Main function to fix image paths
const fixImagePaths = async () => {
  try {
    await connectDB();
    
    // The correct path that works with the current nginx setup and frontend code
    // Frontend uses: `${API_BASE_URL}${image}` where API_BASE_URL is like 'https://vijayg.dev/shopplusplus/api'
    // So we need images to be relative paths that when combined will work
    // Since nginx serves /projects/ShopPlusPlus/assets/, we need a path that works from /shopplusplus/api/
    const correctImagePath = '/../projects/ShopPlusPlus/assets/dogProducts.webp';
    
    // Update all dog product reviews
    const reviewResult = await Review.updateMany(
      { productModel: 'DogProduct' },
      { $set: { images: [correctImagePath] }}
    );
    
    console.log(`Updated ${reviewResult.modifiedCount} dog product reviews`);
    
    // Also update product images to use the same path
    const productResult = await DogProduct.updateMany(
      {},
      { $set: { Images: [correctImagePath] }}
    );
    
    console.log(`Updated ${productResult.modifiedCount} dog products`);
    
    console.log('\n✅ Successfully updated all image paths!');
    
    // Verify the updates
    const sampleReview = await Review.findOne({ productModel: 'DogProduct' });
    console.log('\n📊 Sample review image path:');
    console.log(`  ${sampleReview.images[0]}`);
    
    console.log('\n🌐 When frontend combines API_BASE_URL + image path:');
    console.log('  https://vijayg.dev/shopplusplus/api' + correctImagePath);
    console.log('  = https://vijayg.dev/projects/ShopPlusPlus/assets/dogProducts.webp');
    
  } catch (error) {
    console.error('Error fixing image paths:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

// Run the script
fixImagePaths();