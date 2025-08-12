import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Menu } from '@headlessui/react';
import { 
  ChevronDownIcon,
  ArrowRightOnRectangleIcon,
  UserCircleIcon 
} from '@heroicons/react/24/outline';
import { NotificationDropdown } from './NotificationDropdown';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();

  const getRoleBadge = (role: string) => {
    const colors = {
      admin: 'bg-red-100 text-red-800',
      marketing: 'bg-blue-100 text-blue-800',
      support: 'bg-green-100 text-green-800',
      viewer: 'bg-gray-100 text-gray-800'
    };
    return colors[role as keyof typeof colors] || colors.viewer;
  };


  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        </div>
        
        <div className="flex items-center space-x-4">
          <NotificationDropdown />
          
          <Menu as="div" className="relative">
            <Menu.Button className="flex items-center space-x-3 text-sm focus:outline-none">
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="font-medium text-gray-900">{user?.name}</p>
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getRoleBadge(user?.role || '')}`}>
                    {user?.role}
                  </span>
                </div>
                <UserCircleIcon className="h-8 w-8 text-gray-400" />
                <ChevronDownIcon className="h-4 w-4 text-gray-400" />
              </div>
            </Menu.Button>
            
            <Menu.Items className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 focus:outline-none">
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={logout}
                    className={`${
                      active ? 'bg-gray-50' : ''
                    } flex items-center w-full px-4 py-2 text-sm text-gray-700`}
                  >
                    <ArrowRightOnRectangleIcon className="mr-3 h-4 w-4" />
                    Sign Out
                  </button>
                )}
              </Menu.Item>
            </Menu.Items>
          </Menu>
        </div>
      </div>
    </header>
  );
};