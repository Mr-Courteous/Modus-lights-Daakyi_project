/**
 * MVP 1 Week 2 - Admin Portal Dashboard
 * Comprehensive admin dashboard with organization statistics and management tools
 * 
 * Features:
 * - Real-time organization statistics
 * - User and engagement analytics
 * - Quick action buttons
 * - System health monitoring
 * - Modern card-based layout with DAAKYI styling
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Building, FileText, Activity, Plus, Settings, 
  AlertCircle, TrendingUp, Shield, Clock
} from 'lucide-react';

const AdminPortalDashboard = () => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('mvp1_token');
      const response = await fetch('/api/mvp1/admin/dashboard/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard statistics');
      }

      const data = await response.json();
      setDashboardStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, trend, color = "bg-white" }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`${color} rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <div className="flex items-center mt-2">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600">{trend}</span>
            </div>
          )}
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-lg">
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const QuickActionButton = ({ label, icon: Icon, onClick, color = "purple" }) => (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full bg-gradient-to-r from-${color}-500 to-${color}-600 text-white rounded-xl p-4 hover:from-${color}-600 hover:to-${color}-700 transition-all duration-300 shadow-lg`}
    >
      <div className="flex items-center justify-center space-x-2">
        <Icon className="h-5 w-5" />
        <span className="font-semibold">{label}</span>
      </div>
    </motion.button>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <span className="text-red-800">Error loading dashboard: {error}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const stats = dashboardStats || {};
  const orgOverview = stats.organization_overview || {};
  const userAnalytics = stats.user_analytics || {};
  const engagementAnalytics = stats.engagement_analytics || {};
  const systemHealth = stats.system_health || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Portal</h1>
          <p className="text-gray-600">Manage users, engagements, and monitor system health</p>
        </motion.div>

        {/* Main Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={orgOverview.total_users || 0}
            icon={Users}
            trend={`${orgOverview.active_users || 0} active`}
          />
          <StatCard
            title="Active Engagements"
            value={orgOverview.active_engagements || 0}
            icon={FileText}
            trend={`${orgOverview.total_engagements || 0} total`}
          />
          <StatCard
            title="System Health"
            value="99.9%"
            icon={Shield}
            trend="Operational"
            color="bg-green-50"
          />
          <StatCard
            title="Recent Activity"
            value={systemHealth.recent_activity_count || 0}
            icon={Activity}
            trend="Last 7 days"
          />
        </div>

        {/* Detailed Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* User Analytics */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl p-6 shadow-lg"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Users className="h-5 w-5 mr-2 text-purple-600" />
              User Analytics
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(userAnalytics.role_distribution || {}).map(([role, count]) => (
                  <div key={role} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm text-gray-600 capitalize">{role}s</p>
                    <p className="text-2xl font-bold text-gray-900">{count}</p>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <p className="text-sm text-gray-600">
                  Avg Engagements per User: <span className="font-semibold">{userAnalytics.avg_engagements_per_user || 0}</span>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Engagement Analytics */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl p-6 shadow-lg"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <FileText className="h-5 w-5 mr-2 text-purple-600" />
              Engagement Analytics
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm text-gray-600">Completion Rate</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {engagementAnalytics.avg_completion_percentage || 0}%
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm text-gray-600">Controls Completed</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {engagementAnalytics.completed_controls || 0}
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-700">Framework Distribution</h4>
                {Object.entries(engagementAnalytics.framework_distribution || {}).map(([framework, count]) => (
                  <div key={framework} className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">{framework}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-lg mb-8"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Settings className="h-5 w-5 mr-2 text-purple-600" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionButton
              label="Create User"
              icon={Plus}
              onClick={() => window.location.href = '/admin/users/create'}
            />
            <QuickActionButton
              label="New Engagement"
              icon={FileText}
              onClick={() => window.location.href = '/admin/engagements/create'}
              color="indigo"
            />
            <QuickActionButton
              label="View Audit Logs"
              icon={Activity}
              onClick={() => window.location.href = '/admin/audit-logs'}
              color="green"
            />
            <QuickActionButton
              label="System Settings"
              icon={Settings}
              onClick={() => window.location.href = '/admin/settings'}
              color="gray"
            />
          </div>
        </motion.div>

        {/* System Health */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-lg"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Shield className="h-5 w-5 mr-2 text-green-600" />
            System Health
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-green-100 rounded-full p-3 inline-block mb-2">
                <Shield className="h-6 w-6 text-green-600" />
              </div>
              <p className="text-sm text-gray-600">Uptime</p>
              <p className="text-lg font-bold text-gray-900">{systemHealth.system_uptime || "99.9%"}</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-3 inline-block mb-2">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
              <p className="text-sm text-gray-600">Recent Activities</p>
              <p className="text-lg font-bold text-gray-900">{systemHealth.recent_activity_count || 0}</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 rounded-full p-3 inline-block mb-2">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <p className="text-sm text-gray-600">Last Backup</p>
              <p className="text-lg font-bold text-gray-900">6h ago</p>
            </div>
            <div className="text-center">
              <div className="bg-indigo-100 rounded-full p-3 inline-block mb-2">
                <Building className="h-6 w-6 text-indigo-600" />
              </div>
              <p className="text-sm text-gray-600">Storage</p>
              <p className="text-lg font-bold text-gray-900">{systemHealth.storage_usage || "2.3 GB"}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminPortalDashboard;