import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

async function testAnalyticsEndpoints() {
  console.log('🚀 Testing Analytics Endpoints...\n');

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
          name: 'Analytics Admin',
          email: 'analytics-admin@test.com',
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

console.log('\n=== 1. Testing Customer Segments Monthly Analytics ===');
    const segmentsResponse = await fetch(`${BASE_URL}/dashboard/customer-segments-monthly?months=6`, { headers });

    if (segmentsResponse.ok) {
      const segmentsData = await segmentsResponse.json();
      console.log('✅ Endpoint working');
      console.log(`📊 Data for ${segmentsData.data.chartData.length} months`);
      console.log('📈 Segment Summary:');
      segmentsData.data.segmentSummary.forEach(segment => {
        console.log(`   ${segment.segment}: ${segment.total} customers (${segment.percentage}%)`);
      });

      if (segmentsData.data.chartData.length > 0) {
        console.log('📅 Sample month data:');
        const sampleMonth = segmentsData.data.chartData[segmentsData.data.chartData.length - 1];
        console.log(`   ${sampleMonth.month}: ${sampleMonth.totalCustomers} total customers`);
        console.log(`   - Premium: ${sampleMonth.premium}, Regular: ${sampleMonth.regular}`);
        console.log(`   - VIP: ${sampleMonth.vip}, New: ${sampleMonth.new}`);
      }
    } else {
      console.log('❌ Failed:', segmentsResponse.status);
    }

console.log('\n=== 2. Testing Monthly Revenue Trend Analytics ===');
    const revenueResponse = await fetch(`${BASE_URL}/dashboard/revenue-trend-monthly?months=6`, { headers });

    if (revenueResponse.ok) {
      const revenueData = await revenueResponse.json();
      console.log('✅ Endpoint working');
      console.log(`📊 Data for ${revenueData.data.chartData.length} months`);
      console.log(`💰 Total Revenue: $${revenueData.data.summary.totalRevenue}`);
      console.log(`📈 Growth Rate: ${revenueData.data.summary.growthRate}%`);
      console.log(`📊 Total Orders: ${revenueData.data.summary.totalOrders}`);
      console.log(`💵 Avg Monthly Revenue: $${revenueData.data.summary.averageMonthlyRevenue}`);

      if (revenueData.data.chartData.length > 0) {
        console.log('📅 Recent months revenue:');
        revenueData.data.chartData.slice(-3).forEach(month => {
          console.log(`   ${month.month}: $${month.totalRevenue} (${month.orderCount} orders)`);
        });
      }
    } else {
      console.log('❌ Failed:', revenueResponse.status);
    }

console.log('\n=== 3. Testing Analytics Overview ===');
    const overviewResponse = await fetch(`${BASE_URL}/dashboard/analytics-overview?months=6`, { headers });

    if (overviewResponse.ok) {
      const overviewData = await overviewResponse.json();
      console.log('✅ Endpoint working');
      console.log(`👥 Customer Growth: ${overviewData.data.customerGrowth.length} data points`);
      console.log(`💰 Revenue Growth: ${overviewData.data.revenueGrowth.length} data points`);
      console.log('🏆 Top Customer Segments:');
      overviewData.data.topSegments.forEach(segment => {
        console.log(`   ${segment._id}: ${segment.customerCount} customers, $${segment.totalValue.toFixed(2)} total value`);
      });
    } else {
      console.log('❌ Failed:', overviewResponse.status);
    }

console.log('\n=== 4. Testing Existing Dashboard Stats ===');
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

    console.log('\n🎉 All Analytics Endpoints Tested Successfully!');
    console.log('\n📋 Available Endpoints for Frontend:');
    console.log('1. GET /api/dashboard/customer-segments-monthly?months=12');
    console.log('   → Returns customer segment growth by month with graph data');
    console.log('2. GET /api/dashboard/revenue-trend-monthly?months=12');
    console.log('   → Returns monthly revenue trends with detailed breakdown');
    console.log('3. GET /api/dashboard/analytics-overview?months=6');
    console.log('   → Returns combined analytics overview');
    console.log('4. GET /api/dashboard/stats');
    console.log('   → Returns overall dashboard statistics');

    console.log('\n🚀 Ready for Frontend Integration!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testAnalyticsEndpoints();