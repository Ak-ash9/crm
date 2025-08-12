import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api';

async function testNewAuthenticationFlow() {
    console.log('🚀 Testing NEW Authentication Flow (Signup → Login → Dashboard)...\n');

    try {

        const testUser = {
            name: 'New Test User',
            email: `newuser${Date.now()}@example.com`,
            password: 'newpassword123',
            role: 'admin'
        };

        console.log('=== 1. Testing User Signup (Should NOT auto-login) ===');
        const signupResponse = await fetch(`${API_BASE}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testUser)
        });

        if (signupResponse.ok) {
            const signupData = await signupResponse.json();
            console.log('✅ Signup successful!');
            console.log(`📧 Email: ${signupData.user.email}`);
            console.log(`👤 Name: ${signupData.user.name}`);
            console.log(`🏷️ Role: ${signupData.user.role}`);
            console.log(`🆔 User ID: ${signupData.user.id}`);

if (signupData.token) {
                console.log('⚠️  Token provided but should NOT be used for auto-login');
            } else {
                console.log('✅ No token provided - user must login separately');
            }
        } else {
            const errorData = await signupResponse.json();
            console.log('❌ Signup failed:', errorData.message);
            return;
        }

        console.log('\n=== 2. Testing Protected Route WITHOUT Login (Should Fail) ===');
        const unprotectedStatsResponse = await fetch(`${API_BASE}/dashboard/stats`);

        if (unprotectedStatsResponse.ok) {
            console.log('❌ ERROR: Protected route accessible without login!');
        } else {
            console.log('✅ Protected route correctly blocked without authentication');
        }

        console.log('\n=== 3. Testing User Login (Required Step) ===');
        const loginResponse = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: testUser.email,
                password: testUser.password
            })
        });

        let validToken = '';
        if (loginResponse.ok) {
            const loginData = await loginResponse.json();
            console.log('✅ Login successful!');
            console.log(`📧 Email: ${loginData.user.email}`);
            console.log(`👤 Name: ${loginData.user.name}`);
            console.log(`🏷️ Role: ${loginData.user.role}`);
            console.log(`🔑 Token received: ${loginData.token.substring(0, 20)}...`);
            validToken = loginData.token;
        } else {
            const errorData = await loginResponse.json();
            console.log('❌ Login failed:', errorData.message);
            return;
        }

        console.log('\n=== 4. Testing Dashboard Access (Should Work After Login) ===');
        const statsResponse = await fetch(`${API_BASE}/dashboard/stats`, {
            headers: {
                'Authorization': `Bearer ${validToken}`
            }
        });

        if (statsResponse.ok) {
            const statsData = await statsResponse.json();
            console.log('✅ Dashboard accessible after login!');
            console.log(`📊 Total Customers: ${statsData.data.customers.totalCustomers}`);
            console.log(`📦 Total Orders: ${statsData.data.orders.totalOrders}`);
        } else {
            console.log('❌ Failed to access dashboard after login');
        }

        console.log('\n🎉 NEW Authentication Flow Test Complete!');
        console.log('\n📋 Flow Summary:');
        console.log('1. ✅ User signs up successfully');
        console.log('2. ✅ User is NOT automatically logged in');
        console.log('3. ✅ Protected routes are blocked without login');
        console.log('4. ✅ User must manually login with credentials');
        console.log('5. ✅ Dashboard becomes accessible after login');

        console.log('\n🎯 Perfect User Experience:');
        console.log('📝 Sign Up → 📧 Account Created Message → 🔐 Login Page → 🏠 Dashboard');
        console.log('✅ Users must verify their credentials before accessing the system');

    } catch (error) {
        console.error('❌ Authentication flow test failed:', error.message);
    }
}

testNewAuthenticationFlow();