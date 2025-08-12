import express from 'express';
import Customer from '../models/Customer.js';
import Order from '../models/Order.js';
import Campaign from '../models/Campaign.js';
import User from '../models/User.js';
import { authenticateToken } from '../utils/jwt.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/stats', async (req, res) => {
  try {
    const [customerStats, orderStats, campaignStats, userStats] = await Promise.all([

      Customer.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            totalCustomers: { $sum: 1 },
            activeCustomers: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
            newCustomersThisMonth: {
              $sum: {
                $cond: [
                  { $gte: ['$createdAt', new Date(new Date().getFullYear(), new Date().getMonth(), 1)] },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]),

Order.aggregate([
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalRevenue: { $sum: '$total' },
            pendingOrders: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            processingOrders: { $sum: { $cond: [{ $eq: ['$status', 'processing'] }, 1, 0] } },
            shippedOrders: { $sum: { $cond: [{ $eq: ['$status', 'shipped'] }, 1, 0] } },
            deliveredOrders: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
            averageOrderValue: { $avg: '$total' },
            revenueThisMonth: {
              $sum: {
                $cond: [
                  { $gte: ['$createdAt', new Date(new Date().getFullYear(), new Date().getMonth(), 1)] },
                  '$total',
                  0
                ]
              }
            }
          }
        }
      ]),

Campaign.aggregate([
        {
          $group: {
            _id: null,
            totalCampaigns: { $sum: 1 },
            activeCampaigns: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
            completedCampaigns: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
            totalBudget: { $sum: '$budget' },
            totalSpent: { $sum: '$spent' }
          }
        }
      ]),

User.aggregate([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            activeUsers: { $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] } },
            adminUsers: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } },
            marketingUsers: { $sum: { $cond: [{ $eq: ['$role', 'marketing'] }, 1, 0] } },
            supportUsers: { $sum: { $cond: [{ $eq: ['$role', 'support'] }, 1, 0] } }
          }
        }
      ])
    ]);

    const stats = {
      customers: customerStats[0] || { totalCustomers: 0, activeCustomers: 0, newCustomersThisMonth: 0 },
      orders: orderStats[0] || {
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        processingOrders: 0,
        shippedOrders: 0,
        deliveredOrders: 0,
        averageOrderValue: 0,
        revenueThisMonth: 0
      },
      campaigns: campaignStats[0] || {
        totalCampaigns: 0,
        activeCampaigns: 0,
        completedCampaigns: 0,
        totalBudget: 0,
        totalSpent: 0
      },
      users: userStats[0] || {
        totalUsers: 0,
        activeUsers: 0,
        adminUsers: 0,
        marketingUsers: 0,
        supportUsers: 0
      }
    };

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

router.get('/customer-segments-monthly', async (req, res) => {
  try {
    const { months = 12 } = req.query;
    const monthsBack = parseInt(months);

const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - monthsBack);
    startDate.setDate(1);

const customerSegmentData = await Customer.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          isActive: true
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            segment: '$segment'
          },
          count: { $sum: 1 },
          totalSpent: { $sum: '$totalSpent' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.segment': 1 }
      }
    ]);

const segments = ['premium', 'regular', 'vip', 'new'];

const monthsArray = [];
    for (let i = monthsBack - 1; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      monthsArray.push({
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        monthName: date.toLocaleString('default', { month: 'long', year: 'numeric' })
      });
    }

const chartData = monthsArray.map(monthInfo => {
      const monthData = {
        month: monthInfo.monthName,
        year: monthInfo.year,
        monthNumber: monthInfo.month,
        totalCustomers: 0
      };

segments.forEach(segment => {
        const segmentData = customerSegmentData.find(item =>
          item._id.year === monthInfo.year &&
          item._id.month === monthInfo.month &&
          item._id.segment === segment
        );

        monthData[segment] = segmentData ? segmentData.count : 0;
        monthData.totalCustomers += monthData[segment];
      });

      return monthData;
    });

