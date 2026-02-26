/**
 * MVP 1 Week 2 - Admin Portal Layout
 * Main admin portal with navigation and route management
 * 
 * Features:
 * - Admin-only access enforcement
 * - Navigation between admin modules
 * - DAAKYI styling with purple gradients
 * - Responsive layout for all screen sizes
 * - User context and authentication management
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Users, FileText, Activity, Settings,
  Menu, X, LogOut, Shield, User, ChevronDown
} from 'lucide-react';

import AdminPortalDashboard from './AdminPortalDashboard';
import UserManagement from './UserManagement';
import EngagementManagement from './EngagementManagement';
import AuditLogViewer from './AuditLogViewer';

const AdminPortal = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('mvp1_token');
      if (!token) {
        window.location.href = '/login';
        return;
      }

      const response = await fetch('/api/mvp1/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user information');
      }

      const data = await response.json();
      
      // Check if user is admin
      if (data.user.role !== 'admin') {
        alert('Access denied: Admin privileges required');
        window.location.href = '/dashboard';
        return;
      }

      setUser(data);
    } catch (err) {
      setError(err.message);
      // Redirect to login on error
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('mvp1_token');
      await fetch('/api/mvp1/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('mvp1_token');
      window.location.href = '/login';
    }
  };

  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Organization overview and statistics'
    },
    {
      id: 'users',
      label: 'User Management',
      icon: Users,
      description: 'Create and manage users'
    },
    {
      id: 'engagements',
      label: 'Engagement Management',
      icon: FileText,
      description: 'Create and manage engagements'
    },
    {
      id: 'audit-logs',
      label: 'Audit Logs',
      icon: Activity,
      description: 'View system activity logs'
    }
  ];

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <AdminPortalDashboard />;
      case 'users':
        return <UserManagement />;
      case 'engagements':
        return <EngagementManagement />;
      case 'audit-logs':
        return <AuditLogViewer />;
      default:
        return <AdminPortalDashboard />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full"
        ></motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-lg max-w-md w-full mx-4">
          <div className="text-center">
            <Shield className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Access Error</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <p className="text-sm text-gray-500">Redirecting to login...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <motion.div
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className="bg-white shadow-lg border-r border-gray-200 flex flex-col"
      >
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center space-x-3"
              >
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-2">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">Admin Portal</h1>
                  <p className="text-xs text-gray-500">DAAKYI CompaaS</p>
                </div>
              </motion.div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                  currentView === item.id
                    ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {sidebarOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-left"
                  >
                    <div className="font-medium">{item.label}</div>
                    <div className="text-xs opacity-75">{item.description}</div>
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* User Menu */}
        <div className="p-4 border-t border-gray-200">
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors ${
                sidebarOpen ? '' : 'justify-center'
              }`}
            >
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-full p-2">
                <User className="h-4 w-4 text-white" />
              </div>
              {sidebarOpen && (
                <>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-900">{user?.user?.name}</div>
                    <div className="text-xs text-gray-500">{user?.user?.role}</div>
                  </div>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </>
              )}
            </button>

            {/* User Dropdown */}
            {userMenuOpen && sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden"
              >
                <div className="p-3 border-b border-gray-100">
                  <div className="text-sm font-medium text-gray-900">{user?.user?.name}</div>
                  <div className="text-xs text-gray-500">{user?.user?.email}</div>
                  <div className="text-xs text-purple-600 mt-1">{user?.organization?.name}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {navigationItems.find(item => item.id === currentView)?.label || 'Dashboard'}
              </h2>
              <p className="text-gray-600 text-sm">
                {navigationItems.find(item => item.id === currentView)?.description || 'Organization overview and statistics'}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">{user?.organization?.name}</div>
                <div className="text-xs text-gray-500">Admin Portal</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-2">
                <Shield className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto">
          {renderCurrentView()}
        </main>
      </div>
    </div>
  );
};

export default AdminPortal;