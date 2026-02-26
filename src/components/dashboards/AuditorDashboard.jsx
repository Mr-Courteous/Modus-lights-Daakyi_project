import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Shield, 
  Eye, 
  MessageSquare, 
  FileCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingDown,
  TrendingUp,
  Search,
  Filter,
  Calendar,
  BarChart3,
  Users,
  Star
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import DaakyiButton from '../ui/DaakyiButton';
import { DaakyiProgressBar, DaakyiCardSkeleton } from '../ui/DaakyiLoader';
import DaakyiTooltip from '../ui/DaakyiTooltip';
import { useAuth } from '../../context/AuthContext';

/**
 * Auditor Dashboard - RBAC-UX-VIEWS-002 Compliance
 * 
 * Features:
 * - Read/review-only access to submitted assessments
 * - Audit trails and evidence validation capabilities  
 * - Risk ratings review and approval workflow
 * - Comments/feedback system for analyst collaboration
 * - No user management or assessment creation abilities
 */

const AuditorDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuditorDashboardData = async () => {
      try {
        // Fetch auditor-specific dashboard data
        setLoading(false);
        // TODO: Implement actual API call once auditor-specific endpoints are available
      } catch (error) {
        console.error('Error fetching auditor dashboard data:', error);
        setLoading(false);
      }
    };

    fetchAuditorDashboardData();
  }, []);

  // Mock data for auditor view - focused on review and validation tasks
  const auditorMetrics = {
    submittedAssessments: 15,
    reviewedAssessments: 12,
    pendingReviews: 3,
    highRiskFindings: 8,
    mediumRiskFindings: 23,
    lowRiskFindings: 45,
    evidenceReviewed: 156,
    evidencePending: 28,
    feedbackProvided: 47,
    averageReviewTime: '2.3 days',
    complianceRate: 87
  };

  const pendingReviews = [
    {
      id: 1,
      title: 'SOC 2 Type II - Data Processing Controls',
      framework: 'SOC 2',
      submittedBy: 'Sarah Johnson',
      submittedDate: '2024-01-10',
      priority: 'High',
      evidenceCount: 15,
      riskLevel: 'Medium',
      lastActivity: '2 hours ago',
      completionRate: 95
    },
    {
      id: 2,
      title: 'NIST CSF - Detect Function Assessment',
      framework: 'NIST CSF',
      submittedBy: 'Mike Chen',
      submittedDate: '2024-01-09',
      priority: 'Medium',
      evidenceCount: 22,
      riskLevel: 'Low',
      lastActivity: '1 day ago',
      completionRate: 88
    },
    {
      id: 3,
      title: 'ISO 27001 - Risk Management Process',
      framework: 'ISO 27001',
      submittedBy: 'Jennifer Davis',
      submittedDate: '2024-01-08',
      priority: 'High',
      evidenceCount: 18,
      riskLevel: 'High',
      lastActivity: '3 days ago',
      completionRate: 92
    }
  ];

  const recentlyReviewed = [
    {
      id: 4,
      title: 'PCI DSS - Payment Processing Security',
      framework: 'PCI DSS',
      reviewedDate: '2024-01-09',
      outcome: 'Approved',
      riskRating: 'Low',
      feedbackProvided: true
    },
    {
      id: 5,
      title: 'GDPR - Data Protection Impact Assessment',
      framework: 'GDPR',
      reviewedDate: '2024-01-08',
      outcome: 'Requires Revision',
      riskRating: 'Medium',
      feedbackProvided: true
    },
    {
      id: 6,
      title: 'HIPAA - Administrative Safeguards',
      framework: 'HIPAA',
      reviewedDate: '2024-01-07',
      outcome: 'Approved',
      riskRating: 'Low',
      feedbackProvided: true
    }
  ];

  const quickActions = [
    {
      id: 'pending-reviews',
      title: 'Pending Reviews',
      description: 'Assessment submissions awaiting review',
      icon: Eye,
      path: '/auditor/pending-reviews',
      color: 'var(--daakyi-primary)',
      count: auditorMetrics.pendingReviews
    },
    {
      id: 'evidence-validation',
      title: 'Evidence Validation',
      description: 'Review and validate uploaded evidence',
      icon: FileCheck,
      path: '/auditor/evidence-review',
      color: 'var(--daakyi-success)',
      count: auditorMetrics.evidencePending
    },
    {
      id: 'risk-assessment',
      title: 'Risk Assessment',
      description: 'Review risk ratings and findings',
      icon: AlertTriangle,
      path: '/auditor/risk-review',
      color: 'var(--daakyi-error)',
      count: auditorMetrics.highRiskFindings
    },
    {
      id: 'feedback-center',
      title: 'Feedback Center',
      description: 'Provide comments and guidance',
      icon: MessageSquare,
      path: '/auditor/feedback',
      color: 'var(--daakyi-accent)',
      count: auditorMetrics.feedbackProvided
    }
  ];

  const getRiskColor = (risk) => {
    switch (risk) {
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

  const getOutcomeColor = (outcome) => {
    switch (outcome) {
      case 'Approved':
        return 'var(--daakyi-success)';
      case 'Requires Revision':
        return 'var(--daakyi-accent)';
      case 'Rejected':
        return 'var(--daakyi-error)';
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
            Audit Review Dashboard
          </h1>
          <p 
            className="text-lg mt-2"
            style={{ color: 'var(--daakyi-text-secondary)' }}
          >
            Welcome back, {user?.name}. You have {auditorMetrics.pendingReviews} submissions awaiting review.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge 
            className="px-3 py-1 text-sm font-medium"
            style={{
              backgroundColor: 'var(--daakyi-secondary)',
              color: 'white'
            }}
          >
            Security Auditor
          </Badge>
        </div>
      </div>

      {/* High Priority Alert */}
      {auditorMetrics.highRiskFindings > 5 && (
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
                  {auditorMetrics.highRiskFindings} High-Risk Findings Require Immediate Review
                </div>
                <div 
                  className="text-sm"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  These findings may impact compliance certification
                </div>
              </div>
              <div className="flex-1"></div>
              <Link to="/auditor/risk-review?filter=high">
                <DaakyiButton variant="error" size="sm">
                  Review High Risk
                </DaakyiButton>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Auditor Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Pending Reviews */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Pending Reviews
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {auditorMetrics.pendingReviews}
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-primary)' }}
                >
                  Awaiting your review
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-primary-light)' }}
              >
                <Eye 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-primary)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Findings */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  High Risk Findings
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {auditorMetrics.highRiskFindings}
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-error)' }}
                >
                  Requires attention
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

        {/* Evidence Reviewed */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Evidence Reviewed
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {auditorMetrics.evidenceReviewed}
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: auditorMetrics.evidencePending > 0 ? 'var(--daakyi-accent)' : 'var(--daakyi-success)' }}
                >
                  {auditorMetrics.evidencePending} pending
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-success-light)' }}
              >
                <FileCheck 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-success)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Compliance Rate */}
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Compliance Rate
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {auditorMetrics.complianceRate}%
                </p>
                <p 
                  className="text-xs mt-1 flex items-center"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +3% this month
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-success-light)' }}
              >
                <CheckCircle2 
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
          Review Actions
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

      {/* Main Content: Pending Reviews & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Reviews */}
        <Card className="daakyi-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle 
                className="flex items-center"
                style={{ color: 'var(--daakyi-text)' }}
              >
                <Clock className="w-5 h-5 mr-2" />
                Pending Reviews
              </CardTitle>
              <Link to="/auditor/pending-reviews">
                <DaakyiButton variant="ghost" size="sm">
                  View All
                </DaakyiButton>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingReviews.map((review) => (
              <Card 
                key={review.id}
                className="p-4"
                style={{ 
                  backgroundColor: 'var(--daakyi-background-alt)',
                  borderLeft: `4px solid ${getRiskColor(review.riskLevel)}`
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 
                        className="font-semibold"
                        style={{ color: 'var(--daakyi-text)' }}
                      >
                        {review.title}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <Badge 
                          className="text-xs"
                          style={{ backgroundColor: getRiskColor(review.riskLevel), color: 'white' }}
                        >
                          {review.riskLevel} Risk
                        </Badge>
                        <Badge 
                          variant="outline"
                          className="text-xs"
                          style={{ borderColor: getPriorityColor(review.priority), color: getPriorityColor(review.priority) }}
                        >
                          {review.priority}
                        </Badge>
                        <span 
                          className="text-xs"
                          style={{ color: 'var(--daakyi-text-muted)' }}
                        >
                          {review.framework}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div 
                        className="text-sm font-medium"
                        style={{ color: 'var(--daakyi-text)' }}
                      >
                        {review.completionRate}%
                      </div>
                      <div 
                        className="text-xs"
                        style={{ color: 'var(--daakyi-text-muted)' }}
                      >
                        Complete
                      </div>
                    </div>
                  </div>

                  <div className="text-xs space-y-1" style={{ color: 'var(--daakyi-text-secondary)' }}>
                    <div>Submitted by: <strong>{review.submittedBy}</strong></div>
                    <div>Submitted: {review.submittedDate}</div>
                    <div>Evidence: {review.evidenceCount} items</div>
                    <div>Last Activity: {review.lastActivity}</div>
                  </div>

                  <div className="flex justify-between items-center">
                    <DaakyiProgressBar 
                      progress={review.completionRate} 
                      variant={review.completionRate >= 90 ? 'success' : 'primary'} 
                      className="flex-1 mr-4"
                    />
                    <Link to={`/auditor/review/${review.id}`}>
                      <DaakyiButton variant="primary" size="sm">
                        Review
                      </DaakyiButton>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </CardContent>
        </Card>

        {/* Recently Reviewed */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Recently Reviewed
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentlyReviewed.map((reviewed) => (
              <Card 
                key={reviewed.id}
                className="p-4"
                style={{ 
                  backgroundColor: 'var(--daakyi-background-alt)',
                  borderLeft: `4px solid ${getOutcomeColor(reviewed.outcome)}`
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h4 
                        className="font-medium"
                        style={{ color: 'var(--daakyi-text)' }}
                      >
                        {reviewed.title}
                      </h4>
                      <div className="flex items-center space-x-2">
                        <Badge 
                          className="text-xs"
                          style={{ backgroundColor: getOutcomeColor(reviewed.outcome), color: 'white' }}
                        >
                          {reviewed.outcome}
                        </Badge>
                        <Badge 
                          variant="outline"
                          className="text-xs"
                          style={{ borderColor: getRiskColor(reviewed.riskRating), color: getRiskColor(reviewed.riskRating) }}
                        >
                          {reviewed.riskRating} Risk
                        </Badge>
                      </div>
                    </div>
                    {reviewed.feedbackProvided && (
                      <DaakyiTooltip content="Feedback provided to analyst">
                        <MessageSquare 
                          className="w-4 h-4"
                          style={{ color: 'var(--daakyi-success)' }}
                        />
                      </DaakyiTooltip>
                    )}
                  </div>
                  
                  <div className="text-xs" style={{ color: 'var(--daakyi-text-muted)' }}>
                    <div>{reviewed.framework} • Reviewed {reviewed.reviewedDate}</div>
                  </div>
                </div>
              </Card>
            ))}
            
            <div className="pt-2">
              <Link to="/auditor/reviewed">
                <DaakyiButton variant="ghost" size="sm" className="w-full">
                  View Review History
                </DaakyiButton>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AuditorDashboard;