const segmentSummary = segments.map(segment => {
      const total = chartData.reduce((sum, month) => sum + month[segment], 0);
      const totalCustomers = chartData.reduce((sum, month) => sum + month.totalCustomers, 0);

      return {
        segment: segment.charAt(0).toUpperCase() + segment.slice(1),
        total,
        percentage: totalCustomers > 0 ? ((total / totalCustomers) * 100).toFixed(1) : 0
      };
    });

    res.json({
      success: true,
      data: {
        chartData,
        segmentSummary,
        totalPeriod: `${monthsBack} months`,
        dateRange: {
          from: startDate.toISOString().split('T')[0],
          to: new Date().toISOString().split('T')[0]
        }
      }
    });

  } catch (error) {
    console.error('Get customer segments monthly error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

router.get('/revenue-trend-monthly', async (req, res) => {
  try {
    const { months = 12 } = req.query;
    const monthsBack = parseInt(months);

const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - monthsBack);
    startDate.setDate(1);

const revenueData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $nin: ['cancelled', 'refunded'] }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalRevenue: { $sum: '$total' },
          orderCount: { $sum: 1 },
          averageOrderValue: { $avg: '$total' },

          paidRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$total', 0]
            }
          },
          pendingRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'pending'] }, '$total', 0]
            }
          },

          deliveredOrders: {
            $sum: {
              $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0]
            }
          },
          shippedOrders: {
            $sum: {
              $cond: [{ $eq: ['$status', 'shipped'] }, 1, 0]
            }
          },
          processingOrders: {
            $sum: {
              $cond: [{ $eq: ['$status', 'processing'] }, 1, 0]
            }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

const monthsArray = [];
    for (let i = monthsBack - 1; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      monthsArray.push({
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        monthName: date.toLocaleString('default', { month: 'long' }),
        fullMonthName: date.toLocaleString('default', { month: 'long', year: 'numeric' })
      });
    }

const chartData = monthsArray.map(monthInfo => {
      const monthData = revenueData.find(item =>
        item._id.year === monthInfo.year && item._id.month === monthInfo.month
      );

      return {
        month: monthInfo.monthName,
        fullMonth: monthInfo.fullMonthName,
        year: monthInfo.year,
        monthNumber: monthInfo.month,
        totalRevenue: monthData ? parseFloat(monthData.totalRevenue.toFixed(2)) : 0,
        orderCount: monthData ? monthData.orderCount : 0,
        averageOrderValue: monthData ? parseFloat(monthData.averageOrderValue.toFixed(2)) : 0,
        paidRevenue: monthData ? parseFloat(monthData.paidRevenue.toFixed(2)) : 0,
        pendingRevenue: monthData ? parseFloat(monthData.pendingRevenue.toFixed(2)) : 0,
        deliveredOrders: monthData ? monthData.deliveredOrders : 0,
        shippedOrders: monthData ? monthData.shippedOrders : 0,
        processingOrders: monthData ? monthData.processingOrders : 0
      };
    });

const summary = {
      totalRevenue: chartData.reduce((sum, month) => sum + month.totalRevenue, 0),
      totalOrders: chartData.reduce((sum, month) => sum + month.orderCount, 0),
      averageMonthlyRevenue: chartData.reduce((sum, month) => sum + month.totalRevenue, 0) / monthsBack,
      highestMonth: chartData.reduce((max, month) =>
        month.totalRevenue > (max?.totalRevenue || 0) ? month : max, null
      ),
      lowestMonth: chartData.reduce((min, month) =>
        month.totalRevenue < (min?.totalRevenue || Infinity) ? month : min, null
      ),
      growthRate: null
    };

if (chartData.length >= 2) {
      const firstMonth = chartData[0].totalRevenue;
      const lastMonth = chartData[chartData.length - 1].totalRevenue;
      if (firstMonth > 0) {
        summary.growthRate = (((lastMonth - firstMonth) / firstMonth) * 100).toFixed(1);
      }
    }

    res.json({
      success: true,
      data: {
        chartData,
        summary: {
          ...summary,
          totalRevenue: parseFloat(summary.totalRevenue.toFixed(2)),
          averageMonthlyRevenue: parseFloat(summary.averageMonthlyRevenue.toFixed(2))
        },
        totalPeriod: `${monthsBack} months`,
        dateRange: {
          from: startDate.toISOString().split('T')[0],
          to: new Date().toISOString().split('T')[0]
        }
      }
    });

  } catch (error) {
    console.error('Get revenue trend monthly error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

router.get('/analytics-overview', async (req, res) => {
  try {
    const { months = 6 } = req.query;
    const monthsBack = parseInt(months);

const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - monthsBack);
    startDate.setDate(1);

    const [customerGrowth, revenueGrowth, topSegments] = await Promise.all([

      Customer.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            isActive: true
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            newCustomers: { $sum: 1 }
          }
        },
        {
          $sort: { '_id.year': 1, '_id.month': 1 }
        }
      ]),

Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            status: { $nin: ['cancelled', 'refunded'] }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            monthlyRevenue: { $sum: '$total' },
            orderCount: { $sum: 1 }
          }
        },
        {
          $sort: { '_id.year': 1, '_id.month': 1 }
        }
      ]),

