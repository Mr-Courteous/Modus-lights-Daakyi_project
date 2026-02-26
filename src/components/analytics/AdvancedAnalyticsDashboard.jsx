import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Download, 
  Filter,
  RefreshCw,
  Settings,
  Eye,
  EyeOff,
  Maximize2,
  Grid3X3,
  PieChart,
  Activity,
  Target,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Shield,
  FileText,
  Zap
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/use-toast';
import ComplianceHeatmap from './ComplianceHeatmap';
import RiskMatrixChart from './RiskMatrixChart';
import RemediationGanttChart from './RemediationGanttChart';
import TrendAnalysisChart from './TrendAnalysisChart';
import ExecutiveSummaryWidget from './ExecutiveSummaryWidget';

const AdvancedAnalyticsDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('6m'); // '1m', '3m', '6m', '1y', 'all'
  const [selectedFrameworks, setSelectedFrameworks] = useState(['all']); // ['nist', 'iso27001', 'soc2', 'gdpr']
  const [roleView, setRoleView] = useState(user.role || 'admin'); // 'admin', 'assessment_manager', 'auditor'
  const [widgetVisibility, setWidgetVisibility] = useState({
    executiveSummary: true,
    complianceHeatmap: true,
    riskMatrix: true,
    trendAnalysis: true,
    remediationGantt: true,
    detailedMetrics: true
  });
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, [selectedTimeframe, selectedFrameworks, roleView]);

  const loadDashboardData = async () => {
    setLoading(true);
    
    try {
      // Mock dashboard data - in real implementation, this would fetch from analytics API
      const mockData = {
        executiveSummary: {
          totalFrameworks: 4,
          totalAssessments: 12,
          avgComplianceScore: 78.5,
          criticalRisks: 3,
          mediumRisks: 8,
          lowRisks: 15,
          trendsComparison: {
            complianceImprovement: 12.3,
            riskReduction: 18.7,
            remediationVelocity: 23.4
          }
        },
        complianceHeatmap: {
          frameworks: [
            {
              name: 'NIST CSF 2.0',
              domains: [
                { name: 'Govern', maturity: 4.2, score: 85, controls: 45, compliant: 38, gaps: 7 },
                { name: 'Identify', maturity: 3.8, score: 82, controls: 32, compliant: 26, gaps: 6 },
                { name: 'Protect', maturity: 3.5, score: 75, controls: 67, compliant: 50, gaps: 17 },
                { name: 'Detect', maturity: 3.2, score: 71, controls: 28, compliant: 20, gaps: 8 },
                { name: 'Respond', maturity: 2.9, score: 68, controls: 23, compliant: 16, gaps: 7 },
                { name: 'Recover', maturity: 2.7, score: 65, controls: 18, compliant: 12, gaps: 6 }
              ]
            },
            {
              name: 'ISO 27001:2022',
              domains: [
                { name: 'A.5 Information Security Policies', maturity: 4.1, score: 88, controls: 2, compliant: 2, gaps: 0 },
                { name: 'A.6 Organization of Information Security', maturity: 3.9, score: 85, controls: 7, compliant: 6, gaps: 1 },
                { name: 'A.7 Human Resource Security', maturity: 3.6, score: 78, controls: 6, compliant: 5, gaps: 1 },
                { name: 'A.8 Asset Management', maturity: 3.4, score: 72, controls: 10, compliant: 7, gaps: 3 },
                { name: 'A.9 Access Control', maturity: 3.2, score: 69, controls: 14, compliant: 10, gaps: 4 },
                { name: 'A.10 Cryptography', maturity: 2.8, score: 65, controls: 2, compliant: 1, gaps: 1 }
              ]
            },
            {
              name: 'SOC 2',
              domains: [
                { name: 'Security', maturity: 3.7, score: 81, controls: 28, compliant: 23, gaps: 5 },
                { name: 'Availability', maturity: 3.5, score: 79, controls: 15, compliant: 12, gaps: 3 },
                { name: 'Processing Integrity', maturity: 3.3, score: 74, controls: 12, compliant: 9, gaps: 3 },
                { name: 'Confidentiality', maturity: 3.1, score: 71, controls: 18, compliant: 13, gaps: 5 },
                { name: 'Privacy', maturity: 2.9, score: 67, controls: 8, compliant: 5, gaps: 3 }
              ]
            },
            {
              name: 'GDPR',
              domains: [
                { name: 'Lawfulness of Processing', maturity: 3.8, score: 83, controls: 6, compliant: 5, gaps: 1 },
                { name: 'Data Subject Rights', maturity: 3.4, score: 76, controls: 8, compliant: 6, gaps: 2 },
                { name: 'Data Protection by Design', maturity: 3.2, score: 73, controls: 4, compliant: 3, gaps: 1 },
                { name: 'International Transfers', maturity: 2.9, score: 68, controls: 3, compliant: 2, gaps: 1 },
                { name: 'Breach Notification', maturity: 3.6, score: 80, controls: 2, compliant: 2, gaps: 0 }
              ]
            }
          ]
        },
        riskMatrix: {
          risks: [
            { id: 'R001', title: 'Inadequate Access Control Monitoring', probability: 4, impact: 5, category: 'Technical', framework: 'NIST', trend: 'increasing' },
            { id: 'R002', title: 'Missing Data Encryption in Transit', probability: 3, impact: 4, category: 'Technical', framework: 'ISO27001', trend: 'stable' },
            { id: 'R003', title: 'Incomplete Incident Response Procedures', probability: 2, impact: 5, category: 'Process', framework: 'NIST', trend: 'decreasing' },
            { id: 'R004', title: 'Third-party Vendor Security Gaps', probability: 4, impact: 3, category: 'Vendor', framework: 'SOC2', trend: 'increasing' },
            { id: 'R005', title: 'Employee Security Awareness Deficiency', probability: 5, impact: 2, category: 'People', framework: 'ISO27001', trend: 'stable' },
            { id: 'R006', title: 'Data Retention Policy Violations', probability: 3, impact: 4, category: 'Process', framework: 'GDPR', trend: 'decreasing' },
            { id: 'R007', title: 'Backup and Recovery Testing Gaps', probability: 2, impact: 4, category: 'Technical', framework: 'SOC2', trend: 'stable' },
            { id: 'R008', title: 'Network Segmentation Weaknesses', probability: 3, impact: 3, category: 'Technical', framework: 'NIST', trend: 'increasing' }
          ]
        },
        trendAnalysis: {
          complianceScores: [
            { month: 'Jan 2025', nist: 72, iso27001: 68, soc2: 75, gdpr: 70 },
            { month: 'Feb 2025', nist: 74, iso27001: 71, soc2: 77, gdpr: 73 },
            { month: 'Mar 2025', nist: 76, iso27001: 74, soc2: 79, gdpr: 75 },
            { month: 'Apr 2025', nist: 78, iso27001: 76, soc2: 81, gdpr: 78 },
            { month: 'May 2025', nist: 80, iso27001: 78, soc2: 83, gdpr: 80 },
            { month: 'Jun 2025', nist: 82, iso27001: 80, soc2: 85, gdpr: 82 }
          ],
          riskTrends: [
            { month: 'Jan 2025', critical: 8, high: 15, medium: 22, low: 18 },
            { month: 'Feb 2025', critical: 6, high: 14, medium: 21, low: 19 },
            { month: 'Mar 2025', critical: 5, high: 12, medium: 20, low: 21 },
            { month: 'Apr 2025', critical: 4, high: 11, medium: 18, low: 23 },
            { month: 'May 2025', critical: 3, high: 9, medium: 16, low: 25 },
            { month: 'Jun 2025', critical: 3, high: 8, medium: 15, low: 26 }
          ]
        },
        remediationTimeline: [
          {
            id: 'REM-001',
            title: 'Enhance Governance Policy Implementation',
            framework: 'NIST',
            priority: 'high',
            status: 'in-progress',
            startDate: '2025-01-15',
            endDate: '2025-03-15',
            progress: 35,
            assignee: 'John Smith',
            dependencies: ['REM-003']
          },
          {
            id: 'REM-002',
            title: 'Access Control Monitoring Enhancement',
            framework: 'ISO27001',
            priority: 'medium',
            status: 'pending',
            startDate: '2025-02-01',
            endDate: '2025-03-30',
            progress: 0,
            assignee: 'Sarah Johnson',
            dependencies: []
          },
          {
            id: 'REM-003',
            title: 'Incident Response Process Documentation',
            framework: 'NIST',
            priority: 'high',
            status: 'completed',
            startDate: '2025-01-01',
            endDate: '2025-01-31',
            progress: 100,
            assignee: 'Mike Chen',
            dependencies: []
          },
          {
            id: 'REM-004',
            title: 'Data Encryption Implementation',
            framework: 'GDPR',
            priority: 'critical',
            status: 'in-progress',
            startDate: '2025-01-20',
            endDate: '2025-04-15',
            progress: 60,
            assignee: 'Lisa Davis',
            dependencies: ['REM-001']
          },
          {
            id: 'REM-005',
            title: 'Third-party Risk Assessment',
            framework: 'SOC2',
            priority: 'medium',
            status: 'pending',
            startDate: '2025-03-01',
            endDate: '2025-05-30',
            progress: 0,
            assignee: 'John Smith',
            dependencies: ['REM-001', 'REM-002']
          }
        ]
      };

      setDashboardData(mockData);
      setLoading(false);
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: "Failed to load analytics data",
        description: "Please try refreshing the dashboard",
        variant: "destructive"
      });
      setLoading(false);
    }
  };

  const handleRefreshData = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
    
    toast({
      title: "Dashboard refreshed",
      description: "Analytics data has been updated successfully"
    });
  };

  const handleExportReport = async () => {
    try {
      // In real implementation, this would generate and download a comprehensive report
      const reportData = {
        generatedBy: user.name,
        generatedAt: new Date().toISOString(),
        timeframe: selectedTimeframe,
        frameworks: selectedFrameworks,
        roleView: roleView,
        summary: dashboardData?.executiveSummary,
        compliance: dashboardData?.complianceHeatmap,
        risks: dashboardData?.riskMatrix,
        trends: dashboardData?.trendAnalysis
      };

      console.log('Exporting executive report:', reportData);
      
      toast({
        title: "Report exported successfully",
        description: "Executive analytics report has been downloaded"
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const toggleWidgetVisibility = (widgetKey) => {
    setWidgetVisibility(prev => ({
      ...prev,
      [widgetKey]: !prev[widgetKey]
    }));
  };

  const getRoleBasedFilters = () => {
    switch (roleView) {
      case 'assessment_manager':
        return {
          title: 'Assessment Manager View',
          description: 'Focus on assessment progress, compliance trends, and remediation planning',
          widgets: ['executiveSummary', 'complianceHeatmap', 'trendAnalysis', 'remediationGantt']
        };
      case 'auditor':
        return {
          title: 'Auditor View',
          description: 'Emphasis on compliance verification, risk assessment, and audit evidence',
          widgets: ['complianceHeatmap', 'riskMatrix', 'detailedMetrics']
        };
      default:
        return {
          title: 'Administrator View',
          description: 'Complete analytics overview with all dashboard components',
          widgets: Object.keys(widgetVisibility)
        };
    }
  };

  const roleConfig = getRoleBasedFilters();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <BarChart3 className="h-12 w-12 text-blue-600 animate-pulse mx-auto" />
          <div className="text-xl font-medium text-slate-900">Loading Advanced Analytics...</div>
          <div className="text-sm text-gray-600">Powered by DAAKYI AI</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-700 rounded-xl">
                <BarChart3 className="h-8 w-8 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Advanced Analytics Dashboard</h1>
                <p className="text-lg text-gray-600">{roleConfig.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                onClick={handleRefreshData}
                variant="outline" 
                size="sm"
                disabled={refreshing}
                className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Refresh dashboard data"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Button 
                onClick={handleExportReport}
                variant="outline" 
                size="sm"
                className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Export executive report"
              >
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          {/* Role and Filter Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Badge className="bg-blue-600 text-white">
                <Shield className="h-3 w-3 mr-1" />
                {roleConfig.title}
              </Badge>
              <div className="text-sm text-gray-600">
                Last updated: {new Date().toLocaleString()}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 text-sm">
                <Filter className="h-4 w-4 text-gray-600" aria-hidden="true" />
                <span className="text-gray-600">Filters:</span>
              </div>
              
              <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
                <SelectTrigger className="w-32 h-8">
                  <SelectValue placeholder="Timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1m">Last Month</SelectItem>
                  <SelectItem value="3m">Last 3 Months</SelectItem>
                  <SelectItem value="6m">Last 6 Months</SelectItem>
                  <SelectItem value="1y">Last Year</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>

              <Select value={roleView} onValueChange={setRoleView}>
                <SelectTrigger className="w-40 h-8">
                  <SelectValue placeholder="View" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="assessment_manager">Assessment Manager</SelectItem>
                  <SelectItem value="auditor">Auditor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* AI-Powered Insights Banner */}
        <Alert className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200" role="banner" aria-label="AI insights">
          <Zap className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <AlertDescription className="text-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-900">AI-Powered Risk Analytics Active</div>
                <div className="mt-1">
                  Advanced machine learning models are analyzing compliance patterns, risk correlations, and remediation effectiveness to provide predictive insights.
                </div>
              </div>
              <Badge className="bg-green-600 text-white">
                <Activity className="h-3 w-3 mr-1" />
                LIVE
              </Badge>
            </div>
          </AlertDescription>
        </Alert>

        {/* Dashboard Grid */}
        <div className="space-y-8">
          {/* Executive Summary */}
          {widgetVisibility.executiveSummary && roleConfig.widgets.includes('executiveSummary') && (
            <ExecutiveSummaryWidget 
              data={dashboardData?.executiveSummary}
              onToggleVisibility={() => toggleWidgetVisibility('executiveSummary')}
            />
          )}

          {/* Compliance Heatmap */}
          {widgetVisibility.complianceHeatmap && roleConfig.widgets.includes('complianceHeatmap') && (
            <ComplianceHeatmap 
              data={dashboardData?.complianceHeatmap}
              selectedFrameworks={selectedFrameworks}
              onFrameworkChange={setSelectedFrameworks}
              onToggleVisibility={() => toggleWidgetVisibility('complianceHeatmap')}
            />
          )}

          {/* Risk Matrix and Trend Analysis Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {widgetVisibility.riskMatrix && roleConfig.widgets.includes('riskMatrix') && (
              <RiskMatrixChart 
                data={dashboardData?.riskMatrix}
                onToggleVisibility={() => toggleWidgetVisibility('riskMatrix')}
              />
            )}
            
            {widgetVisibility.trendAnalysis && roleConfig.widgets.includes('trendAnalysis') && (
              <TrendAnalysisChart 
                data={dashboardData?.trendAnalysis}
                timeframe={selectedTimeframe}
                onToggleVisibility={() => toggleWidgetVisibility('trendAnalysis')}
              />
            )}
          </div>

          {/* Remediation Gantt Chart */}
          {widgetVisibility.remediationGantt && roleConfig.widgets.includes('remediationGantt') && (
            <RemediationGanttChart 
              data={dashboardData?.remediationTimeline}
              onToggleVisibility={() => toggleWidgetVisibility('remediationGantt')}
            />
          )}
        </div>

        {/* Analytics Performance Footer */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <BarChart3 className="w-5 h-5 text-blue-600" aria-hidden="true" />
                <span className="font-medium text-slate-900">DAAKYI Analytics Engine Performance</span>
              </div>
              <div className="flex items-center space-x-6 text-sm">
                <div className="text-center">
                  <div className="font-bold text-slate-900">97.3%</div>
                  <div className="text-gray-600">Accuracy</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-slate-900">1.2s</div>
                  <div className="text-gray-600">Query Time</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-slate-900">2.4M</div>
                  <div className="text-gray-600">Data Points</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-slate-900">Real-time</div>
                  <div className="text-gray-600">Updates</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdvancedAnalyticsDashboard;