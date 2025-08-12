import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api';

async function testSignIn() {
  console.log('🧪 Testing Sign-in Functionality...\n');

  // Test 1: Server Health Check
  console.log('=== 1. Server Health Check ===');
  try {
    const response = await fetch('http://localhost:5000/');
    const data = await response.json();
    console.log('✅ Server is running:', data.message);
  } catch (error) {
    console.log('❌ Server is not running:', error.message);
    return;
  }

  // Test 2: Create a test user (signup)
  console.log('\n=== 2. Creating Test User ===');
  const testUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    role: 'viewer'
  };

  try {
    const signupResponse = await fetch(`${API_BASE}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testUser),
    });

    const signupData = await signupResponse.json();
    
    if (signupResponse.ok) {
      console.log('✅ Test user created successfully');
    } else {
      console.log('ℹ️ User might already exist:', signupData.message);
    }
  } catch (error) {
    console.log('❌ Signup failed:', error.message);
  }

  // Test 3: Test login
  console.log('\n=== 3. Testing Login ===');
  try {
    const loginResponse = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password,
      }),
    });

    const loginData = await loginResponse.json();
    
    if (loginResponse.ok) {
      console.log('✅ Login successful!');
      console.log('User:', loginData.user.name);
      console.log('Role:', loginData.user.role);
      console.log('Token received:', loginData.token ? 'Yes' : 'No');
    } else {
      console.log('❌ Login failed:', loginData.message);
    }
  } catch (error) {
    console.log('❌ Login test failed:', error.message);
  }

  // Test 4: Test invalid login
  console.log('\n=== 4. Testing Invalid Login ===');
  try {
    const invalidLoginResponse = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testUser.email,
        password: 'wrongpassword',
      }),
    });

    const invalidLoginData = await invalidLoginResponse.json();
    
    if (!invalidLoginResponse.ok) {
      console.log('✅ Invalid login correctly rejected:', invalidLoginData.message);
    } else {
      console.log('❌ Invalid login was accepted (this is wrong!)');
    }
  } catch (error) {
    console.log('❌ Invalid login test failed:', error.message);
  }

  console.log('\n✨ Sign-in functionality test completed!');
}

testSignIn().catch(console.error);
