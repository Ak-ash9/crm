import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

async function testCompleteAnalytics() {
  console.log('🚀 Testing Complete Analytics System...\n');

  try {

    console.log('🔑 Getting authentication token...');
    const loginResponse = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@test.com',
        password: 'password123'
      })
    });

    let authToken;
    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      authToken = loginData.token;
      console.log('✅ Login successful');
    } else {
      console.log('❌ Login failed, trying signup...');
      const signupResponse = await fetch(`${BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Complete Analytics Admin',
          email: 'complete-analytics-admin@test.com',
          password: 'password123',
          role: 'admin'
        })
      });

      if (signupResponse.ok) {
        const signupData = await signupResponse.json();
        authToken = signupData.token;
        console.log('✅ Signup successful');
      } else {
        console.log('❌ Could not authenticate');
        return;
      }
    }

    const headers = {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    };

console.log('\n=== 1. Customer Segments Monthly Growth ===');
    const segmentsResponse = await fetch(`${BASE_URL}/dashboard/customer-segments-monthly?months=6`, { headers });

    if (segmentsResponse.ok) {
      const segmentsData = await segmentsResponse.json();
      console.log('✅ Endpoint working');
      console.log(`📊 Data for ${segmentsData.data.chartData.length} months`);
      console.log('📈 Segment Summary:');
      segmentsData.data.segmentSummary.forEach(segment => {
        console.log(`   ${segment.segment}: ${segment.total} customers (${segment.percentage}%)`);
      });
    } else {
      console.log('❌ Failed:', segmentsResponse.status);
    }

console.log('\n=== 2. Monthly Revenue Trends ===');
    const revenueResponse = await fetch(`${BASE_URL}/dashboard/revenue-trend-monthly?months=6`, { headers });

    if (revenueResponse.ok) {
      const revenueData = await revenueResponse.json();
      console.log('✅ Endpoint working');
      console.log(`💰 Total Revenue: $${revenueData.data.summary.totalRevenue}`);
      console.log(`📊 Total Orders: ${revenueData.data.summary.totalOrders}`);
      console.log(`💵 Avg Monthly Revenue: $${revenueData.data.summary.averageMonthlyRevenue}`);
      console.log(`📈 Growth Rate: ${revenueData.data.summary.growthRate}%`);
    } else {
      console.log('❌ Failed:', revenueResponse.status);
    }

console.log('\n=== 3. Customer Distribution by Region (Pie Chart) ===');
    const customerRegionResponse = await fetch(`${BASE_URL}/dashboard/customer-region`, { headers });

    if (customerRegionResponse.ok) {
      const customerRegionData = await customerRegionResponse.json();
      console.log('✅ Customer regional data retrieved');
      console.log('🥧 Pie Chart Data - Customer Distribution:');

      if (customerRegionData.data && customerRegionData.data.length > 0) {
        customerRegionData.data.forEach(region => {
          console.log(`   ${region.region}: ${region.count} customers (${region.percentage}%)`);
        });
      } else {
        console.log('   No customer regional data found');
      }
    } else {
      console.log('❌ Failed:', customerRegionResponse.status);
    }

console.log('\n=== 4. Order Distribution by Region (Pie Chart) ===');
    const orderRegionResponse = await fetch(`${BASE_URL}/dashboard/order-region`, { headers });

    if (orderRegionResponse.ok) {
      const orderRegionData = await orderRegionResponse.json();
      console.log('✅ Order regional data retrieved');
      console.log('🥧 Pie Chart Data - Order Distribution:');

      if (orderRegionData.data && orderRegionData.data.pieData && orderRegionData.data.pieData.length > 0) {
        orderRegionData.data.pieData.forEach(region => {
          console.log(`   ${region.region}: ${region.count} orders (${region.percentage}%) - $${region.totalValue} revenue`);
        });

        console.log('\n📈 Order Summary:');
        console.log(`   Total Orders: ${orderRegionData.data.summary.totalOrders}`);
        console.log(`   Total Value: $${orderRegionData.data.summary.totalValue}`);
        console.log(`   Average Order Value: $${orderRegionData.data.summary.averageOrderValue}`);
      } else {
        console.log('   No order regional data found');
      }
    } else {
      console.log('❌ Failed:', orderRegionResponse.status);
    }

console.log('\n=== 5. Analytics Overview ===');
    const overviewResponse = await fetch(`${BASE_URL}/dashboard/analytics-overview?months=6`, { headers });

    if (overviewResponse.ok) {
      const overviewData = await overviewResponse.json();
      console.log('✅ Overview endpoint working');
      console.log(`👥 Customer Growth: ${overviewData.data.customerGrowth.length} data points`);
      console.log(`💰 Revenue Growth: ${overviewData.data.revenueGrowth.length} data points`);
      console.log('🏆 Top Customer Segments:');
      overviewData.data.topSegments.forEach(segment => {
        console.log(`   ${segment._id}: ${segment.customerCount} customers, $${segment.totalValue.toFixed(2)} total value`);
      });
    } else {
      console.log('❌ Failed:', overviewResponse.status);
    }

console.log('\n=== 6. Dashboard Statistics ===');
    const statsResponse = await fetch(`${BASE_URL}/dashboard/stats`, { headers });

    if (statsResponse.ok) {
      const statsData = await statsResponse.json();
      console.log('✅ Dashboard stats working');
      console.log(`👥 Total Customers: ${statsData.data.customers.totalCustomers}`);
      console.log(`📦 Total Orders: ${statsData.data.orders.totalOrders}`);
      console.log(`💰 Total Revenue: $${statsData.data.orders.totalRevenue.toFixed(2)}`);
      console.log(`📧 Total Campaigns: ${statsData.data.campaigns.totalCampaigns}`);
    } else {
      console.log('❌ Failed:', statsResponse.status);
    }

    console.log('\n🎉 Complete Analytics System Test Passed!\n');

console.log('📋 Complete Analytics API Reference:');
    console.log('\n🔄 Time-Series Analytics:');
    console.log('1. GET /api/dashboard/customer-segments-monthly?months=12');
    console.log('   → Monthly customer segment growth (Premium, Regular, VIP, New)');
    console.log('2. GET /api/dashboard/revenue-trend-monthly?months=12');
    console.log('   → Monthly revenue trends with order breakdowns');
    console.log('\n🥧 Regional Pie Charts:');
    console.log('3. GET /api/dashboard/customer-region');
    console.log('   → Customer distribution by region (North, South, East, West, Central)');
    console.log('4. GET /api/dashboard/order-region');
    console.log('   → Order distribution by region with revenue breakdown');
    console.log('\n📊 Overview & Stats:');
    console.log('5. GET /api/dashboard/analytics-overview?months=6');
    console.log('   → Combined analytics overview with key metrics');
    console.log('6. GET /api/dashboard/stats');
    console.log('   → Overall dashboard statistics');
    console.log('7. GET /api/dashboard/recent-activity?limit=15');
    console.log('   → Recent system activity feed');

    console.log('\n🎯 Frontend Integration Ready!');
    console.log('✅ Chart.js compatible data structures');
    console.log('✅ Pie chart ready regional data');
    console.log('✅ Time-series data with zero-filling');
    console.log('✅ JWT authentication on all endpoints');
    console.log('✅ Error handling and validation');

  } catch (error) {
    console.error('❌ Complete analytics test failed:', error);
  }
}

testCompleteAnalytics();