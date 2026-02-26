import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart3,
  TrendingUp,
  Shield,
  AlertTriangle,
  Calendar,
  Target,
  Users,
  CheckCircle2,
  Activity,
  Eye,
  FileText,
  Clock,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  MapPin,
  Download
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import DaakyiButton from '../ui/DaakyiButton';
import { DaakyiProgressBar, DaakyiCardSkeleton } from '../ui/DaakyiLoader';
import DaakyiTooltip from '../ui/DaakyiTooltip';
import { useAuth } from '../../context/AuthContext';

/**
 * Leadership Dashboard - RBAC-UX-VIEWS-002 Compliance
 * 
 * Features:
 * - Organization-wide Compliance Score
 * - Active Risks Summary
 * - Upcoming Audit Deadlines
 * - Framework Coverage Overview (interactive)
 * - Weekly/Monthly Change Metrics
 * - Executive-level visibility across all assessments and teams
 */

const LeadershipDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeadershipDashboardData = async () => {
      try {
        // Fetch leadership-specific dashboard data
        setLoading(false);
        // TODO: Implement actual API call once leadership-specific endpoints are available
      } catch (error) {
        console.error('Error fetching leadership dashboard data:', error);
        setLoading(false);
      }
    };

    fetchLeadershipDashboardData();
  }, []);

  // Mock data for executive/leadership view - organization-wide metrics
  const executiveMetrics = {
    organizationCompliance: 87.5,
    complianceTrend: '+5.2%',
    totalFrameworks: 6,
    activeRisks: 23,
    criticalRisks: 3,
    highRisks: 8,
    mediumRisks: 12,
    upcomingDeadlines: 4,
    teamMembers: 28,
    activeEngagements: 12,
    completedThisMonth: 8,
    averageCompletionTime: 14.5,
    budgetUtilization: 78,
    certificationsPending: 2,
    monthlyProgress: 92,
    weeklyProgress: 95
  };

  const frameworkOverview = [
    {
      framework: 'ISO 27001',
      compliance: 89,
      status: 'Excellent',
      deadline: '2024-03-15',
      team: 'Team Alpha',
      progress: 89,
      riskLevel: 'Low',
      trend: 'up',
      trendValue: '+3.2%'
    },
    {
      framework: 'SOC 2 Type II',
      compliance: 82,
      status: 'On Track',
      deadline: '2024-02-28',
      team: 'Team Beta',
      progress: 82,
      riskLevel: 'Medium',
      trend: 'up',
      trendValue: '+7.5%'
    },
    {
      framework: 'NIST CSF',
      compliance: 91,
      status: 'Excellent',
      deadline: '2024-04-10',
      team: 'Team Gamma',
      progress: 91,
      riskLevel: 'Low',
      trend: 'up',
      trendValue: '+2.1%'
    },
    {
      framework: 'GDPR',
      compliance: 85,
      status: 'Good',
      deadline: '2024-03-20',
      team: 'Team Delta',
      progress: 85,
      riskLevel: 'Low',
      trend: 'stable',
      trendValue: '+0.8%'
    },
    {
      framework: 'PCI DSS',
      compliance: 78,
      status: 'Needs Attention',
      deadline: '2024-02-15',
      team: 'Team Epsilon',
      progress: 78,
      riskLevel: 'High',
      trend: 'down',
      trendValue: '-1.5%'
    },
    {
      framework: 'HIPAA',
      compliance: 93,
      status: 'Excellent',
      deadline: '2024-05-01',
      team: 'Team Zeta',
      progress: 93,
      riskLevel: 'Low',
      trend: 'up',
      trendValue: '+4.7%'
    }
  ];

  const upcomingDeadlines = [
    {
      id: 1,
      title: 'PCI DSS Assessment Final Review',
      framework: 'PCI DSS',
      dueDate: '2024-02-15',
      daysRemaining: 3,
      priority: 'Critical',
      assignedTeam: 'Team Epsilon',
      completionRate: 78,
      status: 'At Risk'
    },
    {
      id: 2,
      title: 'SOC 2 Type II Audit Preparation',
      framework: 'SOC 2',
      dueDate: '2024-02-28',
      daysRemaining: 16,
      priority: 'High',
      assignedTeam: 'Team Beta',
      completionRate: 82,
      status: 'On Track'
    },
    {
      id: 3,
      title: 'ISO 27001 Documentation Review',
      framework: 'ISO 27001',
      dueDate: '2024-03-15',
      daysRemaining: 31,
      priority: 'Medium',
      assignedTeam: 'Team Alpha',
      completionRate: 89,
      status: 'Ahead'
    },
    {
      id: 4,
      title: 'GDPR Privacy Impact Assessment',
      framework: 'GDPR',
      dueDate: '2024-03-20',
      daysRemaining: 36,
      priority: 'Medium',
      assignedTeam: 'Team Delta',
      completionRate: 85,
      status: 'On Track'
    }
  ];

  const activeRisks = [
    {
      id: 1,
      category: 'Data Protection',
      description: 'Inadequate encryption for data at rest',
      severity: 'Critical',
      frameworks: ['GDPR', 'ISO 27001'],
      assignedTo: 'Security Team',
      dueDate: '2024-02-20',
      progress: 45,
      trend: 'improving'
    },
    {
      id: 2,
      category: 'Access Control',
      description: 'Missing multi-factor authentication for admin accounts',
      severity: 'High',
      frameworks: ['SOC 2', 'NIST CSF'],
      assignedTo: 'IT Operations',
      dueDate: '2024-02-25',
      progress: 65,
      trend: 'stable'
    },
    {
      id: 3,
      category: 'Incident Response',
      description: 'Outdated incident response procedures',
      severity: 'High',
      frameworks: ['ISO 27001', 'NIST CSF'],
      assignedTo: 'SecOps Team',
      dueDate: '2024-03-10',
      progress: 30,
      trend: 'concerning'
    }
  ];

  const quickActions = [
    {
      id: 'executive-reports',
      title: 'Executive Reports',
      description: 'Generate comprehensive compliance reports',
      icon: FileText,
      path: '/leadership/reports',
      color: 'var(--daakyi-primary)',
      count: executiveMetrics.completedThisMonth
    },
    {
      id: 'risk-overview',
      title: 'Risk Dashboard',
      description: 'Monitor organization-wide risks',
      icon: Shield,
      path: '/leadership/risks',
      color: 'var(--daakyi-error)',
      count: executiveMetrics.activeRisks
    },
    {
      id: 'team-performance',
      title: 'Team Performance',
      description: 'Review team productivity metrics',
      icon: Users,
      path: '/leadership/teams',
      color: 'var(--daakyi-success)',
      count: executiveMetrics.teamMembers
    },
    {
      id: 'strategic-planning',
      title: 'Strategic Planning',
      description: 'Compliance strategy and roadmap',
      icon: Target,
      path: '/leadership/strategy',
      color: 'var(--daakyi-accent)',
      count: executiveMetrics.totalFrameworks
    }
  ];

  const getRiskColor = (severity) => {
    switch (severity) {
      case 'Critical':
        return 'var(--daakyi-error)';
      case 'High':
        return '#ff6b35';
      case 'Medium':
        return 'var(--daakyi-accent)';
      case 'Low':
        return 'var(--daakyi-success)';
      default:
        return 'var(--daakyi-secondary)';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Excellent':
        return 'var(--daakyi-success)';
      case 'Good':
      case 'On Track':
        return 'var(--daakyi-primary)';
      case 'Needs Attention':
      case 'At Risk':
        return 'var(--daakyi-error)';
      case 'Ahead':
        return 'var(--daakyi-success)';
      default:
        return 'var(--daakyi-secondary)';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'var(--daakyi-error)';
      case 'High':
        return '#ff6b35';
      case 'Medium':
        return 'var(--daakyi-accent)';
      case 'Low':
        return 'var(--daakyi-success)';
      default:
        return 'var(--daakyi-secondary)';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <ArrowUpRight className="w-3 h-3 text-green-500" />;
      case 'down':
        return <ArrowDownRight className="w-3 h-3 text-red-500" />;
      default:
        return <div className="w-3 h-3 bg-gray-400 rounded-full"></div>;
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
            Executive Overview
          </h1>
          <p 
            className="text-lg mt-2"
            style={{ color: 'var(--daakyi-text-secondary)' }}
          >
            Welcome back, {user?.name}. Organization compliance at {executiveMetrics.organizationCompliance}% with {executiveMetrics.activeRisks} active risk items.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge 
            className="px-3 py-1 text-sm font-medium"
            style={{
              backgroundColor: 'var(--daakyi-primary)',
              color: 'white'
            }}
          >
            Executive Leadership
          </Badge>
          <DaakyiButton variant="primary" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </DaakyiButton>
        </div>
      </div>

      {/* Critical Alerts */}
      {executiveMetrics.criticalRisks > 0 && (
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
                  {executiveMetrics.criticalRisks} Critical Risk(s) Require Executive Attention
                </div>
                <div 
                  className="text-sm"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Immediate action needed to maintain compliance certification status
                </div>
              </div>
              <div className="flex-1"></div>
              <Link to="/leadership/risks?filter=critical">
                <DaakyiButton variant="error" size="sm">
                  Review Critical
                </DaakyiButton>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Executive KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Organization-wide Compliance Score */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Organization Compliance
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {executiveMetrics.organizationCompliance}%
                </p>
                <div className="flex items-center mt-1">
                  <ArrowUpRight className="w-3 h-3 text-green-500 mr-1" />
                  <p 
                    className="text-xs"
                    style={{ color: 'var(--daakyi-success)' }}
                  >
                    {executiveMetrics.complianceTrend} this month
                  </p>
                </div>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-primary-light)' }}
              >
                <Shield 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-primary)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Risks Summary */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Active Risks
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {executiveMetrics.activeRisks}
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: executiveMetrics.criticalRisks > 0 ? 'var(--daakyi-error)' : 'var(--daakyi-success)' }}
                >
                  {executiveMetrics.criticalRisks} critical
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
              >
                <AlertTriangle 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-error)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Audit Deadlines */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Upcoming Deadlines
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {executiveMetrics.upcomingDeadlines}
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-accent)' }}
                >
                  Next: PCI DSS (3 days)
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-accent-light)' }}
              >
                <Calendar 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-accent)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Weekly/Monthly Progress */}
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
                  {executiveMetrics.weeklyProgress}%
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  Monthly: {executiveMetrics.monthlyProgress}%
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
          Executive Actions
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Framework Coverage Overview (Interactive) */}
        <Card className="daakyi-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle 
                className="flex items-center"
                style={{ color: 'var(--daakyi-text)' }}
              >
                <BarChart3 className="w-5 h-5 mr-2" />
                Framework Coverage Overview
              </CardTitle>
              <Link to="/leadership/frameworks">
                <DaakyiButton variant="ghost" size="sm">
                  View Details
                </DaakyiButton>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {frameworkOverview.map((framework, index) => (
              <Card 
                key={index}
                className="p-4"
                style={{ 
                  backgroundColor: 'var(--daakyi-background-alt)',
                  borderLeft: `4px solid ${getStatusColor(framework.status)}`
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 
                        className="font-semibold"
                        style={{ color: 'var(--daakyi-text)' }}
                      >
                        {framework.framework}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <Badge 
                          className="text-xs"
                          style={{ backgroundColor: getStatusColor(framework.status), color: 'white' }}
                        >
                          {framework.status}
                        </Badge>
                        <Badge 
                          variant="outline"
                          className="text-xs"
                          style={{ borderColor: getRiskColor(framework.riskLevel), color: getRiskColor(framework.riskLevel) }}
                        >
                          {framework.riskLevel} Risk
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div 
                        className="text-lg font-bold"
                        style={{ color: 'var(--daakyi-text)' }}
                      >
                        {framework.compliance}%
                      </div>
                      <div className="flex items-center text-xs">
                        {getTrendIcon(framework.trend)}
                        <span 
                          className="ml-1"
                          style={{ color: framework.trend === 'up' ? 'var(--daakyi-success)' : framework.trend === 'down' ? 'var(--daakyi-error)' : 'var(--daakyi-text-muted)' }}
                        >
                          {framework.trendValue}
                        </span>
                      </div>
                    </div>
                  </div>

                  <DaakyiProgressBar 
                    progress={framework.progress} 
                    variant={framework.progress >= 85 ? 'success' : framework.progress >= 70 ? 'primary' : 'error'} 
                  />

                  <div className="flex items-center justify-between text-xs" style={{ color: 'var(--daakyi-text-secondary)' }}>
                    <span>{framework.team}</span>
                    <span>Due: {framework.deadline}</span>
                  </div>
                </div>
              </Card>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming Deadlines Detail */}
        <div className="space-y-6">
          <Card className="daakyi-card">
            <CardHeader>
              <CardTitle 
                className="flex items-center"
                style={{ color: 'var(--daakyi-text)' }}
              >
                <Clock className="w-5 h-5 mr-2" />
                Upcoming Audit Deadlines
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {upcomingDeadlines.slice(0, 3).map((deadline) => (
                <Card 
                  key={deadline.id}
                  className="p-4"
                  style={{ 
                    backgroundColor: 'var(--daakyi-background-alt)',
                    borderLeft: `4px solid ${getPriorityColor(deadline.priority)}`
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h4 
                          className="font-medium"
                          style={{ color: 'var(--daakyi-text)' }}
                        >
                          {deadline.title}
                        </h4>
                        <div className="flex items-center space-x-2">
                          <Badge 
                            className="text-xs"
                            style={{ backgroundColor: getPriorityColor(deadline.priority), color: 'white' }}
                          >
                            {deadline.priority}
                          </Badge>
                          <Badge 
                            variant="outline"
                            className="text-xs"
                            style={{ borderColor: getStatusColor(deadline.status), color: getStatusColor(deadline.status) }}
                          >
                            {deadline.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div 
                          className="text-lg font-bold"
                          style={{ color: deadline.daysRemaining <= 7 ? 'var(--daakyi-error)' : 'var(--daakyi-text)' }}
                        >
                          {deadline.daysRemaining}d
                        </div>
                        <div 
                          className="text-xs"
                          style={{ color: 'var(--daakyi-text-muted)' }}
                        >
                          remaining
                        </div>
                      </div>
                    </div>

                    <DaakyiProgressBar 
                      progress={deadline.completionRate} 
                      variant={deadline.completionRate >= 85 ? 'success' : deadline.completionRate >= 70 ? 'primary' : 'error'} 
                    />

                    <div className="flex items-center justify-between text-xs" style={{ color: 'var(--daakyi-text-secondary)' }}>
                      <span>{deadline.assignedTeam}</span>
                      <span>{deadline.completionRate}% complete</span>
                    </div>
                  </div>
                </Card>
              ))}
              
              <div className="pt-2">
                <Link to="/leadership/deadlines">
                  <DaakyiButton variant="ghost" size="sm" className="w-full">
                    View All Deadlines
                  </DaakyiButton>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Active Risks Summary */}
          <Card className="daakyi-card">
            <CardHeader>
              <CardTitle 
                className="flex items-center"
                style={{ color: 'var(--daakyi-text)' }}
              >
                <AlertTriangle className="w-5 h-5 mr-2" />
                Active Risks Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeRisks.map((risk) => (
                <Card 
                  key={risk.id}
                  className="p-4"
                  style={{ 
                    backgroundColor: 'var(--daakyi-background-alt)',
                    borderLeft: `4px solid ${getRiskColor(risk.severity)}`
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h4 
                          className="font-medium"
                          style={{ color: 'var(--daakyi-text)' }}
                        >
                          {risk.category}
                        </h4>
                        <p 
                          className="text-sm"
                          style={{ color: 'var(--daakyi-text-secondary)' }}
                        >
                          {risk.description}
                        </p>
                        <div className="flex items-center space-x-2">
                          <Badge 
                            className="text-xs"
                            style={{ backgroundColor: getRiskColor(risk.severity), color: 'white' }}
                          >
                            {risk.severity}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div 
                          className="text-sm font-bold"
                          style={{ color: 'var(--daakyi-text)' }}
                        >
                          {risk.progress}%
                        </div>
                        <div 
                          className="text-xs"
                          style={{ color: 'var(--daakyi-text-muted)' }}
                        >
                          resolved
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs" style={{ color: 'var(--daakyi-text-secondary)' }}>
                      <span>{risk.assignedTo}</span>
                      <span>Due: {risk.dueDate}</span>
                    </div>
                  </div>
                </Card>
              ))}
              
              <div className="pt-2">
                <Link to="/leadership/risks">
                  <DaakyiButton variant="ghost" size="sm" className="w-full">
                    View Risk Dashboard
                  </DaakyiButton>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LeadershipDashboard;