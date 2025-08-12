import React from 'react';
import { 
  UsersIcon, 
  ShoppingBagIcon, 
  CurrencyRupeeIcon, 
  ChatBubbleLeftRightIcon,
  MegaphoneIcon,
  ArrowTrendingUpIcon 
} from '@heroicons/react/24/outline';

const stats = [
  {
    name: 'Total Customers',
    value: '0',
    change: '0%',
    changeType: 'neutral',
    icon: UsersIcon,
  },
  {
    name: 'Orders Today',
    value: '0',
    change: '0%',
    changeType: 'neutral',
    icon: ShoppingBagIcon,
  },
  {
    name: 'Revenue (₹)',
    value: '₹0',
    change: '0%',
    changeType: 'neutral',
    icon: CurrencyRupeeIcon,
  },
  {
    name: 'Active Tickets',
    value: '0',
    change: '0%',
    changeType: 'neutral',
    icon: ChatBubbleLeftRightIcon,
  },
  {
    name: 'Campaigns',
    value: '0',
    change: '0',
    changeType: 'neutral',
    icon: MegaphoneIcon,
  },
  {
    name: 'Conversion Rate',
    value: '0%',
    change: '0%',
    changeType: 'neutral',
    icon: ArrowTrendingUpIcon,
  },
];

interface StatsCardsProps {
  data?: any;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ data }) => {
  const dynamicStats = [
    {
      name: 'Total Customers',
      value: data?.customers?.totalCustomers?.toString() || '0',
      change: `+${data?.customers?.newCustomersThisMonth || 0}`,
      changeType: 'positive',
      icon: UsersIcon,
    },
    {
      name: 'Total Orders',
      value: data?.orders?.totalOrders?.toString() || '0',
      change: `${data?.orders?.pendingOrders || 0} pending`,
      changeType: 'neutral',
      icon: ShoppingBagIcon,
    },
    {
      name: 'Revenue (₹)',
      value: `₹${(data?.orders?.totalRevenue || 0).toLocaleString('en-IN')}`,
      change: `₹${(data?.orders?.revenueThisMonth || 0).toLocaleString('en-IN')}`,
      changeType: 'positive',
      icon: CurrencyRupeeIcon,
    },
    {
      name: 'Active Users',
      value: data?.users?.activeUsers?.toString() || '0',
      change: `${data?.users?.totalUsers || 0} total`,
      changeType: 'neutral',
      icon: ChatBubbleLeftRightIcon,
    },
    {
      name: 'Active Campaigns',
      value: data?.campaigns?.activeCampaigns?.toString() || '0',
      change: `${data?.campaigns?.totalCampaigns || 0} total`,
      changeType: 'neutral',
      icon: MegaphoneIcon,
    },
    {
      name: 'Average Order Value',
      value: `₹${Math.round(data?.orders?.averageOrderValue || 0).toLocaleString('en-IN')}`,
      change: '0%',
      changeType: 'neutral',
      icon: ArrowTrendingUpIcon,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {dynamicStats.map((stat) => (
        <div key={stat.name} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.name}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
            <div className="flex items-center space-x-2">
              <stat.icon className="h-8 w-8 text-orange-500" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span
              className={`text-sm font-medium ${
                stat.changeType === 'positive' ? 'text-green-600' : 
                stat.changeType === 'negative' ? 'text-red-600' : 'text-gray-500'
              }`}
            >
              {stat.change}
            </span>
            <span className="text-sm text-gray-500 ml-2">this month</span>
          </div>
        </div>
      ))}
    </div>
  );
};
