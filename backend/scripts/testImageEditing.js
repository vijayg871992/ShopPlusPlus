const axios = require('axios');

const BASE_URL = 'https://vijayg.dev/shopplusplus/api/admin';

const testImageEditing = async () => {
  try {
    console.log('🧪 Testing Image Editing Functionality...');
    
    // Login first
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });

    const token = loginResponse.data.token;
    const headers = { 'Authorization': `Bearer ${token}` };

    console.log('✅ Admin login successful!');

    // Get a sample product to test editing
    console.log('\n📦 Getting sample product...');
    const productsResponse = await axios.get(`${BASE_URL}/dashboard/products?page=1&limit=1`, { headers });
    
    if (productsResponse.data.products.length === 0) {
      console.log('❌ No products found to test with');
      return;
    }

    const product = productsResponse.data.products[0];
    console.log(`Found product: ${product.ProductName}`);
    console.log(`Current images:`, product.Images);

    // Test getting single product
    console.log('\n🔍 Testing single product retrieval...');
    const singleProductResponse = await axios.get(`${BASE_URL}/dashboard/products/${product._id}`, { headers });
    console.log(`Retrieved product: ${singleProductResponse.data.product.ProductName}`);

    // Test updating product images
    console.log('\n🖼️ Testing product image update...');
    const newImages = [
      'https://example.com/image1.jpg',
      'https://example.com/image2.jpg',
      'https://example.com/image3.jpg'
    ];

    const updateData = {
      ...product,
      Images: newImages,
      ProductName: product.ProductName + ' (Updated)'
    };

    const updateResponse = await axios.put(`${BASE_URL}/dashboard/products/${product._id}`, updateData, { headers });
    
    if (updateResponse.data.success) {
      console.log('✅ Product updated successfully!');
      console.log('New images:', updateResponse.data.product.Images);
      console.log('New name:', updateResponse.data.product.ProductName);
    } else {
      console.log('❌ Failed to update product');
    }

    // Restore original data
    console.log('\n↩️ Restoring original product data...');
    await axios.put(`${BASE_URL}/dashboard/products/${product._id}`, product, { headers });
    console.log('✅ Product restored to original state');

    console.log('\n✅ Image editing functionality tested successfully!');

  } catch (error) {
    if (error.response) {
      console.log('❌ API Error:', error.response.data.message || error.response.data);
    } else {
      console.log('❌ Network Error:', error.message);
    }
  }
};

testImageEditing();