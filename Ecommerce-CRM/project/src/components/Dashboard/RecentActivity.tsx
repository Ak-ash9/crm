import React from 'react';
import { 
  ShoppingBagIcon, 
  UserPlusIcon, 
  ChatBubbleLeftRightIcon,
  MegaphoneIcon 
} from '@heroicons/react/24/outline';

const activities: Array<{
  id: number;
  type: string;
  message: string;
  time: string;
  icon: React.ComponentType<any>;
  iconColor: string;
  bgColor: string;
}> = [];

export const RecentActivity: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
      </div>
      <div className="divide-y divide-gray-200">
        {activities.map((activity) => (
          <div key={activity.id} className="px-6 py-4 flex items-center space-x-3">
            <div className={`p-2 rounded-full ${activity.bgColor}`}>
              <activity.icon className={`h-5 w-5 ${activity.iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">{activity.message}</p>
              <p className="text-sm text-gray-500">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <button className="text-sm font-medium text-orange-600 hover:text-orange-500 transition-colors">
          View all activity
        </button>
      </div>
    </div>
  );
};