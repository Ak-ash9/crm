import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

interface CustomerSegmentsProps {
  customerSegmentsData: any;
}

export const CustomerSegments: React.FC<CustomerSegmentsProps> = ({ customerSegmentsData }) => {
  // Transform customer segments data for pie chart
  const data = customerSegmentsData?.segmentSummary?.map((segment: any, index: number) => ({
    name: segment.segment,
    value: parseFloat(segment.percentage),
    count: segment.total,
    color: COLORS[index % COLORS.length]
  })) || [];
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Segments</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};