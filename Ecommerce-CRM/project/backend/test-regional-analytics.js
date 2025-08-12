import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api';

async function testRegionalAnalytics() {
    console.log('🚀 Testing Regional Analytics Endpoints...\n');

    try {

        console.log('🔑 Getting authentication token...');
        const loginResponse = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'admin@test.com',
                password: 'password123'
            })
        });

        let token;
        if (loginResponse.ok) {
            const loginData = await loginResponse.json();
            token = loginData.token;
            console.log('✅ Login successful\n');
        } else {
            console.log('❌ Login failed, trying signup...');
            const signupResponse = await fetch(`${API_BASE}/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: 'Regional Analytics Admin',
                    email: 'regional-admin@test.com',
                    password: 'password123',
                    role: 'admin'
                })
            });

            if (signupResponse.ok) {
                const signupData = await signupResponse.json();
                token = signupData.token;
                console.log('✅ Signup successful\n');
            } else {
                throw new Error('Could not authenticate');
            }
        }

        const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };

console.log('=== 1. Testing Customer Regional Distribution ===');
        const customerRegionResponse = await fetch(`${API_BASE}/dashboard/customer-region`, {
            headers
        });

        if (customerRegionResponse.ok) {
            const customerRegionData = await customerRegionResponse.json();
            console.log('✅ Customer regional data retrieved successfully');
            console.log('📊 Customer Distribution by Region:');

            if (customerRegionData.data && customerRegionData.data.length > 0) {
                customerRegionData.data.forEach(region => {
                    console.log(`   ${region.region}: ${region.count} customers (${region.percentage}%)`);
                });
            } else {
                console.log('   No customer regional data found');
            }
        } else {
            console.log('❌ Failed to get customer regional data');
        }

        console.log('');

console.log('=== 2. Testing Order Regional Distribution ===');
        const orderRegionResponse = await fetch(`${API_BASE}/dashboard/order-region`, {
            headers
        });

        if (orderRegionResponse.ok) {
            const orderRegionData = await orderRegionResponse.json();
            console.log('✅ Order regional data retrieved successfully');
            console.log('📦 Order Distribution by Region:');

            if (orderRegionData.data && orderRegionData.data.pieData && orderRegionData.data.pieData.length > 0) {
                orderRegionData.data.pieData.forEach(region => {
                    console.log(`   ${region.region}: ${region.count} orders (${region.percentage}%) - $${region.totalValue} (${region.valuePercentage}% of revenue)`);
                });

                console.log('\n📈 Summary:');
                console.log(`   Total Orders: ${orderRegionData.data.summary.totalOrders}`);
                console.log(`   Total Value: $${orderRegionData.data.summary.totalValue}`);
                console.log(`   Average Order Value: $${orderRegionData.data.summary.averageOrderValue}`);
            } else {
                console.log('   No order regional data found');
            }
        } else {
            console.log('❌ Failed to get order regional data');
        }

        console.log('\n🎉 Regional Analytics Test Completed!\n');

console.log('📋 Available Regional Analytics Endpoints:');
        console.log('1. GET /api/dashboard/customer-region');
        console.log('   → Returns customer distribution by region for pie charts');
        console.log('2. GET /api/dashboard/order-region');
        console.log('   → Returns order distribution by region with value breakdown');
        console.log('\n🎯 Ready for Frontend Pie Chart Integration!');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testRegionalAnalytics();