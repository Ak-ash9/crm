const API_BASE_URL = 'http://localhost:5000/api';

// Helper function to get auth token from localStorage
const getAuthToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

// Helper function to create request headers
const createHeaders = (includeAuth = false): HeadersInit => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  return headers;
};

// Generic API request function
const apiRequest = async (
  endpoint: string,
  options: RequestInit = {},
  requireAuth: boolean = false
): Promise<any> => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...createHeaders(requireAuth),
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      // If unauthorized, clear stored token
      if (requireAuth && (response.status === 401 || response.status === 403)) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        // Optionally redirect to login
        if (window.location.pathname !== '/auth') {
          window.location.href = '/auth';
        }
      }
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
};

// Authenticated API request function
const authenticatedRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<any> => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...createHeaders(true),
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      // If unauthorized, clear stored token
      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        // Optionally redirect to login
        window.location.href = '/auth';
      }
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('Authenticated API request error:', error);
    throw error;
  }
};

// Auth API functions
export const authAPI = {
  login: async (email: string, password: string) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  signup: async (name: string, email: string, password: string, role: string) => {
    return apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    });
  },

  getCurrentUser: async () => {
    return authenticatedRequest('/auth/me');
  },
};

// Customer API functions (to be implemented)
export const customerAPI = {
  getAll: async () => {
    return authenticatedRequest('/customers');
  },

  getById: async (id: string) => {
    return authenticatedRequest(`/customers/${id}`);
  },

  create: async (customerData: any) => {
    return authenticatedRequest('/customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
  },

  update: async (id: string, customerData: any) => {
    return authenticatedRequest(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customerData),
    });
  },

  delete: async (id: string) => {
    return authenticatedRequest(`/customers/${id}`, {
      method: 'DELETE',
    });
  },
};

// Order API functions (to be implemented)
export const orderAPI = {
  getAll: async () => {
    return authenticatedRequest('/orders');
  },

  getById: async (id: string) => {
    return authenticatedRequest(`/orders/${id}`);
  },

  create: async (orderData: any) => {
    return authenticatedRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },

  update: async (id: string, orderData: any) => {
    return authenticatedRequest(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(orderData),
    });
  },

  delete: async (id: string) => {
    return authenticatedRequest(`/orders/${id}`, {
      method: 'DELETE',
    });
  },
};

// Campaign API functions (to be implemented)
export const campaignAPI = {
  getAll: async () => {
    return authenticatedRequest('/campaigns');
  },

  getById: async (id: string) => {
    return authenticatedRequest(`/campaigns/${id}`);
  },

  create: async (campaignData: any) => {
    return authenticatedRequest('/campaigns', {
      method: 'POST',
      body: JSON.stringify(campaignData),
    });
  },

  update: async (id: string, campaignData: any) => {
    return authenticatedRequest(`/campaigns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(campaignData),
    });
  },

  delete: async (id: string) => {
    return authenticatedRequest(`/campaigns/${id}`, {
      method: 'DELETE',
    });
  },
};

// User API functions (to be implemented)
export const userAPI = {
  getAll: async () => {
    return authenticatedRequest('/users');
  },

  getById: async (id: string) => {
    return authenticatedRequest(`/users/${id}`);
  },

  update: async (id: string, userData: any) => {
    return authenticatedRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  delete: async (id: string) => {
    return authenticatedRequest(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};

// Dashboard API functions
export const dashboardAPI = {
  getStats: async () => {
    return authenticatedRequest('/dashboard/stats');
  },

  getSalesChart: async (period: string = '30d') => {
    return authenticatedRequest(`/dashboard/sales-chart?period=${period}`);
  },

  getRecentActivity: async () => {
    return authenticatedRequest('/dashboard/recent-activity');
  },

  // New Analytics Endpoints
  getCustomerSegmentsMonthly: async (months: number = 12) => {
    return authenticatedRequest(`/dashboard/customer-segments-monthly?months=${months}`);
  },

  getRevenueTrendMonthly: async (months: number = 12) => {
    return authenticatedRequest(`/dashboard/revenue-trend-monthly?months=${months}`);
  },

  getAnalyticsOverview: async (months: number = 6) => {
    return authenticatedRequest(`/dashboard/analytics-overview?months=${months}`);
  },

  // Regional Analytics (Pie Charts)
  getCustomerRegion: async () => {
    return authenticatedRequest('/dashboard/customer-region');
  },

  getOrderRegion: async () => {
    return authenticatedRequest('/dashboard/order-region');
  },

  // Legacy endpoints (keeping for compatibility)
  getRegionAnalytics: async () => {
    return authenticatedRequest('/dashboard/region-analytics');
  },

  getCustomerGrowthDaily: async (days: number = 30) => {
    return authenticatedRequest(`/dashboard/customer-growth-daily?days=${days}`);
  },
};

export default apiRequest;
