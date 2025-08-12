import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Customer from './models/Customer.js';
import Order from './models/Order.js';
import Campaign from './models/Campaign.js';

dotenv.config();

const testDatabase = async () => {
  try {
    console.log('🚀 Connecting to MongoDB...');
    console.log('MongoDB URI:', process.env.MONGODB_URI);

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected successfully');

console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Customer.deleteMany({});
    await Order.deleteMany({});
    await Campaign.deleteMany({});

console.log('👤 Creating test user...');
    const hashedPassword = await bcrypt.hash('password123', 12);
    const user = await User.create({
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin'
    });
    console.log('✅ Test user created:', user.name);

console.log('👥 Creating test customers...');
    const customer1 = await Customer.create({
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      company: 'Acme Corp',
      address: {
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      },
      status: 'active',
      segment: 'premium',
      region: 'north'
    });

    const customer2 = await Customer.create({
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '+1234567891',
      company: 'Tech Solutions',
      address: {
        street: '456 Oak Ave',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90001',
        country: 'USA'
      },
      status: 'active',
      segment: 'regular',
      region: 'west'
    });
    console.log('✅ Test customers created');

console.log('📦 Creating test orders...');
    const order1 = await Order.create({
      customerId: customer1._id,
      customerInfo: {
        name: customer1.name,
        email: customer1.email,
        phone: customer1.phone
      },
      items: [
        {
          productId: 'PROD-001',
          productName: 'Laptop Computer',
          quantity: 1,
          price: 999.99,
          total: 999.99
        },
        {
          productId: 'PROD-002',
          productName: 'Wireless Mouse',
          quantity: 2,
          price: 29.99,
          total: 59.98
        }
      ],
      subtotal: 1059.97,
      tax: 84.80,
      shipping: 15.00,
      total: 1159.77,
      status: 'pending',
      paymentStatus: 'pending',
      paymentMethod: 'credit_card',
      shippingAddress: customer1.address,
      billingAddress: customer1.address
    });

    const order2 = await Order.create({
      customerId: customer2._id,
      customerInfo: {
        name: customer2.name,
        email: customer2.email,
        phone: customer2.phone
      },
      items: [
        {
          productId: 'PROD-003',
          productName: 'Smartphone',
          quantity: 1,
          price: 799.99,
          total: 799.99
        }
      ],
      subtotal: 799.99,
      tax: 64.00,
      shipping: 10.00,
      total: 873.99,
      status: 'shipped',
      paymentStatus: 'paid',
      paymentMethod: 'paypal',
      shippingAddress: customer2.address,
      billingAddress: customer2.address
    });
    console.log('✅ Test orders created');

await Customer.findByIdAndUpdate(customer1._id, {
      totalOrders: 1,
      totalSpent: order1.total,
      lastOrderDate: new Date()
    });

    await Customer.findByIdAndUpdate(customer2._id, {
      totalOrders: 1,
      totalSpent: order2.total,
      lastOrderDate: new Date()
    });

console.log('📧 Creating test campaigns...');
    const campaign1 = await Campaign.create({
      name: 'Summer Sale Campaign',
      description: 'Get 20% off on all electronics during our summer sale!',
      type: 'email',
      status: 'active',
      budget: 5000,
      spent: 1200,
      targetAudience: {
        segments: ['premium', 'regular'],
        demographics: {
          minAge: 18,
          maxAge: 65,
          gender: 'all',
          location: ['north', 'west']
        },
        totalSize: 150
      },
      content: {
        subject: 'Summer Sale - 20% Off Everything!',
        message: 'Don\'t miss out on our biggest sale of the year!',
        callToAction: {
          text: 'Shop Now',
          link: 'https://example.com/summer-sale'
        }
      },
      schedule: {
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        timezone: 'UTC'
      },
      analytics: {
        sent: 100,
        delivered: 95,
        opened: 45,
        clicked: 12,
        converted: 3,
        revenue: 1500
      },
      createdBy: user._id
    });

    const campaign2 = await Campaign.create({
      name: 'New Product Launch',
      description: 'Introducing our latest smartphone with cutting-edge features!',
      type: 'social_media',
      status: 'scheduled',
      budget: 3000,
      spent: 0,
      targetAudience: {
        segments: ['vip', 'premium'],
        demographics: {
          minAge: 25,
          maxAge: 45,
          gender: 'all',
          location: ['north', 'south', 'east', 'west']
        },
        totalSize: 75
      },
      content: {
        subject: 'Revolutionary Smartphone Launch',
        message: 'Experience the future with our latest smartphone technology!',
        callToAction: {
          text: 'Pre-Order Now',
          link: 'https://example.com/new-phone'
        }
      },
      schedule: {
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 37 * 24 * 60 * 60 * 1000),
        timezone: 'UTC'
      },
      analytics: {
        sent: 0,
        delivered: 0,
        opened: 0,
        clicked: 0,
        converted: 0,
        revenue: 0
      },
      createdBy: user._id
    });
    console.log('✅ Test campaigns created');

console.log('🔍 Verifying created data...');
    const userCount = await User.countDocuments();
    const customerCount = await Customer.countDocuments();
    const orderCount = await Order.countDocuments();
    const campaignCount = await Campaign.countDocuments();

    console.log(`📊 Database Status:`);
    console.log(`   Users: ${userCount}`);
    console.log(`   Customers: ${customerCount}`);
    console.log(`   Orders: ${orderCount}`);
    console.log(`   Campaigns: ${campaignCount}`);

console.log('🔎 Testing queries...');
    const orders = await Order.find().populate('customerId', 'name email');
    console.log(`   Orders with customer info: ${orders.length}`);

    const campaigns = await Campaign.find().populate('createdBy', 'name email');
    console.log(`   Campaigns with creator info: ${campaigns.length}`);

    console.log('✅ All tests passed! Database is working correctly.');

  } catch (error) {
    console.error('❌ Database test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 MongoDB disconnected');
    process.exit(0);
  }
};

testDatabase();