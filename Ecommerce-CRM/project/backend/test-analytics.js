import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Customer from './models/Customer.js';
import Order from './models/Order.js';
import User from './models/User.js';
import fetch from 'node-fetch';

dotenv.config();

const BASE_URL = 'http://localhost:5000/api';
let authToken = null;

const generateAnalyticsTestData = async () => {
  console.log('🚀 Connecting to MongoDB for analytics test data...');

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

console.log('🧹 Cleaning up existing analytics test data...');
    await Customer.deleteMany({ email: { $regex: /analytics-test/ } });
    await Order.deleteMany({ 'customerInfo.email': { $regex: /analytics-test/ } });

console.log('👥 Creating analytics test customers...');
    const segments = ['premium', 'regular', 'vip', 'new'];
    const customers = [];

for (let monthsAgo = 11; monthsAgo >= 0; monthsAgo--) {
      const baseDate = new Date();
      baseDate.setMonth(baseDate.getMonth() - monthsAgo);

for (let segmentIdx = 0; segmentIdx < segments.length; segmentIdx++) {
        const segment = segments[segmentIdx];
        const customersThisSegment = Math.floor(Math.random() * 15) + 5;

        for (let i = 0; i < customersThisSegment; i++) {
          const customerDate = new Date(baseDate);
          customerDate.setDate(Math.floor(Math.random() * 28) + 1);
          customerDate.setHours(Math.floor(Math.random() * 24));

          const totalSpent = Math.floor(Math.random() * 5000) + 100;

          const customer = new Customer({
            name: `Analytics Test Customer ${monthsAgo}-${segmentIdx}-${i}`,
            email: `analytics-test-${monthsAgo}-${segmentIdx}-${i}@example.com`,
            phone: `+1555${String(monthsAgo).padStart(2, '0')}${String(segmentIdx).padStart(2, '0')}${String(i).padStart(2, '0')}`,
            segment: segment,
            status: 'active',
            region: ['north', 'south', 'east', 'west', 'central'][Math.floor(Math.random() * 5)],
            totalSpent: totalSpent,
            totalOrders: Math.floor(totalSpent / 200),
            createdAt: customerDate,
            updatedAt: customerDate,
            address: {
              street: `${i + 1} Test Street`,
              city: 'Test City',
              state: 'TS',
              zipCode: '12345',
              country: 'USA'
            }
          });

          customers.push(customer);
        }
      }
    }

    await Customer.insertMany(customers);
    console.log(`✅ Created ${customers.length} analytics test customers`);

console.log('📦 Creating analytics test orders...');
    const orders = [];

for (let monthsAgo = 11; monthsAgo >= 0; monthsAgo--) {
      const baseDate = new Date();
      baseDate.setMonth(baseDate.getMonth() - monthsAgo);

      const monthCustomers = customers.filter(customer => {
        const customerMonth = customer.createdAt.getMonth();
        const targetMonth = baseDate.getMonth();
        return Math.abs(customerMonth - targetMonth) <= 1;
      });

const ordersThisMonth = Math.floor(Math.random() * 30) + 20;

      for (let i = 0; i < ordersThisMonth; i++) {
        const customer = monthCustomers[Math.floor(Math.random() * monthCustomers.length)];
        if (!customer) continue;

        const orderDate = new Date(baseDate);
        orderDate.setDate(Math.floor(Math.random() * 28) + 1);
        orderDate.setHours(Math.floor(Math.random() * 24));

        const orderValue = Math.floor(Math.random() * 1000) + 50;
        const tax = orderValue * 0.08;
        const shipping = Math.floor(Math.random() * 20) + 5;

        const order = new Order({
          customerId: customer._id,
          customerInfo: {
            name: customer.name,
            email: customer.email,
            phone: customer.phone
          },
          items: [
            {
              productId: `PROD-${Math.floor(Math.random() * 100) + 1}`,
              productName: `Analytics Test Product ${i}`,
              quantity: Math.floor(Math.random() * 3) + 1,
              price: orderValue / 2,
              total: orderValue
            }
          ],
          subtotal: orderValue,
          tax: tax,
          shipping: shipping,
          total: orderValue + tax + shipping,
          status: ['delivered', 'shipped', 'processing', 'pending'][Math.floor(Math.random() * 4)],
          paymentStatus: ['paid', 'pending'][Math.floor(Math.random() * 2)],
          paymentMethod: ['credit_card', 'paypal', 'bank_transfer'][Math.floor(Math.random() * 3)],
          shippingAddress: customer.address,
          billingAddress: customer.address,
          createdAt: orderDate,
          updatedAt: orderDate
        });

        orders.push(order);
      }
    }

    await Order.insertMany(orders);
    console.log(`✅ Created ${orders.length} analytics test orders`);

console.log('💰 Updating customer spending totals...');
    for (const customer of customers) {
      const customerOrders = orders.filter(order =>
        order.customerId.toString() === customer._id.toString()
      );
      const totalSpent = customerOrders.reduce((sum, order) => sum + order.total, 0);
      const totalOrderCount = customerOrders.length;

      await Customer.findByIdAndUpdate(customer._id, {
        totalSpent: totalSpent,
        totalOrders: totalOrderCount,
        lastOrderDate: customerOrders.length > 0 ?
          customerOrders.sort((a, b) => b.createdAt - a.createdAt)[0].createdAt : null
      });
    }

    console.log('✅ Updated customer spending totals');

const totalCustomers = await Customer.countDocuments({ email: { $regex: /analytics-test/ } });
    const totalOrders = await Order.countDocuments({ 'customerInfo.email': { $regex: /analytics-test/ } });
    const totalRevenue = await Order.aggregate([
      { $match: { 'customerInfo.email': { $regex: /analytics-test/ } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    console.log('\n📊 Analytics Test Data Summary:');
    console.log(`   Customers: ${totalCustomers}`);
    console.log(`   Orders: ${totalOrders}`);
    console.log(`   Total Revenue: $${totalRevenue[0]?.total.toFixed(2) || 0}`);
    console.log('');

  } catch (error) {
    console.error('❌ Error generating analytics test data:', error);
  } finally {
    await mongoose.disconnect();
  }
};

const testAnalyticsEndpoints = async () => {
  console.log('🧪 Testing Analytics Endpoints...\n');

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

    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      authToken = loginData.token;
      console.log('✅ Authentication successful');
    } else {
      console.log('❌ Authentication failed, using signup...');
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
      }
    }

    if (!authToken) {
      console.log('❌ Could not get authentication token');
      return;
    }

    const headers = {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    };

console.log('\n=== Testing Customer Segments Monthly ===');
    const segmentsResponse = await fetch(`${BASE_URL}/dashboard/customer-segments-monthly?months=12`, { headers });

    if (segmentsResponse.ok) {
      const segmentsData = await segmentsResponse.json();
      console.log('✅ Customer segments monthly endpoint working');
      console.log(`📊 Found data for ${segmentsData.data.chartData.length} months`);
      console.log('🔍 Sample month data:', JSON.stringify(segmentsData.data.chartData[0], null, 2));
      console.log('📈 Segment summary:', JSON.stringify(segmentsData.data.segmentSummary, null, 2));
    } else {
      console.log('❌ Customer segments monthly failed:', segmentsResponse.status);
    }

console.log('\n=== Testing Revenue Trend Monthly ===');
    const revenueResponse = await fetch(`${BASE_URL}/dashboard/revenue-trend-monthly?months=12`, { headers });

    if (revenueResponse.ok) {
      const revenueData = await revenueResponse.json();
      console.log('✅ Revenue trend monthly endpoint working');
      console.log(`📊 Found data for ${revenueData.data.chartData.length} months`);
      console.log('💰 Total revenue:', `$${revenueData.data.summary.totalRevenue}`);
      console.log('📈 Growth rate:', `${revenueData.data.summary.growthRate}%`);
      console.log('🔍 Sample month data:', JSON.stringify(revenueData.data.chartData[0], null, 2));
    } else {
      console.log('❌ Revenue trend monthly failed:', revenueResponse.status);
    }

console.log('\n=== Testing Analytics Overview ===');
    const overviewResponse = await fetch(`${BASE_URL}/dashboard/analytics-overview?months=6`, { headers });

    if (overviewResponse.ok) {
      const overviewData = await overviewResponse.json();
      console.log('✅ Analytics overview endpoint working');
      console.log('👥 Customer growth data points:', overviewData.data.customerGrowth.length);
      console.log('💰 Revenue growth data points:', overviewData.data.revenueGrowth.length);
      console.log('🏷️ Top segments:', overviewData.data.topSegments.length);
    } else {
      console.log('❌ Analytics overview failed:', overviewResponse.status);
    }

    console.log('\n🎉 Analytics endpoints testing completed!');

  } catch (error) {
    console.error('❌ Error testing analytics endpoints:', error);
  }
};

const main = async () => {
  console.log('🚀 Starting Analytics Test Suite...\n');

try {
    const healthResponse = await fetch('http://localhost:5000');
    if (!healthResponse.ok) {
      console.log('❌ Server is not running. Please start the server first.');
      return;
    }
  } catch (error) {
    console.log('❌ Server is not running. Please start the server first.');
    return;
  }

  console.log('✅ Server is running');

await generateAnalyticsTestData();

await testAnalyticsEndpoints();

  console.log('\n✅ Analytics test suite completed!');
  console.log('\n📋 Available Analytics Endpoints:');
  console.log('1. GET /api/dashboard/customer-segments-monthly?months=12');
  console.log('2. GET /api/dashboard/revenue-trend-monthly?months=12');
  console.log('3. GET /api/dashboard/analytics-overview?months=6');
  console.log('\n🎯 These endpoints are ready for your frontend integration!');
};

main();