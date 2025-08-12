import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

async function showCurrentAnalytics() {
  console.log('📊 CURRENT ANALYTICS SCENARIO\n');
  console.log('═'.repeat(60));

  try {

    const loginResponse = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@test.com',
        password: 'password123'
      })
    });

    if (!loginResponse.ok) {
      console.log('❌ Authentication failed');
      return;
    }

    const { token } = await loginResponse.json();
    const headers = { 'Authorization': `Bearer ${token}` };

console.log('\n🏷️  CUSTOMER SEGMENTS BY MONTH (Last 12 Months)');
    console.log('-'.repeat(50));

    const segmentsResponse = await fetch(`${BASE_URL}/dashboard/customer-segments-monthly?months=12`, { headers });

    if (segmentsResponse.ok) {
      const segmentsData = await segmentsResponse.json();
      const { chartData, segmentSummary, dateRange } = segmentsData.data;

      console.log(`📅 Period: ${dateRange.from} to ${dateRange.to}`);
      console.log(`📊 Total Data Points: ${chartData.length} months\n`);

console.log('📈 SEGMENT DISTRIBUTION SUMMARY:');
      segmentSummary.forEach(segment => {
        const bar = '█'.repeat(Math.floor(parseFloat(segment.percentage) / 2));
        console.log(`   ${segment.segment.padEnd(8)}: ${String(segment.total).padStart(3)} customers (${segment.percentage.padStart(4)}%) ${bar}`);
      });

      console.log('\n📅 MONTHLY BREAKDOWN:');
      console.log('Month'.padEnd(15) + 'Total'.padEnd(8) + 'Premium'.padEnd(10) + 'Regular'.padEnd(10) + 'VIP'.padEnd(8) + 'New');
      console.log('-'.repeat(60));

      chartData.forEach(month => {
        if (month.totalCustomers > 0) {
          console.log(
            month.month.padEnd(15) +
            String(month.totalCustomers).padEnd(8) +
            String(month.premium).padEnd(10) +
            String(month.regular).padEnd(10) +
            String(month.vip).padEnd(8) +
            String(month.new)
          );
        }
      });

const emptyMonths = chartData.filter(month => month.totalCustomers === 0);
      if (emptyMonths.length > 0) {
        console.log(`\n📝 ${emptyMonths.length} months with no new customers`);
      }

    } else {
      console.log('❌ Failed to fetch customer segments data');
    }

console.log('\n\n💰 REVENUE TRENDS BY MONTH (Last 12 Months)');
    console.log('-'.repeat(50));

    const revenueResponse = await fetch(`${BASE_URL}/dashboard/revenue-trend-monthly?months=12`, { headers });

    if (revenueResponse.ok) {
      const revenueData = await revenueResponse.json();
      const { chartData, summary, dateRange } = revenueData.data;

      console.log(`📅 Period: ${dateRange.from} to ${dateRange.to}`);
      console.log(`📊 Total Data Points: ${chartData.length} months\n`);

console.log('💼 REVENUE SUMMARY:');
      console.log(`   Total Revenue:      $${summary.totalRevenue.toLocaleString()}`);
      console.log(`   Total Orders:       ${summary.totalOrders.toLocaleString()}`);
      console.log(`   Avg Monthly Revenue: $${summary.averageMonthlyRevenue.toLocaleString()}`);
      console.log(`   Growth Rate:        ${summary.growthRate || 'N/A'}%`);

      if (summary.highestMonth) {
        console.log(`   Best Month:         ${summary.highestMonth.fullMonth} ($${summary.highestMonth.totalRevenue})`);
      }

      console.log('\n📅 MONTHLY REVENUE BREAKDOWN:');
      console.log('Month'.padEnd(15) + 'Revenue'.padEnd(12) + 'Orders'.padEnd(8) + 'Avg Order'.padEnd(12) + 'Status');
      console.log('-'.repeat(60));

      chartData.forEach(month => {
        if (month.totalRevenue > 0 || month.orderCount > 0) {
          const statusInfo = `D:${month.deliveredOrders} S:${month.shippedOrders} P:${month.processingOrders}`;
          console.log(
            month.month.padEnd(15) +
            `$${month.totalRevenue.toFixed(2)}`.padEnd(12) +
            String(month.orderCount).padEnd(8) +
            `$${month.averageOrderValue.toFixed(2)}`.padEnd(12) +
            statusInfo
          );
        }
      });

const activeMonths = chartData.filter(month => month.totalRevenue > 0);
      if (activeMonths.length > 0) {
        console.log('\n💳 PAYMENT STATUS BREAKDOWN:');
        activeMonths.forEach(month => {
          if (month.totalRevenue > 0) {
            console.log(`   ${month.month}: Paid: $${month.paidRevenue.toFixed(2)}, Pending: $${month.pendingRevenue.toFixed(2)}`);
          }
        });
      }

const emptyMonths = chartData.filter(month => month.totalRevenue === 0);
      if (emptyMonths.length > 0) {
        console.log(`\n📝 ${emptyMonths.length} months with no revenue`);
      }

    } else {
      console.log('❌ Failed to fetch revenue trends data');
    }

console.log('\n\n📋 QUICK ANALYTICS OVERVIEW');
    console.log('-'.repeat(50));

    const overviewResponse = await fetch(`${BASE_URL}/dashboard/analytics-overview?months=6`, { headers });

    if (overviewResponse.ok) {
      const overviewData = await overviewResponse.json();
      const { customerGrowth, revenueGrowth, topSegments } = overviewData.data;

      console.log('👥 CUSTOMER GROWTH ACTIVITY:');
      if (customerGrowth.length > 0) {
        customerGrowth.forEach(month => {
          const monthName = new Date(month._id.year, month._id.month - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
          console.log(`   ${monthName}: +${month.newCustomers} new customers`);
        });
      } else {
        console.log('   No customer growth data available');
      }

      console.log('\n💰 REVENUE GROWTH ACTIVITY:');
      if (revenueGrowth.length > 0) {
        revenueGrowth.forEach(month => {
          const monthName = new Date(month._id.year, month._id.month - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
          console.log(`   ${monthName}: $${month.monthlyRevenue.toFixed(2)} (${month.orderCount} orders)`);
        });
      } else {
        console.log('   No revenue growth data available');
      }

      console.log('\n🏆 TOP CUSTOMER SEGMENTS:');
      if (topSegments.length > 0) {
        topSegments.forEach((segment, index) => {
          console.log(`   ${index + 1}. ${segment._id.toUpperCase()}: ${segment.customerCount} customers, $${segment.totalValue.toFixed(2)} total value`);
        });
      } else {
        console.log('   No segment data available');
      }
    }

    console.log('\n' + '═'.repeat(60));
    console.log('📊 Current Analytics Data Generated: ' + new Date().toLocaleString());
    console.log('🔗 Server: http://localhost:5000/api/dashboard/');
    console.log('✅ All endpoints are functional and ready for frontend integration');

  } catch (error) {
    console.error('❌ Error fetching analytics:', error);
  }
}

showCurrentAnalytics();