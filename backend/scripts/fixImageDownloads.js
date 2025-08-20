const mongoose = require('mongoose');
const DogProduct = require('../models/DogProduct');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);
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

// Download image using wget
const downloadImageWithWget = async (url, filepath) => {
  try {
    await execAsync(`wget -O "${filepath}" "${url}"`);
    return true;
  } catch (error) {
    console.error(`Failed to download ${url}: ${error.message}`);
    return false;
  }
};

// Use local fallback images
const createFallbackImages = () => {
  const uploadsDir = path.join(__dirname, '../uploads');
  const fallbackImages = [
    '/shopplusplus/dogProducts.webp',
    '/shopplusplus/genricDogProducts.webp'
  ];
  return fallbackImages;
};

// Main function to fix image downloads
const fixImageDownloads = async () => {
  try {
    await connectDB();
    
    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    // Get all dog products
    const dogProducts = await DogProduct.find({});
    console.log(`Found ${dogProducts.length} dog products`);
    
    // Instead of downloading from external sources, let's use local fallback images
    // and update the database to use existing images
    
    for (const product of dogProducts) {
      console.log(`\nProcessing: ${product.ProductName}`);
      
      // Set fallback images - use the existing local images
      const fallbackImages = createFallbackImages();
      
      // Update product with fallback images
      product.Images = fallbackImages;
      await product.save();
      console.log(`  ✓ Updated with fallback images`);
    }
    
    console.log('\n✅ Successfully updated all dog products with fallback images!');
    
    // Summary
    const totalProducts = dogProducts.length;
    console.log(`\n📊 Summary:`);
    console.log(`  - Total dog products: ${totalProducts}`);
    console.log(`  - All products now using local fallback images`);
    
  } catch (error) {
    console.error('Error fixing image downloads:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

// Run the script
fixImageDownloads();