import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { 
  CurrencyRupeeIcon,
  UsersIcon,
  ShoppingBagIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';
import { dashboardAPI } from '../../utils/api';
import { useNotifications } from '../../context/NotificationContext';

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export const AnalyticsPage: React.FC = () => {
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [customerSegmentsData, setCustomerSegmentsData] = useState<any>(null);
  const [revenueData, setRevenueData] = useState<any>(null);
  const [customerRegionData, setCustomerRegionData] = useState<any>([]);
  const [orderRegionData, setOrderRegionData] = useState<any>([]);
  const [selectedPeriod, setSelectedPeriod] = useState('6');
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotifications();

  useEffect(() => {
    fetchAnalyticsData();
  }, [selectedPeriod]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      const [
        statsResponse,
        customerSegmentsResponse,
        revenueTrendResponse,
        customerRegionResponse,
        orderRegionResponse
      ] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getCustomerSegmentsMonthly(parseInt(selectedPeriod)),
        dashboardAPI.getRevenueTrendMonthly(parseInt(selectedPeriod)),
        dashboardAPI.getCustomerRegion(),
        dashboardAPI.getOrderRegion()
      ]);

      if (statsResponse.success) {
        setDashboardStats(statsResponse.data);
      }

      if (customerSegmentsResponse.success) {
        setCustomerSegmentsData(customerSegmentsResponse.data);
      }

      if (revenueTrendResponse.success) {
        setRevenueData(revenueTrendResponse.data);
      }

      if (customerRegionResponse.success) {
        const formattedData = customerRegionResponse.data.map((item: any, index: number) => ({
          name: item.region.charAt(0).toUpperCase() + item.region.slice(1),
          value: item.count,
          color: COLORS[index % COLORS.length],
          percentage: item.percentage
        }));
        setCustomerRegionData(formattedData);
      }

      if (orderRegionResponse.success) {
        const formattedData = orderRegionResponse.data.pieData.map((item: any, index: number) => ({
          name: item.region.charAt(0).toUpperCase() + item.region.slice(1),
          value: item.count,
          color: COLORS[index % COLORS.length],
          percentage: item.percentage,
          totalValue: item.totalValue
        }));
        setOrderRegionData(formattedData);
      }

    } catch (error) {
      console.error('Failed to fetch analytics data:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load analytics data'
      });
    } finally {
      setLoading(false);
    }
  };

  // Transform customer segments data for pie chart
  const customerSegmentChartData = customerSegmentsData?.segmentSummary?.map((segment: any, index: number) => ({
    name: segment.segment,
    value: parseFloat(segment.percentage),
    count: segment.total,
    color: COLORS[index % COLORS.length]
  })) || [];

  // Transform revenue data for line chart
  const revenueChartData = revenueData?.chartData?.map((month: any) => ({
    month: month.month,
    revenue: month.totalRevenue,
    orders: month.orderCount,
    customers: 0 // Placeholder
  })) || [];

  const handlePeriodChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedPeriod(event.target.value);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="flex items-center space-x-2">
          <select 
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            value={selectedPeriod}
            onChange={handlePeriodChange}
          >
            <option value="3">Last 3 months</option>
            <option value="6">Last 6 months</option>
            <option value="12">Last 12 months</option>
            <option value="24">Last 24 months</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹{(dashboardStats?.orders?.totalRevenue || 0).toLocaleString('en-IN')}</p>
                <div className="flex items-center mt-2">
                  <span className="text-sm text-gray-500 ml-1">₹{(dashboardStats?.orders?.revenueThisMonth || 0).toLocaleString('en-IN')} this month</span>
                </div>
              </div>
              <CurrencyRupeeIcon className="h-8 w-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats?.orders?.totalOrders || 0}</p>
                <div className="flex items-center mt-2">
                  <span className="text-sm text-gray-500 ml-1">{dashboardStats?.orders?.pendingOrders || 0} pending</span>
                </div>
              </div>
              <ShoppingBagIcon className="h-8 w-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Customers</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats?.customers?.totalCustomers || 0}</p>
                <div className="flex items-center mt-2">
                  <span className="text-sm text-gray-500 ml-1">+{dashboardStats?.customers?.newCustomersThisMonth || 0} this month</span>
                </div>
              </div>
              <UsersIcon className="h-8 w-8 text-purple-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
                <p className="text-2xl font-bold text-gray-900">₹{Math.round(dashboardStats?.orders?.averageOrderValue || 0).toLocaleString('en-IN')}</p>
                <div className="flex items-center mt-2">
                  <span className="text-sm text-gray-500 ml-1">Per order average</span>
                </div>
              </div>
              <ArrowTrendingUpIcon className="h-8 w-8 text-orange-500" />
            </div>
          </div>
        </div>
      )}

      {/* Charts Row 1: Revenue Trend & Customer Segments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trends ({selectedPeriod} months)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'revenue' ? `₹${value.toLocaleString('en-IN')}` : value,
                  name === 'revenue' ? 'Revenue' : 'Orders'
                ]}
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#f97316" 
                strokeWidth={3}
                dot={{ fill: '#f97316', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
          {revenueData?.summary && (
            <div className="mt-4 text-sm text-gray-600">
              <p>Total Revenue: ₹{revenueData.summary.totalRevenue.toLocaleString('en-IN')}</p>
              <p>Growth Rate: {revenueData.summary.growthRate || 'N/A'}%</p>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Segments</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={customerSegmentChartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {customerSegmentChartData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {customerSegmentChartData.map((segment: any) => (
              <div key={segment.name} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ backgroundColor: segment.color }}
                ></div>
                <span className="text-sm text-gray-600">{segment.name}: {segment.count} ({segment.value}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2: Regional Analysis (Pie Charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Customers by Region</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={customerRegionData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {customerRegionData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value}`, 'Customers']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {customerRegionData.length > 0 ? customerRegionData.map((region: any) => (
              <div key={region.name} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ backgroundColor: region.color }}
                ></div>
                <span className="text-sm text-gray-600">{region.name}: {region.value} ({region.percentage}%)</span>
              </div>
            )) : (
              <div className="col-span-2 text-center text-gray-500 py-4">
                No customer regional data available
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Orders by Region</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={orderRegionData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {orderRegionData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value}`, 'Orders']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {orderRegionData.length > 0 ? orderRegionData.map((region: any) => (
              <div key={region.name} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ backgroundColor: region.color }}
                ></div>
                <span className="text-sm text-gray-600">
                  {region.name}: {region.value} orders (₹{region.totalValue?.toFixed(2) || 0})
                </span>
              </div>
            )) : (
              <div className="col-span-2 text-center text-gray-500 py-4">
                No order regional data available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Monthly Customer Growth Bar Chart */}
      {customerSegmentsData?.chartData && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Growth by Segments ({selectedPeriod} months)</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={customerSegmentsData.chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="premium" stackId="a" fill="#8B5CF6" name="Premium" />
              <Bar dataKey="regular" stackId="a" fill="#06B6D4" name="Regular" />
              <Bar dataKey="vip" stackId="a" fill="#F59E0B" name="VIP" />
              <Bar dataKey="new" stackId="a" fill="#10B981" name="New" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
