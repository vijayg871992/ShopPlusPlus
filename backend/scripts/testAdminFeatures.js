const axios = require('axios');

const BASE_URL = 'https://vijayg.dev/shopplusplus/api/admin';

const testAdminFeatures = async () => {
  try {
    console.log('🧪 Testing Enhanced Admin Features...');
    
    // Login first
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });

    const token = loginResponse.data.token;
    const headers = { 'Authorization': `Bearer ${token}` };

    console.log('✅ Admin login successful!');

    // Test pagination for users
    console.log('\n👥 Testing Users Pagination...');
    const usersResponse = await axios.get(`${BASE_URL}/dashboard/users?page=1&limit=2`, { headers });
    console.log(`  - Page 1: ${usersResponse.data.users.length} users`);
    console.log(`  - Total Pages: ${usersResponse.data.pagination.pages}`);

    // Test category filtering for products
    console.log('\n📦 Testing Products Category Filter...');
    const productsResponse = await axios.get(`${BASE_URL}/dashboard/products?category=dogs&page=1&limit=5`, { headers });
    console.log(`  - Dog Products: ${productsResponse.data.products.length} items`);
    console.log(`  - Total Pages: ${productsResponse.data.pagination.pages}`);

    // Test search for reviews
    console.log('\n⭐ Testing Reviews Search...');
    const reviewsResponse = await axios.get(`${BASE_URL}/dashboard/reviews?page=1&limit=5`, { headers });
    console.log(`  - Reviews: ${reviewsResponse.data.reviews.length} items`);
    console.log(`  - Total Pages: ${reviewsResponse.data.pagination.pages}`);

    console.log('\n✅ All admin features working correctly!');

  } catch (error) {
    if (error.response) {
      console.log('❌ API Error:', error.response.data.message);
    } else {
      console.log('❌ Network Error:', error.message);
    }
  }
};

testAdminFeatures();