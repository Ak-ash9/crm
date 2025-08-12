import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatsCards } from './StatsCards';
import { RecentActivity } from './RecentActivity';
import { SalesChart } from './SalesChart';
import { CustomerSegments } from './CustomerSegments';
import { dashboardAPI } from '../../utils/api';
import { useNotifications } from '../../context/NotificationContext';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [customerSegmentsData, setCustomerSegmentsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotifications();
  
  useEffect(() => {
    fetchDashboardData();
  }, []);
  
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all dashboard data in parallel
      const [
        statsResponse,
        revenueResponse,
        segmentsResponse
      ] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getRevenueTrendMonthly(6), // Last 6 months for dashboard
        dashboardAPI.getCustomerSegmentsMonthly(6)
      ]);
      
      if (statsResponse.success) {
        setDashboardData(statsResponse.data);
      }
      
      if (revenueResponse.success) {
        setRevenueData(revenueResponse.data);
      }
      
      if (segmentsResponse.success) {
        setCustomerSegmentsData(segmentsResponse.data);
      }
      
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load dashboard data'
      });
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleString('en-IN')}
        </div>
      </div>

      <StatsCards data={dashboardData} />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalesChart revenueData={revenueData} />
        <CustomerSegments customerSegmentsData={customerSegmentsData} />
      </div>
      
      <RecentActivity />
    </div>
  );
};
