import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = 'http://localhost:5000/api';
let authToken = null;

const apiCall = async (method, endpoint, data = null, requireAuth = false) => {
  const url = `${BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (requireAuth && authToken) {
    options.headers.Authorization = `Bearer ${authToken}`;
  }

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    const result = await response.json();

    console.log(`\n${method} ${endpoint}:`);
    console.log(`Status: ${response.status}`);
    console.log(`Response:`, JSON.stringify(result, null, 2));

    return { response, result };
  } catch (error) {
    console.error(`Error calling ${method} ${endpoint}:`, error.message);
    return null;
  }
};

const runTests = async () => {
  console.log('🚀 Starting API Tests...\n');

console.log('=== 1. Testing Server Health ===');
  await apiCall('GET', '/../../', null, false);

console.log('\n=== 2. Testing User Signup ===');
  const signupData = {
    name: 'Test User',
    email: 'testuser@example.com',
    password: 'password123',
    role: 'admin'
  };
  const signupResult = await apiCall('POST', '/auth/signup', signupData);

  if (signupResult && signupResult.result.success) {
    authToken = signupResult.result.token;
    console.log('✅ Signup successful, token saved');
  }

console.log('\n=== 3. Testing User Login ===');
  const loginData = {
    email: 'testuser@example.com',
    password: 'password123'
  };
  const loginResult = await apiCall('POST', '/auth/login', loginData);

  if (loginResult && loginResult.result.success) {
    authToken = loginResult.result.token;
    console.log('✅ Login successful, token updated');
  }

console.log('\n=== 4. Testing User Creation (Admin) ===');
  const newUserData = {
    name: 'Another User',
    email: 'anotheruser@example.com',
    password: 'password123',
    role: 'marketing'
  };
  await apiCall('POST', '/users', newUserData, true);

console.log('\n=== 5. Testing Get All Users ===');
  await apiCall('GET', '/users', null, true);

console.log('\n=== 6. Testing Campaign Creation ===');
  const campaignData = {
    name: 'Test Campaign',
    description: 'This is a test campaign to verify API functionality',
    type: 'email',
    status: 'draft',
    budget: 1000,
    targetAudience: {
      segments: ['premium'],
      demographics: {
        minAge: 18,
        maxAge: 65,
        gender: 'all',
        location: ['north']
      },
      totalSize: 100
    },
    content: {
      subject: 'Test Email Campaign',
      message: 'This is a test message',
      callToAction: {
        text: 'Click Here',
        link: 'https://example.com'
      }
    },
    schedule: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      timezone: 'UTC'
    }
  };
  await apiCall('POST', '/campaigns', campaignData, true);

console.log('\n=== 7. Testing Get All Campaigns ===');
  await apiCall('GET', '/campaigns', null, true);

  console.log('\n✅ API Tests Completed!');
};

const checkServer = async () => {
  try {
    const response = await fetch('http://localhost:5000');
    if (response.ok) {
      console.log('✅ Server is running, starting tests...');
      await runTests();
    } else {
      console.log('❌ Server returned error status:', response.status);
    }
  } catch (error) {
    console.log('❌ Server is not running. Please start the server first with: npm run dev');
    console.log('Error:', error.message);
  }
};

checkServer();