import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HomeIcon,
  UsersIcon,
  ShoppingBagIcon,
  MegaphoneIcon,
  ChartBarIcon,
  UserIcon,
  LifebuoyIcon
} from '@heroicons/react/24/outline';

const navigationItems = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, roles: ['admin', 'marketing', 'support', 'viewer'] },
  { name: 'Customers', href: '/customers', icon: UsersIcon, roles: ['admin', 'marketing', 'support'] },
  { name: 'Orders', href: '/orders', icon: ShoppingBagIcon, roles: ['admin', 'support'] },
  { name: 'Marketing', href: '/marketing', icon: MegaphoneIcon, roles: ['admin', 'marketing'] },
  { name: 'Analytics', href: '/analytics', icon: ChartBarIcon, roles: ['admin', 'marketing'] },
  { name: 'Support', href: '/support', icon: LifebuoyIcon, roles: ['admin', 'support'] },
  { name: 'Users', href: '/users', icon: UserIcon, roles: ['admin'] },
];

export const Sidebar: React.FC = () => {
  const { user } = useAuth();

  const filteredNavigation = navigationItems.filter(item => 
    user?.role && item.roles.includes(user.role)
  );

  return (
    <div className="w-64 bg-white shadow-sm border-r border-gray-200">
      <div className="p-6">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">EC</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Ecommerce CRM</h1>
        </div>
      </div>
      
      <nav className="px-4 pb-4">
        <ul className="space-y-1">
          {filteredNavigation.map((item) => (
            <li key={item.name}>
              <NavLink
                to={item.href}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};