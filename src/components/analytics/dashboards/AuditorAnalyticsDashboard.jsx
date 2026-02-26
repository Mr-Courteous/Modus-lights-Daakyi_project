import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart3,
  TrendingUp,
  Shield,
  CheckSquare,
  FileCheck,
  Clock,
  AlertTriangle,
  CheckCircle,
  Target,
  Search,
  Star,
  Calendar,
  Users,
  Flag,
  Download,
  Eye,
  ArrowRight,
  Clipboard,
  BookCheck,
  Gauge,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import DaakyiButton from '../../ui/DaakyiButton';
import { DaakyiCardSkeleton } from '../../ui/DaakyiLoader';
import { useAuth } from '../../../context/AuthContext';

// Analytics components
import AnalyticsChart from '../charts/AnalyticsChart';
import AnalyticsFilters from '../filters/AnalyticsFilters';
import ExportButton from '../exports/ExportButton';
import MetricWidget from '../widgets/MetricWidget';

// Utilities
import {
  generateMockTimeSeriesData,
  generateMockFrameworkData,
  calculateTrend,
  calculatePercentage,
  formatDateRange,
  exportToCSV,
  exportToJSON
} from '../utils/analyticsUtils';

/**
 * Auditor Analytics Dashboard
 * Comprehensive analytics dashboard for Security Auditors
 * 
 * Features:
 * - Audit progress tracking and completion rates
 * - Risk assessment analytics and trends
 * - Evidence quality and validation metrics  
 * - Compliance gap analysis charts
 * - Review timeline and bottleneck analysis
 * - Multi-format export functionality
 * - Auditor-specific insights and recommendations
 */

const AuditorAnalyticsDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Filter states
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const [selectedFrameworks, setSelectedFrameworks] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState([]);

  // Data states
  const [auditorData, setAuditorData] = useState({
    auditProgress: [],
    riskAssessment: [],
    evidenceQuality: [],
    complianceGaps: [],
    reviewTimeline: [],
    validationMetrics: [],
    auditFindings: [],
    performanceMetrics: []
  });

  useEffect(() => {
    fetchAuditorData();
  }, [dateRange, selectedFrameworks, selectedStatuses]);

  const fetchAuditorData = async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    else setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1400));

      // Generate auditor-specific analytics mock data
      const mockData = {
        // Audit progress and completion tracking
        auditProgress: [
          { 
            framework: 'ISO 27001', 
            totalControls: 114, 
            reviewed: 89, 
            approved: 76, 
            pending: 13,
            rejected: 25,
            completionRate: 78,
            avgReviewTime: 2.3
          },
          { 
            framework: 'SOC 2 Type II', 
            totalControls: 64, 
            reviewed: 52, 
            approved: 48, 
            pending: 4,
            rejected: 8,
            completionRate: 81,
            avgReviewTime: 1.8
          },
          { 
            framework: 'NIST CSF', 
            totalControls: 108, 
            reviewed: 94, 
            approved: 87, 
            pending: 7,
            rejected: 14,
            completionRate: 87,
            avgReviewTime: 2.1
          },
          { 
            framework: 'GDPR', 
            totalControls: 99, 
            reviewed: 71, 
            approved: 62, 
            pending: 9,
            rejected: 19,
            completionRate: 72,
            avgReviewTime: 2.7
          },
          { 
            framework: 'PCI DSS', 
            totalControls: 78, 
            reviewed: 58, 
            approved: 51, 
            pending: 7,
            rejected: 13,
            completionRate: 74,
            avgReviewTime: 2.4
          }
        ],

        // Risk assessment and severity analysis
        riskAssessment: generateMockTimeSeriesData(30, 35, 12).map((item, index) => ({
          date: item.date,
          critical: Math.floor(item.value * 0.12),
          high: Math.floor(item.value * 0.28),
          medium: Math.floor(item.value * 0.45),
          low: Math.floor(item.value * 0.15),
          total: item.value
        })),

        // Evidence quality distribution
        evidenceQuality: [
          { name: 'Excellent (95-100%)', value: 142, color: 'var(--daakyi-success)', percentage: 28 },
          { name: 'Good (85-94%)', value: 289, color: 'var(--daakyi-primary)', percentage: 57 },
          { name: 'Fair (75-84%)', value: 67, color: 'var(--daakyi-accent)', percentage: 13 },
          { name: 'Poor (<75%)', value: 12, color: 'var(--daakyi-error)', percentage: 2 }
        ],

        // Compliance gap analysis by control area
        complianceGaps: [
          { area: 'Access Management', identified: 23, resolved: 18, remaining: 5, severity: 'Medium' },
          { area: 'Data Protection', identified: 31, resolved: 22, remaining: 9, severity: 'High' },
          { area: 'Network Security', identified: 18, resolved: 15, remaining: 3, severity: 'Low' },
          { area: 'Incident Response', identified: 27, resolved: 19, remaining: 8, severity: 'High' },
          { area: 'Risk Assessment', identified: 15, resolved: 14, remaining: 1, severity: 'Low' },
          { area: 'Business Continuity', identified: 22, resolved: 16, remaining: 6, severity: 'Medium' },
          { area: 'Vendor Management', identified: 19, resolved: 11, remaining: 8, severity: 'Critical' }
        ],

        // Review timeline and workflow efficiency
        reviewTimeline: generateMockTimeSeriesData(7, 28, 8).map((item, index) => ({
          day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index],
          reviewsCompleted: item.value,
          avgReviewTime: 1.5 + Math.random() * 2,
          qualityScore: 85 + Math.random() * 12
        })),

        // Validation and accuracy metrics
        validationMetrics: [
          { metric: 'Review Accuracy', current: 94, target: 95, trend: 'stable' },
          { metric: 'False Positive Rate', current: 3.2, target: 2.0, trend: 'down' },
          { metric: 'Evidence Validation Speed', current: 2.1, target: 1.8, trend: 'up' },
          { metric: 'Control Coverage', current: 89, target: 92, trend: 'up' },
          { metric: 'Risk Identification Rate', current: 96, target: 98, trend: 'up' },
          { metric: 'Audit Efficiency Score', current: 87, target: 90, trend: 'stable' }
        ],

        // Audit findings breakdown
        auditFindings: generateMockTimeSeriesData(12, 45, 15).map((item, index) => ({
          month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][index] || `M${index + 1}`,
          newFindings: item.value,
          resolvedFindings: Math.floor(item.value * 0.75),
          carryoverFindings: Math.floor(item.value * 0.25)
        })),

        // Performance metrics summary
        performanceMetrics: {
          totalAuditsCompleted: 127,
          averageCompletionTime: 4.2,
          clientSatisfactionScore: 4.7,
          findingsAccuracyRate: 94.2,
          onTimeDeliveryRate: 96.8,
          recommendationImplementationRate: 87.3
        }
      };

      setAuditorData(mockData);
    } catch (error) {
      console.error('Error fetching auditor analytics data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Export handlers
  const handleExportAuditReport = () => {
    console.log('Generating comprehensive audit PDF report...');
    // TODO: Implement comprehensive audit report export
  };

  const handleExportFindings = () => {
    console.log('Exporting audit findings spreadsheet...');
    // TODO: Generate findings and recommendations export
  };

  const handleExportCSV = () => {
    const csvData = auditorData.auditProgress.map(audit => ({
      Framework: audit.framework,
      'Total Controls': audit.totalControls,
      'Reviews Completed': audit.reviewed,
      'Approved': audit.approved,
      'Pending Review': audit.pending,
      'Rejected': audit.rejected,
      'Completion Rate %': audit.completionRate,
      'Avg Review Time (days)': audit.avgReviewTime
    }));
    exportToCSV(csvData, 'auditor-analytics-progress.csv');
  };

  const handleExportExcel = () => {
    console.log('Exporting comprehensive audit workbook...');
    // TODO: Implement multi-sheet audit workbook export
  };

  // Clear all filters
  const handleClearFilters = () => {
    setDateRange({ start: null, end: null });
    setSelectedFrameworks([]);
    setSelectedStatuses([]);
  };

  // Calculate auditor KPIs
  const totalReviews = auditorData.auditProgress.reduce((sum, audit) => sum + audit.reviewed, 0);
  const totalApproved = auditorData.auditProgress.reduce((sum, audit) => sum + audit.approved, 0);
  const totalPending = auditorData.auditProgress.reduce((sum, audit) => sum + audit.pending, 0);
  const avgCompletionRate = Math.round(
    auditorData.auditProgress.reduce((sum, audit) => sum + audit.completionRate, 0) / 
    (auditorData.auditProgress.length || 1)
  );
  const totalEvidenceItems = auditorData.evidenceQuality.reduce((sum, qual) => sum + qual.value, 0);
  const totalGapsRemaining = auditorData.complianceGaps.reduce((sum, gap) => sum + gap.remaining, 0);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <DaakyiCardSkeleton showAvatar={false} lines={3} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <DaakyiCardSkeleton key={i} showAvatar={false} lines={2} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Auditor Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 
            className="text-3xl font-bold"
            style={{ color: 'var(--daakyi-text)' }}
          >
            Auditor Analytics Dashboard
          </h1>
          <p 
            className="text-lg mt-2"
            style={{ color: 'var(--daakyi-text-secondary)' }}
          >
            Comprehensive audit progress tracking, risk assessment analytics, and evidence quality insights
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge 
            className="px-3 py-1 text-sm font-medium"
            style={{
              backgroundColor: 'var(--daakyi-accent)',
              color: 'white'
            }}
          >
            Auditor View
          </Badge>
          <Link to="/auditor/reviews">
            <DaakyiButton variant="secondary" size="sm">
              <Search className="w-4 h-4 mr-2" />
              Review Queue
            </DaakyiButton>
          </Link>
          <ExportButton
            onExportPDF={handleExportAuditReport}
            onExportCSV={handleExportCSV}
            onExportImage={() => console.log('Export charts')}
            onExportExcel={handleExportExcel}
            loading={refreshing}
          />
        </div>
      </div>

      {/* Auditor Filters */}
      <AnalyticsFilters
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        frameworks={['ISO 27001', 'SOC 2', 'NIST CSF', 'GDPR', 'PCI DSS']}
        selectedFrameworks={selectedFrameworks}
        onFrameworkChange={setSelectedFrameworks}
        roles={['Pending Review', 'Approved', 'Rejected', 'In Progress']}
        selectedRoles={selectedStatuses}
        onRoleChange={setSelectedStatuses}
        onRefresh={() => fetchAuditorData(true)}
        onExport={handleExportCSV}
        onClearAll={handleClearFilters}
        loading={refreshing}
      />

      {/* Audit Performance KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricWidget
          title="Total Reviews"
          value={totalReviews}
          previousValue={totalReviews - 23}
          icon={FileCheck}
          format="number"
          status="info"
          tooltip="Total number of control reviews completed across all frameworks"
          trend="up"
          trendValue="+12.3%"
          progress={{
            current: totalApproved,
            total: totalReviews,
            label: "Approved"
          }}
        />
        
        <MetricWidget
          title="Avg Completion Rate"
          value={avgCompletionRate}
          previousValue={avgCompletionRate - 4}
          unit="%"
          icon={Target}
          format="number"
          status={avgCompletionRate >= 85 ? "success" : avgCompletionRate >= 75 ? "info" : "warning"}
          tooltip="Average completion rate across all framework audits"
          trend="up"
          trendValue="+5.2%"
        />
        
        <MetricWidget
          title="Pending Reviews"
          value={totalPending}
          previousValue={totalPending + 12}
          icon={Clock}
          format="number"
          status={totalPending <= 20 ? "success" : totalPending <= 40 ? "warning" : "error"}
          tooltip="Total number of reviews awaiting completion"
          trend="down"
          trendValue="-28.6%"
        />
        
        <MetricWidget
          title="Open Compliance Gaps"
          value={totalGapsRemaining}
          previousValue={totalGapsRemaining + 8}
          icon={AlertTriangle}
          format="number"
          status={totalGapsRemaining <= 25 ? "success" : totalGapsRemaining <= 50 ? "warning" : "error"}
          tooltip="Total unresolved compliance gaps requiring attention"
          trend="down"
          trendValue="-20.0%"
        />
      </div>

      {/* Audit Progress Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Review Activity */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              Weekly Review Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnalyticsChart
              type="bar"
              data={auditorData.reviewTimeline}
              height={300}
              config={{
                xKey: 'day',
                bars: [
                  { key: 'reviewsCompleted', color: 'var(--daakyi-primary)' }
                ],
                showLegend: false
              }}
            />
          </CardContent>
        </Card>

        {/* Risk Assessment Trends */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Shield className="w-5 h-5 mr-2" />
              Risk Assessment Trends (30 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnalyticsChart
              type="area"
              data={auditorData.riskAssessment.slice(-10)}
              height={300}
              config={{
                xKey: 'date',
                areas: [
                  { key: 'critical', color: 'var(--daakyi-error)', stackId: '1' },
                  { key: 'high', color: '#ff6b35', stackId: '1' },
                  { key: 'medium', color: 'var(--daakyi-accent)', stackId: '1' },
                  { key: 'low', color: 'var(--daakyi-success)', stackId: '1' }
                ],
                showLegend: true
              }}
            />
          </CardContent>
        </Card>
      </div>

      {/* Framework Audit Progress */}
      <Card className="daakyi-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <CheckSquare className="w-5 h-5 mr-2" />
              Framework Audit Progress
            </CardTitle>
            <Link to="/auditor/frameworks">
              <DaakyiButton variant="ghost" size="sm">
                View All
                <ArrowRight className="w-4 h-4 ml-1" />
              </DaakyiButton>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--daakyi-border)' }}>
                  <th className="text-left p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Framework</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Total Controls</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Reviewed</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Approved</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Pending</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Completion</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Avg Time</th>
                </tr>
              </thead>
              <tbody>
                {auditorData.auditProgress.map((audit, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50" style={{ borderColor: 'var(--daakyi-border)' }}>
                    <td className="p-3">
                      <div className="font-medium" style={{ color: 'var(--daakyi-text)' }}>
                        {audit.framework}
                      </div>
                    </td>
                    <td className="p-3 text-center" style={{ color: 'var(--daakyi-text)' }}>
                      {audit.totalControls}
                    </td>
                    <td className="p-3 text-center" style={{ color: 'var(--daakyi-text)' }}>
                      {audit.reviewed}
                    </td>
                    <td className="p-3 text-center">
                      <Badge 
                        style={{
                          backgroundColor: 'var(--daakyi-success)',
                          color: 'white'
                        }}
                      >
                        {audit.approved}
                      </Badge>
                    </td>
                    <td className="p-3 text-center">
                      <Badge 
                        variant="outline"
                        style={{
                          borderColor: audit.pending <= 5 ? 'var(--daakyi-success)' : 
                                      audit.pending <= 10 ? 'var(--daakyi-accent)' : 
                                      'var(--daakyi-error)',
                          color: audit.pending <= 5 ? 'var(--daakyi-success)' : 
                                 audit.pending <= 10 ? 'var(--daakyi-accent)' : 
                                 'var(--daakyi-error)'
                        }}
                      >
                        {audit.pending}
                      </Badge>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <div 
                          className="w-12 h-2 rounded-full"
                          style={{ backgroundColor: 'var(--daakyi-background-alt)' }}
                        >
                          <div 
                            className="h-2 rounded-full"
                            style={{ 
                              width: `${audit.completionRate}%`,
                              backgroundColor: audit.completionRate >= 85 ? 'var(--daakyi-success)' : 
                                              audit.completionRate >= 75 ? 'var(--daakyi-primary)' : 
                                              'var(--daakyi-accent)'
                            }}
                          />
                        </div>
                        <span className="text-xs" style={{ color: 'var(--daakyi-text-muted)' }}>
                          {audit.completionRate}%
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-center" style={{ color: 'var(--daakyi-text)' }}>
                      {audit.avgReviewTime}d
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Evidence Quality & Compliance Gaps */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Evidence Quality Distribution */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Star className="w-5 h-5 mr-2" />
              Evidence Quality Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnalyticsChart
              type="pie"
              data={auditorData.evidenceQuality}
              height={300}
              config={{
                valueKey: 'value',
                showLabels: true,
                showLegend: true
              }}
            />
            <div className="mt-4 text-center">
              <div 
                className="text-sm"
                style={{ color: 'var(--daakyi-text-muted)' }}
              >
                Total Evidence Items: {totalEvidenceItems.toLocaleString()}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Compliance Gap Analysis */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Flag className="w-5 h-5 mr-2" />
              Compliance Gap Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {auditorData.complianceGaps.slice(0, 6).map((gap, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-2 h-2 rounded-full"
                      style={{ 
                        backgroundColor: gap.severity === 'Critical' ? 'var(--daakyi-error)' :
                                        gap.severity === 'High' ? '#ff6b35' :
                                        gap.severity === 'Medium' ? 'var(--daakyi-accent)' :
                                        'var(--daakyi-success)'
                      }}
                    />
                    <div>
                      <div 
                        className="font-medium text-sm"
                        style={{ color: 'var(--daakyi-text)' }}
                      >
                        {gap.area}
                      </div>
                      <div 
                        className="text-xs"
                        style={{ color: 'var(--daakyi-text-muted)' }}
                      >
                        {gap.resolved}/{gap.identified} resolved • {gap.remaining} remaining
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      size="sm"
                      style={{
                        backgroundColor: gap.severity === 'Critical' ? 'var(--daakyi-error)' :
                                        gap.severity === 'High' ? '#ff6b35' :
                                        gap.severity === 'Medium' ? 'var(--daakyi-accent)' :
                                        'var(--daakyi-success)',
                        color: 'white'
                      }}
                    >
                      {gap.severity}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics & Validation Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Audit Findings Timeline */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center text-sm"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Clipboard className="w-4 h-4 mr-2" />
              Audit Findings (12 months)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnalyticsChart
              type="line"
              data={auditorData.auditFindings.slice(-6)}
              height={200}
              config={{
                xKey: 'month',
                lines: [
                  { key: 'newFindings', color: 'var(--daakyi-accent)' },
                  { key: 'resolvedFindings', color: 'var(--daakyi-success)' }
                ],
                showLegend: true
              }}
            />
          </CardContent>
        </Card>

        {/* Validation Metrics Performance */}
        <Card className="daakyi-card lg:col-span-2">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Gauge className="w-5 h-5 mr-2" />
              Auditor Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {auditorData.validationMetrics.slice(0, 6).map((metric, index) => (
                <div key={index} className="text-center">
                  <div 
                    className="text-xl font-bold"
                    style={{ 
                      color: metric.trend === 'up' ? 'var(--daakyi-success)' :
                             metric.trend === 'down' ? 'var(--daakyi-error)' :
                             'var(--daakyi-primary)'
                    }}
                  >
                    {metric.current}
                    {metric.metric.includes('Rate') || metric.metric.includes('Accuracy') || metric.metric.includes('Coverage') || metric.metric.includes('Score') ? '%' : ''}
                    {metric.metric.includes('Speed') && 'd'}
                  </div>
                  <div 
                    className="text-xs"
                    style={{ color: 'var(--daakyi-text-muted)' }}
                  >
                    {metric.metric}
                  </div>
                  <div className="flex justify-center mt-1">
                    {metric.trend === 'up' && (
                      <TrendingUp className="w-3 h-3" style={{ color: 'var(--daakyi-success)' }} />
                    )}
                    {metric.trend === 'down' && (
                      <TrendingUp className="w-3 h-3 rotate-180" style={{ color: 'var(--daakyi-error)' }} />
                    )}
                    {metric.trend === 'stable' && (
                      <div className="w-3 h-1 bg-gray-400 rounded"></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audit Recommendations & Action Items */}
      <Card className="daakyi-card">
        <CardHeader>
          <CardTitle 
            className="flex items-center"
            style={{ color: 'var(--daakyi-text)' }}
          >
            <BookCheck className="w-5 h-5 mr-2" />
            Priority Action Items
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {auditorData.complianceGaps
              .filter(gap => gap.severity === 'Critical' || gap.remaining > 5)
              .slice(0, 4)
              .map((gap, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle 
                      className="w-4 h-4"
                      style={{ 
                        color: gap.severity === 'Critical' ? 'var(--daakyi-error)' : 'var(--daakyi-accent)'
                      }}
                    />
                    <div>
                      <div 
                        className="font-medium"
                        style={{ color: 'var(--daakyi-text)' }}
                      >
                        Review {gap.area} gaps - {gap.remaining} remaining
                      </div>
                      <div 
                        className="text-sm"
                        style={{ color: 'var(--daakyi-text-muted)' }}
                      >
                        {gap.severity} priority • {Math.round((gap.resolved / gap.identified) * 100)}% resolved
                      </div>
                    </div>
                  </div>
                  <Link to={`/auditor/gaps?area=${gap.area}`}>
                    <DaakyiButton variant="secondary" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      Review
                    </DaakyiButton>
                  </Link>
                </div>
              ))}
            
            {auditorData.complianceGaps
              .filter(gap => gap.severity === 'Critical' || gap.remaining > 5)
              .length === 0 && (
              <div className="text-center py-6">
                <CheckCircle 
                  className="w-8 h-8 mx-auto mb-2"
                  style={{ color: 'var(--daakyi-success)' }}
                />
                <div 
                  className="font-medium"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  All critical gaps addressed!
                </div>
                <div 
                  className="text-sm"
                  style={{ color: 'var(--daakyi-text-muted)' }}
                >
                  No high-priority action items require immediate attention
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Auditor Summary Footer */}
      <Card className="daakyi-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div 
                className="text-lg font-semibold"
                style={{ color: 'var(--daakyi-text)' }}
              >
                Audit Performance Summary
              </div>
              <div 
                className="text-sm max-w-2xl"
                style={{ color: 'var(--daakyi-text-secondary)' }}
              >
                Completed <strong>{totalReviews}</strong> reviews with <strong>{avgCompletionRate}%</strong> average completion rate. 
                <strong>{totalApproved}</strong> controls approved and <strong>{totalPending}</strong> pending review. 
                Evidence quality averaging <strong>85%+</strong> with <strong>{totalGapsRemaining}</strong> compliance gaps 
                remaining across all frameworks.
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <DaakyiButton variant="secondary" onClick={handleExportFindings}>
                <Download className="w-4 h-4 mr-2" />
                Export Findings
              </DaakyiButton>
              <DaakyiButton variant="primary" onClick={handleExportAuditReport}>
                <FileCheck className="w-4 h-4 mr-2" />
                Audit Report
              </DaakyiButton>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuditorAnalyticsDashboard;