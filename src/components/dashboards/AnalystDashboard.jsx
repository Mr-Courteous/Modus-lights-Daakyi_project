import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Upload,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Bell,
  Calendar,
  Target,
  TrendingUp,
  BookOpen,
  User,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import DaakyiButton from '../ui/DaakyiButton';
import { DaakyiProgressBar, DaakyiCardSkeleton } from '../ui/DaakyiLoader';
import DaakyiTooltip from '../ui/DaakyiTooltip';
import { useAuth } from '../../context/AuthContext';

/**
 * Analyst Dashboard - RBAC-UX-VIEWS-002 Compliance
 * 
 * Features:
 * - Access limited to assigned assessments and evidence
 * - Assessment status tracking and progress monitoring
 * - Evidence upload capabilities
 * - Collaboration threads and notifications
 * - Task-focused workflow interface
 */

const AnalystDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalystDashboardData = async () => {
      try {
        // Fetch analyst-specific dashboard data
        setLoading(false);
        // TODO: Implement actual API call once analyst-specific endpoints are available
      } catch (error) {
        console.error('Error fetching analyst dashboard data:', error);
        setLoading(false);
      }
    };

    fetchAnalystDashboardData();
  }, []);

  // Mock data for analyst view - focused on assigned tasks and assessments
  const analystMetrics = {
    assignedAssessments: 8,
    completedAssessments: 3,
    inProgressAssessments: 4,
    overdueAssessments: 1,
    pendingEvidenceUploads: 12,
    completedUploads: 28,
    activeCollaborations: 5,
    unreadNotifications: 7,
    upcomingDeadlines: 3,
    weeklyProgress: 75
  };

  const myAssessments = [
    {
      id: 1,
      title: 'SOC 2 Type II - Access Controls',
      framework: 'SOC 2',
      status: 'In Progress',
      progress: 65,
      dueDate: '2024-01-15',
      priority: 'High',
      lastUpdated: '2 hours ago',
      evidenceRequired: 8,
      evidenceUploaded: 5
    },
    {
      id: 2,
      title: 'NIST CSF - Identify Function Review',
      framework: 'NIST CSF',
      status: 'Pending Review',
      progress: 95,
      dueDate: '2024-01-12',
      priority: 'Medium',
      lastUpdated: '1 day ago',
      evidenceRequired: 12,
      evidenceUploaded: 12
    },
    {
      id: 3,
      title: 'ISO 27001 - Information Security Policy',
      framework: 'ISO 27001',
      status: 'In Progress',
      progress: 30,
      dueDate: '2024-01-20',
      priority: 'Medium',
      lastUpdated: '3 hours ago',
      evidenceRequired: 15,
      evidenceUploaded: 4
    }
  ];

  const recentNotifications = [
    {
      id: 1,
      type: 'deadline',
      message: 'SOC 2 assessment due in 2 days',
      timestamp: '30 minutes ago',
      priority: 'high'
    },
    {
      id: 2,
      type: 'comment',
      message: 'New comment on NIST CSF assessment',
      timestamp: '2 hours ago',
      priority: 'medium'
    },
    {
      id: 3,
      type: 'approval',
      message: 'Evidence approved for ISO 27001 control A.8.1.1',
      timestamp: '1 day ago',
      priority: 'low'
    }
  ];

  const quickActions = [
    {
      id: 'upload-evidence',
      title: 'Upload Evidence',
      description: 'Add documentation for current assessments',
      icon: Upload,
      path: '/analyst/evidence-upload',
      color: 'var(--daakyi-primary)',
      count: analystMetrics.pendingEvidenceUploads
    },
    {
      id: 'my-assessments',
      title: 'My Assessments',
      description: 'View and continue assigned assessments',
      icon: FileText,
      path: '/analyst/assessments',
      color: 'var(--daakyi-success)',
      count: analystMetrics.inProgressAssessments
    },
    {
      id: 'collaborations',
      title: 'Collaboration',
      description: 'Review comments and discussions',
      icon: MessageSquare,
      path: '/analyst/collaboration',
      color: 'var(--daakyi-accent)',
      count: analystMetrics.activeCollaborations
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Check updates and alerts',
      icon: Bell,
      path: '/analyst/notifications',
      color: 'var(--daakyi-secondary)',
      count: analystMetrics.unreadNotifications
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'var(--daakyi-success)';
      case 'In Progress':
        return 'var(--daakyi-primary)';
      case 'Pending Review':
        return 'var(--daakyi-accent)';
      case 'Overdue':
        return 'var(--daakyi-error)';
      default:
        return 'var(--daakyi-secondary)';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High':
        return 'var(--daakyi-error)';
      case 'Medium':
        return 'var(--daakyi-accent)';
      case 'Low':
        return 'var(--daakyi-success)';
      default:
        return 'var(--daakyi-secondary)';
    }
  };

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
            My Workspace
          </h1>
          <p
            className="text-lg mt-2"
            style={{ color: 'var(--daakyi-text-secondary)' }}
          >
            Welcome back, {user?.name}. You have {analystMetrics.assignedAssessments} assessments assigned.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge
            className="px-3 py-1 text-sm font-medium"
            style={{
              backgroundColor: 'var(--daakyi-info)',
              color: 'white'
            }}
          >
            Security Analyst
          </Badge>
        </div>
      </div>

      {/* Urgent Tasks Alert */}
      {analystMetrics.overdueAssessments > 0 && (
        <Card
          className="border-l-4"
          style={{
            borderLeftColor: 'var(--daakyi-error)',
            backgroundColor: 'rgba(239, 68, 68, 0.05)'
          }}
        >
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <AlertCircle
                className="w-6 h-6"
                style={{ color: 'var(--daakyi-error)' }}
              />
              <div>
                <div
                  className="font-semibold"
                  style={{ color: 'var(--daakyi-error)' }}
                >
                  {analystMetrics.overdueAssessments} Overdue Assessment(s) Require Immediate Attention
                </div>
                <div
                  className="text-sm"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Complete evidence uploads and submit for review
                </div>
              </div>
              <div className="flex-1"></div>
              <Link to="/analyst/assessments?filter=overdue">
                <DaakyiButton variant="error" size="sm">
                  View Overdue
                </DaakyiButton>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analyst Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* My Assessments */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  My Assessments
                </p>
                <p
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {analystMetrics.assignedAssessments}
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  {analystMetrics.completedAssessments} completed
                </p>
              </div>
              <div
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-primary-light)' }}
              >
                <FileText
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-primary)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Evidence Uploads */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Evidence Uploads
                </p>
                <p
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {analystMetrics.completedUploads}
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: analystMetrics.pendingEvidenceUploads > 0 ? 'var(--daakyi-accent)' : 'var(--daakyi-success)' }}
                >
                  {analystMetrics.pendingEvidenceUploads} pending
                </p>
              </div>
              <div
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-success-light)' }}
              >
                <Upload
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-success)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Collaborations */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Collaborations
                </p>
                <p
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {analystMetrics.activeCollaborations}
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-info)' }}
                >
                  Active discussions
                </p>
              </div>
              <div
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-accent-light)' }}
              >
                <MessageSquare
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-accent)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Progress */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Weekly Progress
                </p>
                <p
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {analystMetrics.weeklyProgress}%
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  On track this week
                </p>
              </div>
              <div
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-success-light)' }}
              >
                <TrendingUp
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-success)' }}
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
                  <div className="flex items-center justify-between">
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
                      <div>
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
                    {action.count > 0 && (
                      <Badge
                        className="text-xs font-bold"
                        style={{
                          backgroundColor: action.color,
                          color: 'white'
                        }}
                      >
                        {action.count}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* My Assessments & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Current Assessments */}
        <div className="lg:col-span-2">
          <Card className="daakyi-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle
                  className="flex items-center"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  <Target className="w-5 h-5 mr-2" />
                  My Current Assessments
                </CardTitle>
                <Link to="/analyst/assessments">
                  <DaakyiButton variant="ghost" size="sm">
                    View All
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </DaakyiButton>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {myAssessments.map((assessment) => (
                <Card
                  key={assessment.id}
                  className="p-4"
                  style={{
                    backgroundColor: 'var(--daakyi-background-alt)',
                    borderLeft: `4px solid ${getStatusColor(assessment.status)}`
                  }}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h3
                          className="font-semibold"
                          style={{ color: 'var(--daakyi-text)' }}
                        >
                          {assessment.title}
                        </h3>
                        <div className="flex items-center space-x-2">
                          <Badge
                            className="text-xs"
                            style={{ backgroundColor: getStatusColor(assessment.status), color: 'white' }}
                          >
                            {assessment.status}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="text-xs"
                            style={{ borderColor: getPriorityColor(assessment.priority), color: getPriorityColor(assessment.priority) }}
                          >
                            {assessment.priority}
                          </Badge>
                          <span
                            className="text-xs"
                            style={{ color: 'var(--daakyi-text-muted)' }}
                          >
                            {assessment.framework}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className="text-lg font-bold"
                          style={{ color: 'var(--daakyi-text)' }}
                        >
                          {assessment.progress}%
                        </div>
                        <div
                          className="text-xs"
                          style={{ color: 'var(--daakyi-text-muted)' }}
                        >
                          Due {assessment.dueDate}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <DaakyiProgressBar
                        progress={assessment.progress}
                        variant={assessment.progress >= 90 ? 'success' : assessment.progress >= 50 ? 'primary' : 'error'}
                      />

                      <div className="flex items-center justify-between text-xs">
                        <span style={{ color: 'var(--daakyi-text-secondary)' }}>
                          Evidence: {assessment.evidenceUploaded}/{assessment.evidenceRequired} uploaded
                        </span>
                        <span style={{ color: 'var(--daakyi-text-muted)' }}>
                          Updated {assessment.lastUpdated}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Link to={`/analyst/assessments/${assessment.id}`}>
                        <DaakyiButton variant="secondary" size="sm">
                          Continue Work
                        </DaakyiButton>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Recent Notifications */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Bell className="w-5 h-5 mr-2" />
              Recent Notifications
              {analystMetrics.unreadNotifications > 0 && (
                <Badge
                  className="ml-2 text-xs"
                  style={{ backgroundColor: 'var(--daakyi-error)', color: 'white' }}
                >
                  {analystMetrics.unreadNotifications}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentNotifications.map((notification) => (
                <div key={notification.id} className="flex items-start space-x-3">
                  <div
                    className={`w-2 h-2 rounded-full mt-2 ${notification.priority === 'high' ? 'bg-red-500' :
                        notification.priority === 'medium' ? 'bg-yellow-500' :
                          'bg-green-500'
                      }`}
                  />
                  <div className="flex-1">
                    <p
                      className="text-sm"
                      style={{ color: 'var(--daakyi-text)' }}
                    >
                      {notification.message}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: 'var(--daakyi-text-muted)' }}
                    >
                      {notification.timestamp}
                    </p>
                  </div>
                </div>
              ))}

              <div className="pt-2">
                <Link to="/analyst/notifications">
                  <DaakyiButton variant="ghost" size="sm" className="w-full">
                    View All Notifications
                  </DaakyiButton>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AnalystDashboard;