Customer.aggregate([
        {
          $match: { isActive: true }
        },
        {
          $group: {
            _id: '$segment',
            customerCount: { $sum: 1 },
            totalValue: { $sum: '$totalSpent' },
            averageValue: { $avg: '$totalSpent' }
          }
        },
        {
          $sort: { customerCount: -1 }
        }
      ])
    ]);

    res.json({
      success: true,
      data: {
        customerGrowth,
        revenueGrowth,
        topSegments,
        period: `${monthsBack} months`,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Get analytics overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

router.get('/recent-activity', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 15;
    const days = parseInt(req.query.days) || 30;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

const [recentOrders, recentCustomers] = await Promise.all([
      Order.find({
        createdAt: { $gte: startDate }
      })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('orderNumber total status createdAt customerInfo'),

      Customer.find({
        createdAt: { $gte: startDate }
      })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('name email status createdAt segment')
    ]);

const activities = [
      ...recentOrders.map(order => ({
        type: 'order',
        title: `New Order ${order.orderNumber || '#' + order._id.toString().slice(-6)}`,
        description: `Order worth $${order.total.toFixed(2)}`,
        status: order.status,
        timestamp: order.createdAt
      })),
      ...recentCustomers.map(customer => ({
        type: 'customer',
        title: 'New Customer Registration',
        description: `${customer.name} joined as ${customer.segment || 'new'} customer`,
        status: customer.status,
        timestamp: customer.createdAt
      }))
    ];

activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      data: activities.slice(0, limit)
    });

  } catch (error) {
    console.error('Get recent activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

router.get('/customer-region', async (req, res) => {
  try {
    const regionData = await Customer.aggregate([
      {
        $group: {
          _id: '$region',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalCustomers = regionData.reduce((sum, region) => sum + region.count, 0);

    const pieData = regionData.map(region => ({
      region: region._id,
      count: region.count,
      percentage: ((region.count / totalCustomers) * 100).toFixed(1)
    }));

    res.json({
      success: true,
      data: pieData
    });

  } catch (error) {
    console.error('Get customer region data error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

router.get('/order-region', async (req, res) => {
  try {
    const regionData = await Order.aggregate([
      {
        $lookup: {
          from: 'customers',
          localField: 'customerId',
          foreignField: '_id',
          as: 'customer'
        }
      },
      {
        $unwind: '$customer'
      },
      {
        $group: {
          _id: '$customer.region',
          count: { $sum: 1 },
          totalValue: { $sum: '$total' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    const totalOrders = regionData.reduce((sum, region) => sum + region.count, 0);
    const totalValue = regionData.reduce((sum, region) => sum + region.totalValue, 0);

    const pieData = regionData.map(region => ({
      region: region._id,
      count: region.count,
      totalValue: parseFloat(region.totalValue.toFixed(2)),
      percentage: ((region.count / totalOrders) * 100).toFixed(1),
      valuePercentage: ((region.totalValue / totalValue) * 100).toFixed(1)
    }));

    res.json({
      success: true,
      data: {
        pieData,
        summary: {
          totalOrders,
          totalValue: parseFloat(totalValue.toFixed(2)),
          averageOrderValue: parseFloat((totalValue / totalOrders).toFixed(2))
        }
      }
    });

  } catch (error) {
    console.error('Get order region data error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;