import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import AppleTabNavigation from '../ui/apple-tab-navigation';
import { 
  Calendar,
  Clock,
  Users,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Target,
  FileText,
  Activity,
  Shield,
  Zap,
  Plus,
  Filter,
  BarChart3,
  Settings,
  Brain,
  Download,
  Eye
} from 'lucide-react';
import AuditPreparationTimeline from './AuditPreparationTimeline';
import EnhancedAIAnalyticsDashboard from './EnhancedAIAnalyticsDashboard';
import IntelligentRemediationRecommendations from './IntelligentRemediationRecommendations';
import EvidenceGapAnalysis from './EvidenceGapAnalysis';
// Phase 4A Components
import GapClosureVelocityDashboard from './GapClosureVelocityDashboard';
import TimelineRiskForecastInterface from './TimelineRiskForecastInterface';
import ResourceHeatmapVisualization from './ResourceHeatmapVisualization';
import PerformanceKPIDashboard from './PerformanceKPIDashboard';
import MilestonePerformanceAnalytics from './MilestonePerformanceAnalytics';
// Phase 4B Components
import ExecutiveSummaryDashboard from './ExecutiveSummaryDashboard';
import ReportTemplateBuilder from './ReportTemplateBuilder';
import MultiFormatExportInterface from './MultiFormatExportInterface';
import ComplianceScorecardsDashboard from './ComplianceScorecardsDashboard';
import AuditTrailDocumentationViewer from './AuditTrailDocumentationViewer';
import StakeholderSpecificRoleBased from './StakeholderSpecificRoleBased';
import ReportSchedulingInterface from './ReportSchedulingInterface';
import SystemHealthMonitoringDashboard from './SystemHealthMonitoringDashboard';
// Phase 4C Components
import RemediationTaskDashboard from './RemediationTaskDashboard';
import GapIdLinkedTracker from './GapIdLinkedTracker';
import RoleBasedAssignmentManager from './RoleBasedAssignmentManager';
import LiveStatusDashboard from './LiveStatusDashboard';
import AutomatedEscalationManager from './AutomatedEscalationManager';
import RemediationAnalyticsDashboard from './RemediationAnalyticsDashboard';

