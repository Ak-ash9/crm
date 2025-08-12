import React, { useState, useEffect } from 'react';
import { Customer } from '../../types';
import { MagnifyingGlassIcon, PlusIcon, EyeIcon, PencilIcon } from '@heroicons/react/24/outline';
import { CustomerModal } from './CustomerModal';
import { useNotifications } from '../../context/NotificationContext';
import { customerAPI } from '../../utils/api';

export const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotifications();
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | undefined>();
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');

  // Load customers on component mount
  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await customerAPI.getAll();
      if (response.success) {
        setCustomers(response.data.customers || []);
      }
    } catch (error) {
      console.error('Failed to fetch customers:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load customers'
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getSegmentBadge = (segment: string) => {
    const colors = {
      new: 'bg-blue-100 text-blue-800',
      regular: 'bg-green-100 text-green-800',
      vip: 'bg-purple-100 text-purple-800',
      premium: 'bg-yellow-100 text-yellow-800'
    };
    return colors[segment as keyof typeof colors] || colors.regular;
  };

  const handleAddCustomer = () => {
    setSelectedCustomer(undefined);
    setModalMode('add');
    setModalOpen(true);
  };

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setModalMode('edit');
    setModalOpen(true);
  };

  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setModalMode('view');
    setModalOpen(true);
  };

  const handleSaveCustomer = async (customerData: Partial<Customer>) => {
    try {
      if (modalMode === 'add') {
        // Transform frontend data to backend format
        const backendData = {
          name: customerData.name,
          email: customerData.email,
          phone: customerData.phone,
          company: customerData.address?.city, // Using city as company for now
          address: {
            street: customerData.address?.street,
            city: customerData.address?.city,
            state: customerData.address?.state,
            zipCode: customerData.address?.pincode
          },
          segment: customerData.segment,
          region: customerData.region,
          status: 'active'
        };
        
        const response = await customerAPI.create(backendData);
        if (response.success) {
          // Refresh the customer list
          await fetchCustomers();
          
          addNotification({
            type: 'success',
            title: 'Customer Added',
            message: `Customer ${customerData.name} has been successfully added.`
          });
        }
      } else if (modalMode === 'edit' && selectedCustomer) {
        const backendData = {
          name: customerData.name,
          email: customerData.email,
          phone: customerData.phone,
          company: customerData.address?.city,
          address: {
            street: customerData.address?.street,
            city: customerData.address?.city,
            state: customerData.address?.state,
            zipCode: customerData.address?.pincode
          },
          segment: customerData.segment,
          region: customerData.region
        };
        
        const response = await customerAPI.update(selectedCustomer.id, backendData);
        if (response.success) {
          // Refresh the customer list
          await fetchCustomers();
          
          addNotification({
            type: 'success',
            title: 'Customer Updated',
            message: `Customer ${customerData.name} has been successfully updated.`
          });
        }
      }
    } catch (error) {
      console.error('Failed to save customer:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to save customer'
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
        <button 
          onClick={handleAddCustomer}
          className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-2"
        >
          <PlusIcon className="h-5 w-5" />
          <span>Add Customer</span>
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
            </div>
          ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Region
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Segment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Spent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Order
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    {searchTerm ? 'No customers found matching your search.' : 'No customers yet. Add your first customer!'}
                  </td>
                </tr>
              ) : filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                      <div className="text-sm text-gray-500">{customer.email}</div>
                      <div className="text-sm text-gray-500">{customer.phone}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{customer.address?.city || 'N/A'}, {customer.address?.state || 'N/A'}</div>
                    <div className="text-sm text-gray-500">{customer.address?.zipCode || customer.address?.pincode || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                      {(customer.region || 'Unknown').charAt(0).toUpperCase() + (customer.region || 'Unknown').slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getSegmentBadge(customer.segment)}`}>
                      {customer.segment.charAt(0).toUpperCase() + customer.segment.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{(customer.totalSpent || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {customer.lastOrderDate ? new Date(customer.lastOrderDate).toLocaleDateString('en-IN') : 'No orders'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => handleViewCustomer(customer)}
                        className="text-blue-600 hover:text-blue-900 p-1"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleEditCustomer(customer)}
                        className="text-orange-600 hover:text-orange-900 p-1"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      </div>

      <CustomerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCustomer}
        customer={selectedCustomer}
        mode={modalMode}
      />
    </div>
  );
};