const axios = require('axios');

const BASE_URL = 'https://vijayg.dev/shopplusplus/api/admin';

const testAllCategories = async () => {
  try {
    console.log('🧪 Testing All 6 Product Categories...');
    
    // Login first
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });

    const token = loginResponse.data.token;
    const headers = { 'Authorization': `Bearer ${token}` };

    console.log('✅ Admin login successful!');

    // Test dashboard stats to see all categories
    console.log('\n📊 Testing Dashboard Stats for All Categories...');
    const statsResponse = await axios.get(`${BASE_URL}/dashboard/stats`, { headers });
    
    console.log('Product Breakdown:');
    const breakdown = statsResponse.data.stats.productBreakdown;
    console.log(`  - 🐕 Dogs: ${breakdown.dogs}`);
    console.log(`  - 🐱 Cats: ${breakdown.cats}`);
    console.log(`  - 🐠 Fish: ${breakdown.fish}`);
    console.log(`  - 🏾 Accessories: ${breakdown.accessories || 0}`);
    console.log(`  - 💊 Health: ${breakdown.health || 0}`);
    console.log(`  - 🛍️ Supplies: ${breakdown.supplies || 0}`);

    // Test each category filter
    const categories = ['dogs', 'cats', 'fish', 'accessories', 'health', 'supplies'];
    
    console.log('\n🔍 Testing Category Filters...');
    for (const category of categories) {
      const productResponse = await axios.get(
        `${BASE_URL}/dashboard/products?category=${category}&page=1&limit=5`, 
        { headers }
      );
      console.log(`  - ${category}: ${productResponse.data.products.length} products found`);
    }

    console.log('\n✅ All categories tested successfully!');

  } catch (error) {
    if (error.response) {
      console.log('❌ API Error:', error.response.data.message);
    } else {
      console.log('❌ Network Error:', error.message);
    }
  }
};

testAllCategories();