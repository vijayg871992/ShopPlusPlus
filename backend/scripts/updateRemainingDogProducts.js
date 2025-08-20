const mongoose = require('mongoose');
const DogProduct = require('../models/DogProduct');
const path = require('path');
const fs = require('fs');
const https = require('https');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shopplusplus', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
  }
};

// Download image from URL
const downloadImage = (url, filename) => {
  return new Promise((resolve, reject) => {
    const filepath = path.join(__dirname, '../uploads', filename);
    const file = fs.createWriteStream(filepath);
    
    https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve(`/uploads/${filename}`);
      });
    }).on('error', (err) => {
      fs.unlink(filepath, () => {});
      reject(err);
    });
  });
};

// Additional product images for remaining products
const additionalProductImages = {
  'Plush Squeaky Toy': [
    'https://images.unsplash.com/photo-1615266508008-e5527e8c02eb?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1601758124277-628aa9b50462?w=800&auto=format&fit=crop&q=80'
  ],
  'Interactive Squeaky Toy': [
    'https://images.unsplash.com/photo-1601758124927-5a47b8ae0848?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1535909788269-a9d0d36e4c9f?w=800&auto=format&fit=crop&q=80'
  ],
  'Winter Dog Coat': [
    'https://images.unsplash.com/photo-1612195583701-8e8438d5202e?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1576201499095-83f7f8feec93?w=800&auto=format&fit=crop&q=80'
  ],
  'Rainproof Dog Jacket': [
    'https://images.unsplash.com/photo-1605001607799-27fb2e556b29?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1611173622933-91942d394b04?w=800&auto=format&fit=crop&q=80'
  ],
  'Cute Dog Sweater': [
    'https://images.unsplash.com/photo-1545594892-57426c88e5e6?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1611003229186-f3553ad9a5a0?w=800&auto=format&fit=crop&q=80'
  ],
  'Knitted Dog Sweater': [
    'https://images.unsplash.com/photo-1581888227599-779811939961?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1612195583950-9105ccd8a620?w=800&auto=format&fit=crop&q=80'
  ],
  'Adjustable Dog Collar': [
    'https://images.unsplash.com/photo-1593134257569-52a3e4a00dea?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1611173622996-a7c080678fba?w=800&auto=format&fit=crop&q=80'
  ],
  'Leather Dog Collar': [
    'https://images.unsplash.com/photo-1611173623002-96e60cd0e1f5?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1611173623038-ce25d86777d1?w=800&auto=format&fit=crop&q=80'
  ],
  'Retractable Dog Leash': [
    'https://images.unsplash.com/photo-1503256207526-0d5d80fa2f47?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1548199569-3480eb1c6bd1?w=800&auto=format&fit=crop&q=80'
  ],
  'Reflective Dog Leash': [
    'https://images.unsplash.com/photo-1601758124096-1fd661873b95?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494947665470-20322015e3a8?w=800&auto=format&fit=crop&q=80'
  ]
};

// Main function to update remaining products
const updateRemainingDogProducts = async () => {
  try {
    await connectDB();
    
    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    // Get products that still have generic images
    const productsToUpdate = await DogProduct.find({
      Images: { $in: ['/shopplusplus/genricDogProducts.webp'] }
    });
    
    console.log(`Found ${productsToUpdate.length} products with generic images`);
    
    for (const product of productsToUpdate) {
      if (additionalProductImages[product.ProductName]) {
        console.log(`\nUpdating images for: ${product.ProductName}`);
        
        try {
          const imageUrls = additionalProductImages[product.ProductName];
          const localImages = [];
          
          for (let i = 0; i < imageUrls.length; i++) {
            const filename = `dog_${product.ProductID}_updated_${i}.jpg`;
            const localPath = await downloadImage(imageUrls[i], filename);
            localImages.push(localPath);
          }
          
          // Update product with new images
          product.Images = localImages;
          await product.save();
          console.log(`  ✓ Updated product images`);
        } catch (error) {
          console.error(`  ✗ Failed to update images: ${error.message}`);
          // Keep using the dogProducts.webp as fallback
          product.Images = ['/shopplusplus/dogProducts.webp'];
          await product.save();
        }
      }
    }
    
    // Final summary
    const allProducts = await DogProduct.find({});
    const productsWithGenericImages = await DogProduct.find({
      Images: { $in: ['/shopplusplus/genricDogProducts.webp'] }
    });
    
    console.log('\n✅ Update complete!');
    console.log(`\n📊 Final Summary:`);
    console.log(`  - Total dog products: ${allProducts.length}`);
    console.log(`  - Products with updated images: ${allProducts.length - productsWithGenericImages.length}`);
    console.log(`  - Products still using generic images: ${productsWithGenericImages.length}`);
    
  } catch (error) {
    console.error('Error updating dog products:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

// Run the script
updateRemainingDogProducts();