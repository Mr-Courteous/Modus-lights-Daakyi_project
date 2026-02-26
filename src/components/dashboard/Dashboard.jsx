import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import WorkflowProgressIndicator from '../common/WorkflowProgressIndicator';
import ContextualActionPanel from '../common/ContextualActionPanel';
import {
  TrendingUp,
  FileText,
  CheckCircle,
  Clock,
  AlertTriangle,
  Upload,
  Shield,
  Zap,
  Activity,
  BarChart3,
  Users,
  Calendar,
  Target
} from 'lucide-react';
import { mockDashboardMetrics, mockAssessments, mockAIStatus, mockTeamMembers } from '../../data/mockData';
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminUserCreation from '../admin/AdminUserCreation';


const Dashboard = () => {

  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && user) {
      switch (user.role) {
        case 'admin':
          navigate('/dashboard', { replace: true });
          break;
        case 'leadership':
          navigate('/leadership', { replace: true });
          break;
        case 'analyst':
          navigate('/analyst', { replace: true });
          break;
        case 'auditor':
          navigate('/auditor', { replace: true });
          break;
        default:
          // Fallback to a generic welcome page for unassigned roles.
          // This is a safety net.
          console.log('User role not recognized. Displaying generic content.');
      }
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('admin_create')) {
      const el = document.querySelector('.admin-actions');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const input = el.querySelector('input');
        if (input) input.focus();
      }
    }
  }, [location.search]);
  const [metrics] = useState(mockDashboardMetrics);
  const [recentAssessments] = useState(mockAssessments.slice(0, 3));
  const [aiStatus] = useState(mockAIStatus);
  const [teamMembers] = useState(mockTeamMembers.slice(0, 4));
  const [showContextualPanel, setShowContextualPanel] = useState(true);

  const MetricCard = ({ icon: Icon, title, value, subtitle, trend, color = "from-blue-600 to-blue-700" }) => (
    <Card
      className="transition-all duration-300 hover:scale-105 hover:shadow-lg group"
      role="region"
      aria-label={`${title} metric: ${value}`}
      aria-describedby={`metric-${title.replace(/\s+/g, '-').toLowerCase()}-description`}
      style={{
        backgroundColor: 'var(--daakyi-background-card)',
        borderColor: 'var(--daakyi-border)',
        boxShadow: '0 1px 3px 0 var(--daakyi-shadow)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--daakyi-primary)';
        e.currentTarget.style.boxShadow = '0 4px 12px 0 rgba(37, 99, 235, 0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--daakyi-border)';
        e.currentTarget.style.boxShadow = '0 1px 3px 0 var(--daakyi-shadow)';
      }}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div
              className="text-2xl font-bold"
              aria-label={`Value: ${value}`}
              style={{ color: 'var(--daakyi-text)' }}
            >
              {value}
            </div>
            <div
              className="text-sm font-medium"
              style={{ color: 'var(--daakyi-text-secondary)' }}
            >
              {title}
            </div>
            {subtitle && (
              <div
                className="text-xs"
                id={`metric-${title.replace(/\s+/g, '-').toLowerCase()}-description`}
                style={{ color: 'var(--daakyi-text-muted)' }}
              >
                {subtitle}
              </div>
            )}
            {trend && (
              <div
                className={`text-xs font-medium ${trend > 0 ? 'text-green-600' : 'text-red-500'}`}
                aria-label={`Trend: ${trend > 0 ? 'increased' : 'decreased'} by ${Math.abs(trend)} percent from last month`}
              >
                {trend > 0 ? '↗' : '↘'} {Math.abs(trend)}% from last month
              </div>
            )}
          </div>
          <div
            className={`p-3 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300`}
            style={{ background: 'var(--daakyi-gradient-primary)' }}
          >
            <Icon className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const QuickActionCard = ({ icon: Icon, title, description, to, primary = false }) => (
    <Link
      to={to}
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded-lg"
      aria-label={`${title}: ${description}`}
    >
      <Card className={`h-full transition-all duration-300 hover:scale-105 focus-within:scale-105 ${primary
        ? 'hover:shadow-2xl'
        : 'hover:shadow-lg'
        }`}
        style={primary ? {
          background: 'var(--daakyi-gradient-primary)',
          borderColor: 'var(--daakyi-primary)',
          boxShadow: '0 4px 12px 0 rgba(37, 99, 235, 0.25)'
        } : {
          backgroundColor: 'var(--daakyi-background-card)',
          borderColor: 'var(--daakyi-border)'
        }}
        onMouseEnter={(e) => {
          if (!primary) {
            e.currentTarget.style.borderColor = 'var(--daakyi-primary)';
            e.currentTarget.style.boxShadow = '0 4px 12px 0 rgba(37, 99, 235, 0.15)';
          }
        }}
        onMouseLeave={(e) => {
          if (!primary) {
            e.currentTarget.style.borderColor = 'var(--daakyi-border)';
            e.currentTarget.style.boxShadow = '0 1px 3px 0 var(--daakyi-shadow)';
          }
        }}
      >
        <CardContent className="p-6 h-full flex flex-col">
          <div className={`p-3 rounded-xl mb-4 inline-block w-fit ${primary ? 'bg-white/20' : ''
            }`}
            style={!primary ? { background: 'var(--daakyi-gradient-primary)' } : {}}
          >
            <Icon className={`h-6 w-6 ${primary ? 'text-white' : 'text-white'}`} aria-hidden="true" />
          </div>
          <div className="flex-grow">
            <h3 className={`font-semibold mb-2 ${primary ? 'text-white' : ''}`}
              style={!primary ? { color: 'var(--daakyi-text)' } : {}}
            >
              {title}
            </h3>
            <p className={`text-sm ${primary ? 'text-white/80' : ''}`}
              style={!primary ? { color: 'var(--daakyi-text-secondary)' } : {}}
            >
              {description}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );

  return (
    <div
      className="min-h-screen transition-colors duration-200"
      style={{ backgroundColor: 'var(--daakyi-background)' }}
    >
      {/* Workflow Progress Indicator */}
      <WorkflowProgressIndicator
        currentPhase="assess"
        overallProgress={65}
      />

      {/* Contextual Action Panel */}
      {/* <ContextualActionPanel
        userRole="analyst"
        currentModule="dashboard"
        isVisible={showContextualPanel}
        onToggle={setShowContextualPanel}
      /> */}

      {/* AI Enhancement Banner */}
      <div
        className="shadow-sm"
        role="banner"
        aria-label="AI Enhancement Announcement"
        style={{ background: 'var(--daakyi-gradient-primary)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-start space-x-4">
            <div className="p-2 bg-white/20 rounded-lg">
              <Zap className="h-6 w-6 text-white animate-pulse" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h2 className="text-xl font-bold text-white">AI-Powered Compliance Intelligence is LIVE!</h2>
              </div>
              <p className="text-white/90 text-sm leading-relaxed">
                Your CompaaS platform now features <strong>DAAKYI AI</strong> for intelligent document analysis,
                automated control mapping, gap analysis, and expert remediation recommendations.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Key Metrics */}
        <section aria-labelledby="metrics-heading">
          <h2 id="metrics-heading" className="sr-only">Dashboard Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              icon={FileText}
              title="Total Assessments"
              value={metrics.organizationOverview.totalAssessments}
              subtitle="Active & Completed"
              trend={12}
              color="from-blue-600 to-blue-700"
            />
            <MetricCard
              icon={Activity}
              title="Active Assessments"
              value={metrics.organizationOverview.activeAssessments}
              subtitle="In Progress"
              trend={8}
              color="from-blue-500 to-blue-600"
            />
            <MetricCard
              icon={CheckCircle}
              title="Avg Compliance"
              value={`${metrics.organizationOverview.averageComplianceScore}%`}
              subtitle="Maturity Score"
              trend={5}
              color="from-green-600 to-green-700"
            />
            <MetricCard
              icon={AlertTriangle}
              title="Critical Findings"
              value={metrics.organizationOverview.criticalFindings}
              subtitle="Require Attention"
              trend={-15}
              color="from-red-500 to-red-600"
            />
          </div>
        </section>

        {user && (user.role === 'admin' || user.role === 'ADMIN') && (
          <div className="admin-actions">
            <h3 className="text-lg font-semibold mb-3">Admin Actions</h3>
            <AdminUserCreation />
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <section aria-labelledby="quick-actions-heading">
            <h2 id="quick-actions-heading" className="text-xl font-semibold text-slate-900 flex items-center">
              <Target className="mr-2 h-5 w-5 text-blue-600" aria-hidden="true" />
              Quick Actions
            </h2>
            <div className="grid gap-4 mt-6">
              <QuickActionCard
                icon={FileText}
                title="New Assessment"
                description="Create multi-framework assessment (NIST, ISO, SOC 2, GDPR)"
                to="/assessments/new"
                primary
              />
              <QuickActionCard
                icon={Upload}
                title="Upload Evidence"
                description="AI-powered document analysis and mapping"
                to="/evidence/upload"
              />
              <QuickActionCard
                icon={Target}
                title="Track Remediation"
                description="Monitor and manage compliance remediation efforts"
                to="/remediation"
              />
              <QuickActionCard
                icon={BarChart3}
                title="Advanced Analytics"
                description="Real-time compliance heatmaps and risk visualization"
                to="/analytics"
              />
              <QuickActionCard
                icon={FileText}
                title="View Reports"
                description="Executive dashboards and compliance reports"
                to="/reports"
              />
              <QuickActionCard
                icon={Calendar}
                title="Audit Readiness"
                description="AI-powered audit preparation and timeline management"
                to="/audit-readiness"
              />
            </div>
          </section>

          {/* Recent Assessments */}
          <section className="lg:col-span-2" aria-labelledby="recent-assessments-heading">
            <div className="flex items-center justify-between mb-6">
              <h2 id="recent-assessments-heading" className="text-xl font-semibold text-slate-900 flex items-center">
                <TrendingUp className="mr-2 h-5 w-5 text-blue-600" aria-hidden="true" />
                Recent Assessments
              </h2>
              <Link to="/assessments">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-gray-300 text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label="View all assessments"
                >
                  View All
                </Button>
              </Link>
            </div>

            <div className="space-y-4" role="list" aria-label="Recent assessments list">
              {recentAssessments.map((assessment) => (
                <Card
                  key={assessment.id}
                  className="transition-all duration-300 hover:shadow-lg"
                  role="listitem"
                  aria-label={`Assessment: ${assessment.title}, ${assessment.progress}% complete`}
                  style={{
                    backgroundColor: 'var(--daakyi-background-card)',
                    borderColor: 'var(--daakyi-border)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--daakyi-accent)';
                    e.currentTarget.style.boxShadow = '0 4px 12px 0 rgba(255, 140, 66, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--daakyi-border)';
                    e.currentTarget.style.boxShadow = '0 1px 3px 0 var(--daakyi-shadow)';
                  }}
                >
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <h3
                              className="text-lg font-semibold"
                              style={{ color: 'var(--daakyi-text)' }}
                            >
                              {assessment.title}
                            </h3>
                            <Badge
                              className={`text-xs ${assessment.status === 'Completed'
                                ? 'bg-green-600 hover:bg-green-700 text-white'
                                : assessment.status === 'In Progress'
                                  ? 'text-white'
                                  : 'text-white'
                                }`}
                              style={assessment.status === 'In Progress' ? {
                                backgroundColor: 'var(--daakyi-accent)'
                              } : assessment.status !== 'Completed' ? {
                                backgroundColor: 'var(--daakyi-primary)'
                              } : {}}
                              aria-label={`Status: ${assessment.status}`}
                            >
                              {assessment.status}
                            </Badge>
                          </div>
                          <p
                            className="text-sm"
                            style={{ color: 'var(--daakyi-text-secondary)' }}
                          >
                            {assessment.description}
                          </p>
                        </div>
                        <div className="text-right">
                          <div
                            className="text-2xl font-bold"
                            aria-label={`${assessment.progress} percent complete`}
                            style={{ color: 'var(--daakyi-text)' }}
                          >
                            {assessment.progress}%
                          </div>
                          <div
                            className="text-xs"
                            style={{ color: 'var(--daakyi-text-muted)' }}
                          >
                            Complete
                          </div>
                        </div>
                      </div>

                      {/* Metadata */}
                      <div
                        className="flex items-center space-x-6 text-sm"
                        style={{ color: 'var(--daakyi-text-muted)' }}
                      >
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" aria-hidden="true" />
                          <span>Due {assessment.dueDate}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Users className="h-4 w-4" aria-hidden="true" />
                          <span>{assessment.assignedTeam.length} team members</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Shield className="h-4 w-4" aria-hidden="true" />
                          <span>{assessment.completedControls}/{assessment.totalControls} controls</span>
                        </div>
                      </div>

                      {/* Progress */}
                      <div className="space-y-2">
                        <Progress
                          value={assessment.progress}
                          className="h-2"
                          style={{ backgroundColor: 'var(--daakyi-background-alt)' }}
                          aria-label={`Assessment progress: ${assessment.progress}% complete`}
                        />
                      </div>

                      {/* Actions */}
                      <div className="flex space-x-3">
                        <Link to={`/assessments/${assessment.id}`}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="transition-all duration-200 focus:outline-none focus-visible:ring-2"
                            style={{
                              borderColor: 'var(--daakyi-border)',
                              color: 'var(--daakyi-text-secondary)'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--daakyi-background-alt)';
                              e.currentTarget.style.color = 'var(--daakyi-text)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                              e.currentTarget.style.color = 'var(--daakyi-text-secondary)';
                            }}
                            aria-label={`${assessment.status === 'Completed' ? 'View report for' : 'Continue assessment'} ${assessment.title}`}
                          >
                            {assessment.status === 'Completed' ? 'View Report' : 'Continue Assessment'}
                          </Button>
                        </Link>
                        {assessment.status !== 'Completed' && (
                          <Link to={`/assessments/${assessment.id}/evidence`}>
                            <Button
                              size="sm"
                              className="transition-all duration-200 focus:outline-none focus-visible:ring-2 text-white"
                              style={{
                                backgroundColor: 'var(--daakyi-accent)'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'var(--daakyi-accent-hover)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'var(--daakyi-accent)';
                              }}
                              aria-label={`Upload evidence for ${assessment.title}`}
                            >
                              <Upload className="mr-1 h-3 w-3" aria-hidden="true" />
                              Upload Evidence
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </div>

        {/* Framework Overview & AI Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Framework Status */}
          <section aria-labelledby="framework-coverage-heading">
            <Card
              style={{
                backgroundColor: 'var(--daakyi-background-card)',
                borderColor: 'var(--daakyi-border)'
              }}
            >
              <CardHeader>
                <CardTitle
                  id="framework-coverage-heading"
                  className="flex items-center"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  <Shield
                    className="mr-2 h-5 w-5"
                    aria-hidden="true"
                    style={{ color: 'var(--daakyi-accent)' }}
                  />
                  NIST CSF 2.0 Framework Coverage
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {metrics.frameworkCoverage.nistFunctions.map((func, index) => (
                  <div key={index} className="space-y-2" role="group" aria-label={`${func.function} framework function`}>
                    <div
                      className="border rounded-lg p-4"
                      style={{
                        borderColor: 'var(--daakyi-border)',
                        backgroundColor: 'var(--daakyi-background-alt)'
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span
                            className="text-sm font-medium"
                            style={{ color: 'var(--daakyi-text)' }}
                          >
                            {func.function}
                          </span>
                          <Badge
                            variant="outline"
                            className={`text-xs ${func.status === 'Excellent' ? 'border-green-500 text-green-700 bg-green-50' :
                              func.status === 'Good' ? 'border-blue-500 text-blue-700 bg-blue-50' :
                                'border-yellow-500 text-yellow-700 bg-yellow-50'
                              }`}
                            aria-label={`Status: ${func.status}`}
                          >
                            {func.status}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <span
                            className="text-sm font-bold"
                            aria-label={`Coverage: ${func.coverage} percent`}
                            style={{ color: 'var(--daakyi-text)' }}
                          >
                            {func.coverage}%
                          </span>
                          <div
                            className="text-xs"
                            aria-label={`Score: ${func.score} out of 4`}
                            style={{ color: 'var(--daakyi-text-muted)' }}
                          >
                            Score: {func.score}/4
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <div
                          className="w-full rounded-full h-2 mr-4"
                          style={{ backgroundColor: 'var(--daakyi-background)' }}
                        >
                          <div
                            className="h-2 rounded-full"
                            style={{
                              width: `${func.coverage}%`,
                              backgroundColor: 'var(--daakyi-primary)'
                            }}
                          ></div>
                        </div>
                        <span className="text-green-600 font-medium whitespace-nowrap">
                          {func.coverage}% trend
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;