import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface SalesChartProps {
  revenueData: any;
}

export const SalesChart: React.FC<SalesChartProps> = ({ revenueData }) => {
  // Transform revenue data for chart
  const chartData = revenueData?.chartData?.map((month: any) => ({
    name: month.month,
    sales: month.totalRevenue,
    orders: month.orderCount
  })) || [];
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Trends</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip 
            formatter={(value, name) => [
              name === 'sales' ? `₹${value.toLocaleString('en-IN')}` : value,
              name === 'sales' ? 'Sales' : 'Orders'
            ]}
          />
          <Line 
            type="monotone" 
            dataKey="sales" 
            stroke="#f97316" 
            strokeWidth={3}
            dot={{ fill: '#f97316', strokeWidth: 2, r: 4 }}
          />
          <Line 
            type="monotone" 
            dataKey="orders" 
            stroke="#059669" 
            strokeWidth={3}
            dot={{ fill: '#059669', strokeWidth: 2, r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};