const AuditReadinessTracker = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedAudit, setSelectedAudit] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Get active tab from URL parameters
  const getActiveTab = () => {
    const params = new URLSearchParams(location.search);
    return params.get('tab') || 'overview';
  };

  const [activeTab, setActiveTab] = useState(getActiveTab());

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Update active tab when URL changes
  useEffect(() => {
    setActiveTab(getActiveTab());
  }, [location.search]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    navigate(`/audit-readiness?tab=${tabId}`);
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // In production, this would be: process.env.REACT_APP_BACKEND_URL
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const response = await fetch(`${backendUrl}/api/audit-readiness/dashboard`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}` || 'mock-token'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
      } else {
        // Fallback to mock data if API call fails
        console.warn('API call failed, using mock data');
        setDashboardData(getMockDashboardData());
      }
    } catch (error) {
      console.warn('Error fetching dashboard data, using mock data:', error);
      setDashboardData(getMockDashboardData());
    } finally {
      setLoading(false);
    }
  };

  const getMockDashboardData = () => {
    const currentTime = new Date();
    return {
      summary: {
        upcoming_audits: 2,
        active_preparations: 1,
        overdue_milestones: 3,
        completion_rate: 78.5,
        average_readiness_score: 84.2,
        total_artifacts: 147,
        approved_artifacts: 112,
        pending_reviews: 8
      },
      upcoming_audits: [
        {
          id: "audit-001",
          audit_name: "Q2 2025 ISO 27001:2022 Certification Audit",
          framework: "ISO 27001:2022",
          audit_type: "certification",
          scheduled_date: new Date(currentTime.getTime() + 45 * 24 * 60 * 60 * 1000),
          preparation_start: new Date(currentTime.getTime() - 15 * 24 * 60 * 60 * 1000),
          readiness_score: 87.3,
          confidence_level: "high",
          status: "preparing",
          days_remaining: 45,
          team_lead: "Sarah Johnson",
          preparation_team: ["John Smith", "Lisa Davis", "Mike Chen"],
          critical_gaps: 2,
          overdue_items: 1
        },
        {
          id: "audit-002",
          audit_name: "NIST CSF 2.0 Internal Assessment Review",
          framework: "NIST CSF 2.0",
          audit_type: "internal",
          scheduled_date: new Date(currentTime.getTime() + 78 * 24 * 60 * 60 * 1000),
          preparation_start: new Date(currentTime.getTime() + 48 * 24 * 60 * 60 * 1000),
          readiness_score: 71.8,
          confidence_level: "medium",
          status: "scheduled",
          days_remaining: 78,
          team_lead: "John Smith",
          preparation_team: ["Sarah Johnson", "Mike Chen"],
          critical_gaps: 5,
          overdue_items: 0
        }
      ],
      readiness_trends: [
        { date: "2025-01-20", score: 76.2 },
        { date: "2025-01-21", score: 78.1 },
        { date: "2025-01-22", score: 79.8 },
        { date: "2025-01-23", score: 82.4 },
        { date: "2025-01-24", score: 84.2 },
        { date: "2025-01-25", score: 84.2 },
        { date: "2025-01-26", score: 84.2 }
      ],
      critical_milestones: [
        {
          id: "milestone-001",
          name: "Complete ISMS Documentation Review",
          audit_id: "audit-001",
          due_date: new Date(currentTime.getTime() + 12 * 24 * 60 * 60 * 1000),
          status: "in_progress",
          priority: "critical",
          completion_percentage: 65,
          assigned_to: ["Sarah Johnson", "Lisa Davis"],
          overdue: false
        },
        {
          id: "milestone-002",
          name: "Vendor Risk Assessment Updates",
          audit_id: "audit-001",
          due_date: new Date(currentTime.getTime() + 8 * 24 * 60 * 60 * 1000),
          status: "in_progress",
          priority: "high",
          completion_percentage: 40,
          assigned_to: ["Mike Chen"],
          overdue: false
        },
        {
          id: "milestone-003",
          name: "Employee Security Training Records",
          audit_id: "audit-001",
          due_date: new Date(currentTime.getTime() - 2 * 24 * 60 * 60 * 1000),
          status: "in_progress",
          priority: "critical",
          completion_percentage: 25,
          assigned_to: ["John Smith"],
          overdue: true
        }
      ],
      ai_insights: {
        predictive_score: 87.3,
        confidence_interval: { lower: 83.1, upper: 91.5 },
        risk_factors: [
          "Training records completion behind schedule",
          "Vendor assessments require expedited reviews",
          "Documentation version control needs attention"
        ],
        recommendations: [
          "Prioritize completing overdue training records",
          "Schedule additional vendor assessment reviews",
          "Implement automated documentation tracking",
          "Consider extending preparation timeline by 1 week"
        ],
        success_probability: 0.89
      }
    };
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDaysRemaining = (date) => {
    const now = new Date();
    const target = new Date(date);
    const diffTime = target - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-600 hover:bg-green-700 text-white';
      case 'in_progress': return 'bg-blue-600 hover:bg-blue-700 text-white';
      case 'preparing': return 'bg-orange-600 hover:bg-orange-700 text-white';
      case 'scheduled': return 'bg-gray-600 hover:bg-gray-700 text-white';
      case 'overdue': return 'bg-red-600 hover:bg-red-700 text-white';
      default: return 'bg-gray-600 hover:bg-gray-700 text-white';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const MetricCard = ({ icon: Icon, title, value, subtitle, trend, color = "from-blue-600 to-blue-700" }) => (
    <Card 
      className="card-apple group"
      role="region"
      aria-label={`${title} metric: ${value}`}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="spacing-sm">
            <div className="text-display-small text-slate-900" aria-label={`Value: ${value}`}>{value}</div>
            <div className="text-label-large text-gray-700">{title}</div>
            {subtitle && (
              <div className="text-body-small text-gray-500">{subtitle}</div>
            )}
            {trend && (
              <div className={`text-body-small font-medium ${trend > 0 ? 'text-green-600' : 'text-red-500'}`}>
                {trend > 0 ? '↗' : '↘'} {Math.abs(trend)}% from last week
              </div>
            )}
          </div>
          <div className={`p-3 bg-gradient-to-r ${color} rounded-xl shadow-apple-sm group-hover:shadow-apple-md transition-all duration-300`}>
            <Icon className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading audit readiness data...</div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-600 text-lg">Failed to load audit readiness data</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Enhanced AI Banner with Apple-inspired polish */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 shadow-sm" role="banner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-start space-x-4">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
              <Zap className="h-6 w-6 text-white animate-pulse" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h1 className="text-display-small text-white">DAAKYI Enhanced AI-Powered Audit Readiness Tracker</h1>
                <Badge className="bg-white/20 text-white hover:bg-white/30 border-white/30">PHASE 4C</Badge>
                <Badge className="bg-green-500/20 text-white hover:bg-green-500/30 border-green-400/30">ENHANCED</Badge>
                <Badge className="bg-orange-500/20 text-white hover:bg-orange-500/30 border-orange-400/30">REMEDIATION TRACKING</Badge>
              </div>
              <p className="text-white/90 text-body-medium leading-relaxed">
                Comprehensive remediation tracking module with intelligent task management, GAP-ID linked traceability, 
                role-based assignment management, live status monitoring, automated escalation management, and advanced 
                remediation analytics for complete audit readiness workflow.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Summary Metrics with Apple-inspired cards */}
        <section aria-labelledby="summary-metrics-heading">
          <h2 id="summary-metrics-heading" className="sr-only">Audit Readiness Summary Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard 
              icon={Calendar}
              title="Upcoming Audits"
              value={dashboardData.summary.upcoming_audits}
              subtitle="Next 90 days"
              trend={0}
              color="from-purple-600 to-purple-700"
            />
            <MetricCard 
              icon={Activity}
              title="Active Preparations"
              value={dashboardData.summary.active_preparations}
              subtitle="In Progress"
              trend={-33}
              color="from-blue-600 to-blue-700"
            />
            <MetricCard 
              icon={TrendingUp}
              title="Readiness Score"
              value={`${dashboardData.summary.average_readiness_score}%`}
              subtitle="AI Predicted"
              trend={6}
              color="from-green-600 to-green-700"
            />
            <MetricCard 
              icon={AlertTriangle}
              title="Overdue Items"
              value={dashboardData.summary.overdue_milestones}
              subtitle="Require Attention"
              trend={-25}
              color="from-red-500 to-red-600"
            />
          </div>
        </section>

        {/* Apple-Inspired Multi-Row Tab Navigation */}
        <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50 p-4 shadow-apple-sm">
          <AppleTabNavigation 
            tabs={[
              // First 8 tabs (Row 1)
              { 
                id: 'overview', 
                name: 'Overview', 
                icon: Target
              },
              { 
                id: 'timeline', 
                name: 'Timeline & Milestones', 
                icon: Calendar
              },
              { 
                id: 'gap-analysis', 
                name: 'Gap Analysis', 
                icon: AlertTriangle
              },
              { 
                id: 'enhanced-ai', 
                name: 'AI Analytics', 
                icon: Zap,
                badge: { text: 'AI', variant: 'ai' }
              },
              { 
                id: 'recommendations', 
                name: 'AI Recommendations', 
                icon: Brain,
                badge: { text: 'AI', variant: 'ai' }
              },
              { 
                id: 'remediation-tasks', 
                name: 'Task Dashboard', 
                icon: CheckCircle,
                badge: { text: 'NEW', variant: 'new' }
              },
              { 
                id: 'gap-tracker', 
                name: 'GAP Tracker', 
                icon: Target
              },
              { 
                id: 'assignment-manager', 
                name: 'Team Assignments', 
                icon: Users
              },
              
              // Remaining tabs (Row 2) - automatically after 8th tab
              { 
                id: 'live-status', 
                name: 'Live Status', 
                icon: Activity
              },
              { 
                id: 'escalation-manager', 
                name: 'Escalations', 
                icon: TrendingUp
              },
              { 
                id: 'remediation-analytics', 
                name: 'Remediation Analytics', 
                icon: BarChart3
              },
              { 
                id: 'executive-summary', 
                name: 'Executive Summary', 
                icon: FileText
              },
              { 
                id: 'scorecards', 
                name: 'Compliance Scorecards', 
                icon: Target
              },
              { 
                id: 'export-interface', 
                name: 'Export Center', 
                icon: Download
              },
              { 
                id: 'milestones', 
                name: 'Milestones', 
                icon: CheckCircle
              },
              { 
                id: 'milestone-analytics', 
                name: 'Analytics', 
                icon: TrendingUp
              }
            ]}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            maxTabsPerRow={8}
            className="w-full"
          />
        </div>

        {/* Tab Content */}
        <div role="tabpanel" aria-labelledby={`${activeTab}-tab`} className="mt-6">
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in-up">
              {/* Upcoming Audits */}
              <section aria-labelledby="upcoming-audits-heading">
                <div className="flex items-center justify-between mb-6">
                  <h2 id="upcoming-audits-heading" className="text-xl font-semibold text-slate-900 flex items-center">
                    <Calendar className="mr-2 h-5 w-5 text-purple-600" aria-hidden="true" />
                    Upcoming Audits
                  </h2>
                  <Button 
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                    aria-label="Schedule new audit"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Schedule Audit
                  </Button>
                </div>

                <div className="grid gap-6" role="list">
                  {dashboardData.upcoming_audits.map((audit) => (
                    <Card 
                      key={audit.id} 
                      className="bg-white border border-gray-200 hover:border-purple-300 transition-all duration-300 hover:shadow-lg cursor-pointer"
                      role="listitem"
                      onClick={() => setSelectedAudit(audit)}
                      aria-label={`Audit: ${audit.audit_name}, ${Math.round(audit.readiness_score)}% ready`}
                    >
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          {/* Header */}
                          <div className="flex items-start justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center space-x-3">
                                <h3 className="text-lg font-semibold text-[#1a1b3a]">{audit.audit_name}</h3>
                                <Badge className={getStatusColor(audit.status)}>
                                  {audit.status.replace('_', ' ').toUpperCase()}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {audit.framework}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600">{audit.audit_type} audit</p>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-[#1a1b3a]">
                                {Math.round(audit.readiness_score)}%
                              </div>
                              <div className="text-xs text-gray-500">Ready</div>
                            </div>
                          </div>

                          {/* Metadata */}
                          <div className="flex items-center space-x-6 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" aria-hidden="true" />
                              <span>{formatDate(audit.scheduled_date)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" aria-hidden="true" />
                              <span>{audit.days_remaining} days remaining</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Users className="h-4 w-4" aria-hidden="true" />
                              <span>{audit.preparation_team.length + 1} team members</span>
                            </div>
                          </div>

                          {/* Progress */}
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Readiness Progress</span>
                              <span className={`font-medium ${
                                audit.confidence_level === 'high' ? 'text-green-600' :
                                audit.confidence_level === 'medium' ? 'text-yellow-600' : 'text-red-600'
                              }`}>
                                {audit.confidence_level.toUpperCase()} CONFIDENCE
                              </span>
                            </div>
                            <Progress 
                              value={audit.readiness_score} 
                              className="h-2 bg-gray-200"
                              aria-label={`Readiness progress: ${Math.round(audit.readiness_score)}%`}
                            />
                          </div>

                          {/* Risk Indicators */}
                          {(audit.critical_gaps > 0 || audit.overdue_items > 0) && (
                            <div className="flex space-x-4">
                              {audit.critical_gaps > 0 && (
                                <div className="flex items-center space-x-1 text-orange-600">
                                  <AlertTriangle className="h-4 w-4" />
                                  <span className="text-sm">{audit.critical_gaps} critical gaps</span>
                                </div>
                              )}
                              {audit.overdue_items > 0 && (
                                <div className="flex items-center space-x-1 text-red-600">
                                  <Clock className="h-4 w-4" />
                                  <span className="text-sm">{audit.overdue_items} overdue items</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              className="bg-purple-600 hover:bg-purple-700 text-white"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedAudit(audit);
                                handleTabChange('timeline');
                              }}
                            >
                              View Timeline
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="border-orange-300 text-orange-700 hover:bg-orange-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedAudit(audit);
                                handleTabChange('gap-analysis');
                              }}
                            >
                              Gap Analysis
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="border-gray-300 text-gray-700 hover:bg-gray-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTabChange('milestones');
                              }}
                            >
                              Manage Milestones
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>

              {/* AI Insights */}
              <section aria-labelledby="ai-insights-heading">
                <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
                  <CardHeader>
                    <CardTitle id="ai-insights-heading" className="text-[#1a1b3a] flex items-center">
                      <Zap className="mr-2 h-5 w-5 text-purple-600" aria-hidden="true" />
                      DAAKYI AI Insights & Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Risk Factors</h4>
                        <ul className="space-y-2">
                          {dashboardData.ai_insights.risk_factors.map((factor, index) => (
                            <li key={index} className="flex items-start space-x-2 text-sm">
                              <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-700">{factor}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">AI Recommendations</h4>
                        <ul className="space-y-2">
                          {dashboardData.ai_insights.recommendations.map((recommendation, index) => (
                            <li key={index} className="flex items-start space-x-2 text-sm">
                              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-700">{recommendation}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-4 border">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-medium text-gray-700">Success Probability</span>
                          <div className="text-2xl font-bold text-green-600">
                            {Math.round(dashboardData.ai_insights.success_probability * 100)}%
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium text-gray-700">Confidence Interval</span>
                          <div className="text-sm text-gray-600">
                            {dashboardData.ai_insights.confidence_interval.lower}% - {dashboardData.ai_insights.confidence_interval.upper}%
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>
            </div>
          )}

          {activeTab === 'timeline' && (
            <AuditPreparationTimeline 
              selectedAudit={selectedAudit || dashboardData.upcoming_audits[0]}
            />
          )}

          {activeTab === 'gap-analysis' && (
            <EvidenceGapAnalysis 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'enhanced-ai' && (
            <EnhancedAIAnalyticsDashboard 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id}
              onInsightSelect={(insight) => console.log('Selected insight:', insight)}
            />
          )}

          {activeTab === 'recommendations' && (
            <IntelligentRemediationRecommendations 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id}
              organizationalContext={{
                team_size: 12,
                budget_constraints: 'moderate',
                industry: 'technology',
                maturity_level: 'developing',
                change_tolerance: 'moderate',
                aggressive_timeline: false
              }}
            />
          )}

          {activeTab === 'milestones' && (
            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-6 flex items-center">
                <CheckCircle className="mr-2 h-5 w-5 text-purple-600" />
                Critical Milestones
              </h2>
              <div className="space-y-4">
                {dashboardData.critical_milestones.map((milestone) => (
                  <Card key={milestone.id} className="card-apple">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <h3 className="font-semibold text-[#1a1b3a]">{milestone.name}</h3>
                            <Badge className={getPriorityColor(milestone.priority)}>
                              {milestone.priority.toUpperCase()}
                            </Badge>
                            {milestone.overdue && (
                              <Badge className="bg-red-100 text-red-800">OVERDUE</Badge>
                            )}
                          </div>
                          <div className="text-sm text-gray-600">
                            Due: {formatDate(milestone.due_date)} • Assigned to: {milestone.assigned_to.join(', ')}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-[#1a1b3a]">
                            {milestone.completion_percentage}%
                          </div>
                          <div className="text-xs text-gray-500">Complete</div>
                        </div>
                      </div>
                      <Progress 
                        value={milestone.completion_percentage} 
                        className="mt-4 h-2 bg-gray-200"
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Phase 4A: Milestone Performance Intelligence Components */}
          {activeTab === 'gap-velocity' && (
            <GapClosureVelocityDashboard 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'risk-forecast' && (
            <TimelineRiskForecastInterface 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'resource-heatmap' && (
            <ResourceHeatmapVisualization 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'performance-kpis' && (
            <PerformanceKPIDashboard 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'milestone-analytics' && (
            <MilestonePerformanceAnalytics 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'template-builder' && (
            <ReportTemplateBuilder 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'audit-trail' && (
            <AuditTrailDocumentationViewer 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'stakeholder-views' && (
            <StakeholderSpecificRoleBased 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'scheduling' && (
            <ReportSchedulingInterface 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'system-health' && (
            <SystemHealthMonitoringDashboard 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}
          {/* Phase 4C: Remediation Tracking Module Components */}
          {activeTab === 'remediation-tasks' && (
            <RemediationTaskDashboard 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'gap-tracker' && (
            <GapIdLinkedTracker 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'assignment-manager' && (
            <RoleBasedAssignmentManager 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'live-status' && (
            <LiveStatusDashboard 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'escalation-manager' && (
            <AutomatedEscalationManager 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'remediation-analytics' && (
            <RemediationAnalyticsDashboard 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {/* Phase 4B: Enhanced Compliance Reporting Components */}
          {activeTab === 'executive-summary' && (
            <ExecutiveSummaryDashboard 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'scorecards' && (
            <ComplianceScorecardsDashboard 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}

          {activeTab === 'export-interface' && (
            <MultiFormatExportInterface 
              auditId={selectedAudit?.id || dashboardData.upcoming_audits[0]?.id || 'audit-123'}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AuditReadinessTracker;