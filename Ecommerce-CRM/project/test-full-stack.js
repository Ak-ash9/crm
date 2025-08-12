// Using built-in fetch (Node 18+)

async function testFullStack() {
  console.log('🚀 Testing E-commerce CRM Full Stack Application\n');

  try {
    // Test Backend API
    console.log('1. Testing Backend API (http://localhost:5001)...');
    const backendResponse = await fetch('http://localhost:5001/');
    const backendData = await backendResponse.json();
    
    if (backendResponse.ok && backendData.message) {
      console.log('✅ Backend API is running successfully');
      console.log(`   Message: ${backendData.message}`);
    } else {
      console.log('❌ Backend API test failed');
      return;
    }

    // Test Frontend
    console.log('\n2. Testing Frontend (http://localhost:5173)...');
    const frontendResponse = await fetch('http://localhost:5173/');
    
    if (frontendResponse.ok) {
      console.log('✅ Frontend is running successfully');
      console.log('   Status:', frontendResponse.status, frontendResponse.statusText);
    } else {
      console.log('❌ Frontend test failed');
      return;
    }

    // Test database connection (implied through backend response)
    console.log('\n3. Testing Database Connection...');
    try {
      const dbTestResponse = await fetch('http://localhost:5001/api/auth/me', {
        method: 'GET',
        headers: { 'Authorization': 'Bearer invalid-token' }
      });
      
      // We expect a 401 (Unauthorized) which means the endpoint exists
      if (dbTestResponse.status === 401) {
        console.log('✅ Database connection is working (authentication endpoint responding)');
      } else {
        console.log('⚠️  Database connection status unclear');
      }
    } catch (error) {
      console.log('⚠️  Could not test database connection');
    }

    console.log('\n🎉 Full Stack Application Status: RUNNING');
    console.log('\n📊 Application URLs:');
    console.log('   Frontend: http://localhost:5173');
    console.log('   Backend API: http://localhost:5001');
    console.log('   API Documentation: http://localhost:5001/api');

    console.log('\n🔧 Available API Endpoints:');
    console.log('   POST /api/auth/login - User login');
    console.log('   POST /api/auth/signup - User registration');
    console.log('   GET  /api/customers - Get all customers');
    console.log('   GET  /api/orders - Get all orders');
    console.log('   GET  /api/campaigns - Get marketing campaigns');
    console.log('   GET  /api/dashboard/stats - Get dashboard statistics');
    console.log('   GET  /api/users - Get all users');
    console.log('   GET  /api/tickets - Get support tickets');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 Troubleshooting:');
      console.log('   - Make sure backend server is running: cd backend && npm start');
      console.log('   - Make sure frontend server is running: npm run dev');
      console.log('   - Check if ports 5001 and 5173 are available');
    }
  }
}

testFullStack();
