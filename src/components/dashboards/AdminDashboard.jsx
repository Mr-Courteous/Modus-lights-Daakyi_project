import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Shield, 
  Settings, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle,
  UserPlus,
  Upload,
  Download,
  Eye,
  Activity,
  Database,
  Lock,
  Clock,
  BarChart3
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import DaakyiButton from '../ui/DaakyiButton';
import { DaakyiProgressBar, DaakyiCardSkeleton } from '../ui/DaakyiLoader';
import { useAuth } from '../../context/AuthContext';

/**
 * Admin Dashboard - RBAC-UX-VIEWS-002 Compliance
 * 
 * Features:
 * - Full UI access to all modules
 * - User Management oversight
 * - Platform-wide configuration controls
 * - Comprehensive system monitoring
 * - All reports and analytics access
 */

const AdminDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminDashboardData = async () => {
      try {
        const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
        
        // Fetch admin-specific dashboard data
        const response = await fetch(`${backendUrl}/api/mvp1/admin/user-management/dashboard-stats`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('daakyi_session_id')}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setDashboardData(data);
        } else {
          console.error('Failed to fetch admin dashboard data');
        }
      } catch (error) {
        console.error('Error fetching admin dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminDashboardData();
  }, []);

  // Mock data for comprehensive admin view
  const adminMetrics = {
    totalUsers: dashboardData?.total_users || 45,
    activeUsers: dashboardData?.active_users || 38,
    pendingUsers: dashboardData?.pending_users || 7,
    totalAssessments: 156,
    completedAssessments: 98,
    inProgressAssessments: 45,
    overdueAssessments: 13,
    systemHealth: 98.7,
    securityAlerts: 3,
    lastBackup: '2 hours ago',
    storageUsed: 72
  };

  const recentActivities = [
    {
      id: 1,
      type: 'user_created',
      description: 'New analyst user created: john.smith@company.com',
      timestamp: '10 minutes ago',
      severity: 'info'
    },
    {
      id: 2,
      type: 'bulk_import',
      description: 'Bulk import completed: 15 users added',
      timestamp: '1 hour ago',
      severity: 'success'
    },
    {
      id: 3,
      type: 'security_alert',
      description: 'Failed login attempts detected from IP: 192.168.1.100',
      timestamp: '2 hours ago',
      severity: 'warning'
    },
    {
      id: 4,
      type: 'assessment_completed',
      description: 'SOC 2 Type II assessment completed by audit team',
      timestamp: '3 hours ago',
      severity: 'success'
    }
  ];

  const quickActions = [
    {
      id: 'create-user',
      title: 'Create User',
      description: 'Add new user with role assignment',
      icon: UserPlus,
      path: '/admin/user-management',
      color: 'var(--daakyi-primary)'
    },
    {
      id: 'bulk-import',
      title: 'Bulk Import',
      description: 'Import multiple users via CSV',
      icon: Upload,
      path: '/admin/bulk-import',
      color: 'var(--daakyi-success)'
    },
    {
      id: 'audit-logs',
      title: 'Audit Logs',
      description: 'Review system access logs',
      icon: Eye,
      path: '/admin/audit-logs',
      color: 'var(--daakyi-secondary)'
    },
    {
      id: 'settings',
      title: 'System Settings',
      description: 'Configure platform settings',
      icon: Settings,
      path: '/admin/settings',
      color: 'var(--daakyi-accent)'
    }
  ];

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <DaakyiCardSkeleton showAvatar={false} lines={2} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <DaakyiCardSkeleton key={i} showAvatar={false} lines={1} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 
            className="text-3xl font-bold"
            style={{ color: 'var(--daakyi-text)' }}
          >
            Admin Dashboard
          </h1>
          <p 
            className="text-lg mt-2"
            style={{ color: 'var(--daakyi-text-secondary)' }}
          >
            Welcome back, {user?.name}. You have full platform control and visibility.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge 
            className="px-3 py-1 text-sm font-medium"
            style={{
              backgroundColor: 'var(--daakyi-primary)',
              color: 'white'
            }}
          >
            Administrator
          </Badge>
        </div>
      </div>

      {/* System Health Alert */}
      {adminMetrics.securityAlerts > 0 && (
        <Card 
          className="border-l-4"
          style={{ 
            borderLeftColor: 'var(--daakyi-error)',
            backgroundColor: 'rgba(239, 68, 68, 0.05)'
          }}
        >
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <AlertTriangle 
                className="w-6 h-6"
                style={{ color: 'var(--daakyi-error)' }}
              />
              <div>
                <div 
                  className="font-semibold"
                  style={{ color: 'var(--daakyi-error)' }}
                >
                  {adminMetrics.securityAlerts} Security Alert(s) Require Attention
                </div>
                <div 
                  className="text-sm"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Review audit logs for suspicious activities
                </div>
              </div>
              <div className="flex-1"></div>
              <Link to="/admin/audit-logs">
                <DaakyiButton variant="secondary" size="sm">
                  Review Alerts
                </DaakyiButton>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Admin Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* User Management Metrics */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Total Users
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {adminMetrics.totalUsers}
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  {adminMetrics.activeUsers} active
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-primary-light)' }}
              >
                <Users 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-primary)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Assessment Metrics */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Assessments
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {adminMetrics.totalAssessments}
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  {adminMetrics.completedAssessments} completed
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-success-light)' }}
              >
                <CheckCircle 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-success)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* System Health */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  System Health
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {adminMetrics.systemHealth}%
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-text-muted)' }}
                >
                  Last backup: {adminMetrics.lastBackup}
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-success-light)' }}
              >
                <Activity 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-success)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Status */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Security Alerts
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: adminMetrics.securityAlerts > 0 ? 'var(--daakyi-error)' : 'var(--daakyi-success)' }}
                >
                  {adminMetrics.securityAlerts}
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-text-muted)' }}
                >
                  {adminMetrics.securityAlerts === 0 ? 'All clear' : 'Requires attention'}
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: adminMetrics.securityAlerts > 0 ? 'rgba(239, 68, 68, 0.1)' : 'var(--daakyi-success-light)' }}
              >
                <Shield 
                  className="w-6 h-6"
                  style={{ color: adminMetrics.securityAlerts > 0 ? 'var(--daakyi-error)' : 'var(--daakyi-success)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 
          className="text-xl font-semibold mb-4"
          style={{ color: 'var(--daakyi-text)' }}
        >
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.id} to={action.path}>
              <Card 
                className="daakyi-card interactive transition-all duration-200 hover:shadow-lg cursor-pointer"
                style={{ borderLeft: `4px solid ${action.color}` }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="p-2 rounded-lg"
                      style={{ backgroundColor: `${action.color}20` }}
                    >
                      <action.icon 
                        className="w-5 h-5"
                        style={{ color: action.color }}
                      />
                    </div>
                    <div className="flex-1">
                      <div 
                        className="font-medium"
                        style={{ color: 'var(--daakyi-text)' }}
                      >
                        {action.title}
                      </div>
                      <div 
                        className="text-xs"
                        style={{ color: 'var(--daakyi-text-muted)' }}
                      >
                        {action.description}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Clock className="w-5 h-5 mr-2" />
              Recent System Activities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div 
                    className={`w-2 h-2 rounded-full mt-2 ${
                      activity.severity === 'success' ? 'bg-green-500' :
                      activity.severity === 'warning' ? 'bg-yellow-500' :
                      activity.severity === 'error' ? 'bg-red-500' :
                      'bg-blue-500'
                    }`}
                  />
                  <div className="flex-1">
                    <p 
                      className="text-sm"
                      style={{ color: 'var(--daakyi-text)' }}
                    >
                      {activity.description}
                    </p>
                    <p 
                      className="text-xs"
                      style={{ color: 'var(--daakyi-text-muted)' }}
                    >
                      {activity.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Resources */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Database className="w-5 h-5 mr-2" />
              System Resources
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span style={{ color: 'var(--daakyi-text-secondary)' }}>Storage Used</span>
                <span style={{ color: 'var(--daakyi-text)' }}>{adminMetrics.storageUsed}%</span>
              </div>
              <DaakyiProgressBar progress={adminMetrics.storageUsed} variant="primary" />
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span style={{ color: 'var(--daakyi-text-secondary)' }}>Assessment Completion</span>
                <span style={{ color: 'var(--daakyi-text)' }}>
                  {Math.round((adminMetrics.completedAssessments / adminMetrics.totalAssessments) * 100)}%
                </span>
              </div>
              <DaakyiProgressBar 
                progress={(adminMetrics.completedAssessments / adminMetrics.totalAssessments) * 100} 
                variant="success" 
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span style={{ color: 'var(--daakyi-text-secondary)' }}>User Activity</span>
                <span style={{ color: 'var(--daakyi-text)' }}>
                  {Math.round((adminMetrics.activeUsers / adminMetrics.totalUsers) * 100)}%
                </span>
              </div>
              <DaakyiProgressBar 
                progress={(adminMetrics.activeUsers / adminMetrics.totalUsers) * 100} 
                variant="info" 
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;