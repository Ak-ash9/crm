export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'marketing' | 'support' | 'viewer';
  avatar?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  status: 'active' | 'inactive' | 'pending' | 'blocked';
  segment: 'premium' | 'regular' | 'vip' | 'new';
  region: 'north' | 'south' | 'east' | 'west' | 'central';
  totalOrders: number;
  totalSpent: number;
  lastOrderDate?: string;
  notes?: string;
  tags?: string[];
  isActive: boolean;
  createdAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  region: 'north' | 'south' | 'east' | 'west';
  total: number;
  status: 'new' | 'confirmed' | 'shipped' | 'delivered' | 'returned' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface SupportTicket {
  id: string;
  customerId: string;
  subject: string;
  description: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'notification';
  status: 'draft' | 'scheduled' | 'active' | 'completed';
  targetSegment: string;
  openRate?: number;
  clickRate?: number;
  createdAt: string;
}

export interface DashboardStats {
  totalCustomers: number;
  totalOrders: number;
  totalRevenue: number;
  activeTickets: number;
  activeCampaigns: number;
  conversionRate: number;
}