const axios = require('axios');

const BASE_URL = 'https://vijayg.dev/shopplusplus/api/admin';

const testAdminLogin = async () => {
  try {
    console.log('🧪 Testing Admin Login...');
    
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });

    if (response.data.success) {
      console.log('✅ Admin login successful!');
      console.log('🔑 Token:', response.data.token.substring(0, 20) + '...');
      
      // Test dashboard stats
      console.log('\n📊 Testing Dashboard Stats...');
      const statsResponse = await axios.get(`${BASE_URL}/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${response.data.token}`
        }
      });

      if (statsResponse.data.success) {
        console.log('✅ Dashboard stats loaded successfully!');
        console.log('📈 Stats:', {
          users: statsResponse.data.stats.totalUsers,
          products: statsResponse.data.stats.totalProducts,
          reviews: statsResponse.data.stats.totalReviews
        });
      } else {
        console.log('❌ Failed to load dashboard stats');
      }
    } else {
      console.log('❌ Admin login failed:', response.data.message);
    }
  } catch (error) {
    if (error.response) {
      console.log('❌ API Error:', error.response.data.message);
    } else {
      console.log('❌ Network Error:', error.message);
    }
  }
};

// Install axios if not available and run test
const runTest = async () => {
  try {
    await testAdminLogin();
  } catch (error) {
    console.log('📦 Installing axios...');
    const { exec } = require('child_process');
    exec('npm install axios', (error) => {
      if (error) {
        console.log('❌ Failed to install axios:', error.message);
        return;
      }
      console.log('✅ Axios installed, retrying test...');
      testAdminLogin();
    });
  }
};

runTest();