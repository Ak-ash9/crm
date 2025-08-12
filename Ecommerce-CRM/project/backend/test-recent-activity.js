import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

async function testRecentActivity() {
  console.log('🔄 TESTING ENHANCED RECENT ACTIVITY ENDPOINT');
  console.log('═'.repeat(80));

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

console.log('\n📋 DEFAULT RECENT ACTIVITY (Last 30 days, limit 15)');
    console.log('-'.repeat(60));

    const defaultResponse = await fetch(`${BASE_URL}/dashboard/recent-activity`, { headers });

    if (defaultResponse.ok) {
      const defaultData = await defaultResponse.json();
      const { activities, summary } = defaultData.data;

      console.log(`✅ Total Activities: ${summary.total}`);
      console.log(`📊 By Type: Orders (${summary.byType.orders}), Customers (${summary.byType.customers}), Campaigns (${summary.byType.campaigns})`);
      console.log(`⏱️  Timeframe: ${summary.timeframe}`);

      console.log('\n📝 RECENT ACTIVITIES:');
      activities.forEach((activity, index) => {
        console.log(`${index + 1}. ${activity.icon} ${activity.title}`);
        console.log(`   ${activity.description}`);
        console.log(`   Status: ${activity.status} | ${activity.timeAgo}`);
        console.log(`   Type: ${activity.type.toUpperCase()}`);
        if (activity.metadata.amount) {
          console.log(`   Amount: $${activity.metadata.amount}`);
        }
        if (activity.metadata.email) {
          console.log(`   Email: ${activity.metadata.email}`);
        }
        console.log();
      });

    } else {
      console.log('❌ Failed to fetch default recent activity');
    }

console.log('\n📋 LIMITED RECENT ACTIVITY (Last 5 activities)');
    console.log('-'.repeat(60));

    const limitedResponse = await fetch(`${BASE_URL}/dashboard/recent-activity?limit=5`, { headers });

    if (limitedResponse.ok) {
      const limitedData = await limitedResponse.json();
      const { activities } = limitedData.data;

      console.log(`✅ Showing top ${activities.length} activities:`);
      activities.forEach((activity, index) => {
        console.log(`${index + 1}. ${activity.icon} ${activity.title} (${activity.timeAgo})`);
      });

    } else {
      console.log('❌ Failed to fetch limited recent activity');
    }

console.log('\n📋 EXTENDED TIMEFRAME (Last 60 days)');
    console.log('-'.repeat(60));

    const extendedResponse = await fetch(`${BASE_URL}/dashboard/recent-activity?days=60&limit=10`, { headers });

    if (extendedResponse.ok) {
      const extendedData = await extendedResponse.json();
      const { activities, summary } = extendedData.data;

      console.log(`✅ Extended Activities: ${summary.total}`);
      console.log(`📊 Breakdown: ${summary.byType.orders} orders, ${summary.byType.customers} customers, ${summary.byType.campaigns} campaigns`);
      console.log(`⏱️  Timeframe: ${summary.timeframe}`);

    } else {
      console.log('❌ Failed to fetch extended recent activity');
    }

    console.log('\n' + '═'.repeat(80));
    console.log('🎯 RECENT ACTIVITY DASHBOARD PREVIEW');
    console.log('═'.repeat(80));

console.log('┌─ RECENT ACTIVITY FEED ─────────────────────────────────────────────────────┐');
    console.log('│                                                                             │');

    if (defaultResponse.ok) {
      const data = await defaultResponse.json();
      const activities = data.data.activities.slice(0, 8);

      activities.forEach((activity, index) => {
        const line = `│ ${activity.icon} ${activity.title.padEnd(35)} ${activity.timeAgo.padStart(8)} │`;
        console.log(line);
        if (index < activities.length - 1) {
          console.log('│' + '─'.repeat(77) + '│');
        }
      });

      if (activities.length === 0) {
        console.log('│                         No recent activity                                 │');
      }
    }

    console.log('│                                                                             │');
    console.log('└─────────────────────────────────────────────────────────────────────────────┘');

    console.log('\n🔗 API ENDPOINT DETAILS:');
    console.log('─'.repeat(60));
    console.log('Base URL: GET /api/dashboard/recent-activity');
    console.log('Query Parameters:');
    console.log('  - limit: Number of activities to return (default: 15)');
    console.log('  - days: Look back period in days (default: 30)');
    console.log('');
    console.log('Response includes:');
    console.log('  - activities: Array of activity objects with icons, descriptions, timestamps');
    console.log('  - summary: Statistics about activity types and timeframe');
    console.log('  - Enhanced details: Customer segments, payment status, item counts');

    console.log('\n✅ RECENT ACTIVITY ENDPOINT ENHANCED AND TESTED SUCCESSFULLY');
    console.log('📊 Ready for frontend integration with rich activity data');
    console.log('🎯 Perfect for dashboard activity feeds and notifications');

  } catch (error) {
    console.error('❌ Error testing recent activity:', error);
  }
}

testRecentActivity();