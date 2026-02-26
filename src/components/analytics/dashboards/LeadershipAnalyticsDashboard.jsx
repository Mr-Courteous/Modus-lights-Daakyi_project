import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart3,
  TrendingUp,
  Shield,
  Users,
  Target,
  AlertTriangle,
  CheckCircle,
  Clock,
  Award,
  Download,
  Eye,
  ArrowRight,
  Calendar,
  MapPin,
  DollarSign,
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
 * Leadership Analytics Dashboard
 * Executive-level analytics dashboard for organizational compliance oversight
 * 
 * Features:
 * - Strategic compliance status by department/framework
 * - Historical trends and risk score analytics
 * - Gap closure rate and time-to-remediate metrics
 * - High-priority flags and executive KPIs
 * - Board-ready export capabilities (PDF, PowerPoint)
 * - Organization-wide insights and team performance
 */

const LeadershipAnalyticsDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Filter states
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const [selectedFrameworks, setSelectedFrameworks] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);

  // Data states
  const [executiveData, setExecutiveData] = useState({
    complianceOverview: [],
    riskTrends: [],
    departmentPerformance: [],
    frameworkStatus: [],
    timeline: [],
    budgetAnalysis: [],
    teamMetrics: []
  });

  useEffect(() => {
    fetchExecutiveData();
  }, [dateRange, selectedFrameworks, selectedDepartments]);

  const fetchExecutiveData = async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    else setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1200));

      // Generate executive-level mock data
      const mockData = {
        // Organization-wide compliance status
        complianceOverview: [
          { 
            name: 'Q1 2024', 
            compliance: 84, 
            risks: 23, 
            remediated: 15,
            target: 90
          },
          { 
            name: 'Q2 2024', 
            compliance: 87, 
            risks: 19, 
            remediated: 18,
            target: 90
          },
          { 
            name: 'Q3 2024', 
            compliance: 89, 
            risks: 16, 
            remediated: 22,
            target: 90
          },
          { 
            name: 'Q4 2024', 
            compliance: 92, 
            risks: 12, 
            remediated: 28,
            target: 90
          }
        ],

        // Risk trends over time
        riskTrends: generateMockTimeSeriesData(12, 25, 8).map((item, index) => ({
          month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][index] || `Month ${index + 1}`,
          critical: Math.floor(item.value * 0.15),
          high: Math.floor(item.value * 0.25),
          medium: Math.floor(item.value * 0.35),
          low: Math.floor(item.value * 0.25)
        })),

        // Department performance comparison
        departmentPerformance: [
          { 
            department: 'IT Operations', 
            compliance: 94, 
            assessments: 12, 
            risks: 3, 
            budget: 125000,
            team: 8,
            trend: 'up'
          },
          { 
            department: 'Security', 
            compliance: 91, 
            assessments: 15, 
            risks: 5, 
            budget: 180000,
            team: 6,
            trend: 'up'
          },
          { 
            department: 'Data Management', 
            compliance: 87, 
            assessments: 9, 
            risks: 7, 
            budget: 95000,
            team: 5,
            trend: 'stable'
          },
          { 
            department: 'Finance', 
            compliance: 89, 
            assessments: 8, 
            risks: 4, 
            budget: 75000,
            team: 4,
            trend: 'up'
          },
          { 
            department: 'HR', 
            compliance: 82, 
            assessments: 6, 
            risks: 8, 
            budget: 65000,
            team: 3,
            trend: 'down'
          }
        ],

        // Framework strategic overview
        frameworkStatus: [
          { 
            framework: 'ISO 27001', 
            status: 'Excellent', 
            completion: 94, 
            investment: 45000,
            roi: 125,
            deadline: '2024-03-15',
            priority: 'High'
          },
          { 
            framework: 'SOC 2 Type II', 
            status: 'On Track', 
            completion: 87, 
            investment: 38000,
            roi: 110,
            deadline: '2024-02-28',
            priority: 'Critical'
          },
          { 
            framework: 'NIST CSF', 
            status: 'Excellent', 
            completion: 91, 
            investment: 42000,
            roi: 132,
            deadline: '2024-04-10',
            priority: 'High'
          },
          { 
            framework: 'GDPR', 
            status: 'Good', 
            completion: 85, 
            investment: 29000,
            roi: 98,
            deadline: '2024-03-20',
            priority: 'Medium'
          },
          { 
            framework: 'PCI DSS', 
            status: 'Needs Attention', 
            completion: 78, 
            investment: 35000,
            roi: 85,
            deadline: '2024-02-15',
            priority: 'Critical'
          }
        ],

        // Remediation timeline
        timeline: generateMockTimeSeriesData(6, 12, 4).map((item, index) => ({
          period: `${index + 1}M ago`,
          identified: Math.floor(item.value * 1.2),
          remediated: item.value,
          backlog: Math.floor(item.value * 0.3)
        })),

        // Budget and ROI analysis
        budgetAnalysis: [
          { category: 'Technology', allocated: 280000, spent: 245000, roi: 118 },
          { category: 'Training', allocated: 85000, spent: 67000, roi: 142 },
          { category: 'Consulting', allocated: 150000, spent: 138000, roi: 105 },
          { category: 'Tools & Software', allocated: 120000, spent: 115000, roi: 128 },
          { category: 'Certification', allocated: 75000, spent: 68000, roi: 156 }
        ]
      };

      setExecutiveData(mockData);
    } catch (error) {
      console.error('Error fetching executive analytics:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Export handlers for executive reports
  const handleExportExecutiveReport = () => {
    console.log('Generating executive PDF report...');
    // TODO: Generate comprehensive PDF report
  };

  const handleExportPowerPoint = () => {
    console.log('Generating PowerPoint presentation...');
    // TODO: Generate board presentation slides
  };

  const handleExportCSV = () => {
    const csvData = executiveData.departmentPerformance.map(dept => ({
      Department: dept.department,
      'Compliance %': dept.compliance,
      'Active Assessments': dept.assessments,
      'Risk Count': dept.risks,
      'Budget Allocated': dept.budget,
      'Team Size': dept.team,
      'Trend': dept.trend
    }));
    exportToCSV(csvData, 'leadership-analytics.csv');
  };

  // Clear all filters
  const handleClearFilters = () => {
    setDateRange({ start: null, end: null });
    setSelectedFrameworks([]);
    setSelectedDepartments([]);
  };

  // Calculate executive KPIs
  const totalCompliance = Math.round(
    executiveData.departmentPerformance.reduce((sum, dept) => sum + dept.compliance, 0) / 
    (executiveData.departmentPerformance.length || 1)
  );
  
  const totalRisks = executiveData.departmentPerformance.reduce((sum, dept) => sum + dept.risks, 0);
  const totalBudget = executiveData.departmentPerformance.reduce((sum, dept) => sum + dept.budget, 0);
  const avgROI = Math.round(
    executiveData.budgetAnalysis.reduce((sum, item) => sum + item.roi, 0) / 
    (executiveData.budgetAnalysis.length || 1)
  );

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
      {/* Executive Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 
            className="text-3xl font-bold"
            style={{ color: 'var(--daakyi-text)' }}
          >
            Executive Compliance Dashboard
          </h1>
          <p 
            className="text-lg mt-2"
            style={{ color: 'var(--daakyi-text-secondary)' }}
          >
            Strategic oversight of organizational compliance posture and risk management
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
            Executive View
          </Badge>
          <DaakyiButton variant="secondary" size="sm" onClick={handleExportPowerPoint}>
            <Download className="w-4 h-4 mr-2" />
            Board Slides
          </DaakyiButton>
          <ExportButton
            onExportPDF={handleExportExecutiveReport}
            onExportCSV={handleExportCSV}
            onExportImage={() => console.log('Export charts')}
            onExportExcel={() => console.log('Export Excel')}
            loading={refreshing}
          />
        </div>
      </div>

      {/* Executive Filters */}
      <AnalyticsFilters
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        frameworks={['ISO 27001', 'SOC 2', 'NIST CSF', 'GDPR', 'PCI DSS']}
        selectedFrameworks={selectedFrameworks}
        onFrameworkChange={setSelectedFrameworks}
        roles={['IT Operations', 'Security', 'Data Management', 'Finance', 'HR']}
        selectedRoles={selectedDepartments}
        onRoleChange={setSelectedDepartments}
        onRefresh={() => fetchExecutiveData(true)}
        onExport={handleExportCSV}
        onClearAll={handleClearFilters}
        loading={refreshing}
      />

      {/* Executive KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricWidget
          title="Organization Compliance"
          value={totalCompliance}
          previousValue={totalCompliance - 3}
          unit="%"
          icon={Shield}
          format="number"
          status={totalCompliance >= 90 ? "success" : totalCompliance >= 80 ? "info" : "warning"}
          tooltip="Average compliance score across all departments"
          trend="up"
          trendValue="+2.8%"
        />
        
        <MetricWidget
          title="Active Risk Items"
          value={totalRisks}
          previousValue={totalRisks + 5}
          icon={AlertTriangle}
          format="number"
          status={totalRisks <= 20 ? "success" : totalRisks <= 40 ? "warning" : "error"}
          tooltip="Total number of unresolved risk items across the organization"
          trend="down"
          trendValue="-12.5%"
        />
        
        <MetricWidget
          title="Compliance Budget"
          value={Math.round(totalBudget / 1000)}
          previousValue={Math.round(totalBudget / 1000) * 0.95}
          unit="K"
          icon={DollarSign}
          format="currency"
          status="info"
          tooltip="Total allocated budget for compliance initiatives"
          progress={{
            current: executiveData.budgetAnalysis.reduce((sum, item) => sum + item.spent, 0),
            total: executiveData.budgetAnalysis.reduce((sum, item) => sum + item.allocated, 0),
            label: "Budget utilized"
          }}
        />
        
        <MetricWidget
          title="Average ROI"
          value={avgROI}
          previousValue={avgROI - 8}
          unit="%"
          icon={TrendingUp}
          format="number"
          status="success"
          tooltip="Return on investment for compliance programs"
          trend="up"
          trendValue="+6.8%"
        />
      </div>

      {/* Strategic Overview Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quarterly Compliance Progress */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              Quarterly Compliance Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnalyticsChart
              type="area"
              data={executiveData.complianceOverview}
              height={300}
              config={{
                xKey: 'name',
                areas: [
                  { key: 'compliance', color: 'var(--daakyi-primary)' },
                  { key: 'target', color: 'var(--daakyi-success)' }
                ],
                showLegend: true,
                unit: '%'
              }}
            />
          </CardContent>
        </Card>

        {/* Risk Distribution by Severity */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Shield className="w-5 h-5 mr-2" />
              Risk Severity Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnalyticsChart
              type="area"
              data={executiveData.riskTrends.slice(6, 12)}
              height={300}
              config={{
                xKey: 'month',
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

      {/* Department Performance Matrix */}
      <Card className="daakyi-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Users className="w-5 h-5 mr-2" />
              Department Performance Overview
            </CardTitle>
            <Link to="/leadership/teams">
              <DaakyiButton variant="ghost" size="sm">
                Detailed View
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
                  <th className="text-left p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Department</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Compliance</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Assessments</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Risks</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Budget</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Team</th>
                  <th className="text-center p-3" style={{ color: 'var(--daakyi-text-secondary)' }}>Trend</th>
                </tr>
              </thead>
              <tbody>
                {executiveData.departmentPerformance.map((dept, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50" style={{ borderColor: 'var(--daakyi-border)' }}>
                    <td className="p-3">
                      <div className="font-medium" style={{ color: 'var(--daakyi-text)' }}>
                        {dept.department}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <Badge 
                        style={{
                          backgroundColor: dept.compliance >= 90 ? 'var(--daakyi-success)' : 
                                          dept.compliance >= 85 ? 'var(--daakyi-primary)' : 
                                          'var(--daakyi-accent)',
                          color: 'white'
                        }}
                      >
                        {dept.compliance}%
                      </Badge>
                    </td>
                    <td className="p-3 text-center" style={{ color: 'var(--daakyi-text)' }}>
                      {dept.assessments}
                    </td>
                    <td className="p-3 text-center">
                      <Badge 
                        variant="outline"
                        style={{
                          borderColor: dept.risks <= 3 ? 'var(--daakyi-success)' : 
                                      dept.risks <= 6 ? 'var(--daakyi-accent)' : 
                                      'var(--daakyi-error)',
                          color: dept.risks <= 3 ? 'var(--daakyi-success)' : 
                                 dept.risks <= 6 ? 'var(--daakyi-accent)' : 
                                 'var(--daakyi-error)'
                        }}
                      >
                        {dept.risks}
                      </Badge>
                    </td>
                    <td className="p-3 text-center" style={{ color: 'var(--daakyi-text)' }}>
                      ${(dept.budget / 1000).toFixed(0)}K
                    </td>
                    <td className="p-3 text-center" style={{ color: 'var(--daakyi-text)' }}>
                      {dept.team}
                    </td>
                    <td className="p-3 text-center">
                      {dept.trend === 'up' ? (
                        <TrendingUp className="w-4 h-4 mx-auto" style={{ color: 'var(--daakyi-success)' }} />
                      ) : dept.trend === 'down' ? (
                        <TrendingUp className="w-4 h-4 mx-auto rotate-180" style={{ color: 'var(--daakyi-error)' }} />
                      ) : (
                        <div className="w-4 h-1 bg-gray-400 rounded mx-auto"></div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Strategic Insights and Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Framework Investment Analysis */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Award className="w-5 h-5 mr-2" />
              Framework ROI Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnalyticsChart
              type="bar"
              data={executiveData.frameworkStatus.map(fw => ({
                name: fw.framework,
                completion: fw.completion,
                roi: fw.roi
              }))}
              height={300}
              config={{
                xKey: 'name',
                bars: [
                  { key: 'completion', color: 'var(--daakyi-primary)' },
                  { key: 'roi', color: 'var(--daakyi-success)' }
                ],
                showLegend: true
              }}
            />
          </CardContent>
        </Card>

        {/* Executive Action Items */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Target className="w-5 h-5 mr-2" />
              Strategic Priorities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {executiveData.frameworkStatus
                .filter(fw => fw.priority === 'Critical' || fw.completion < 85)
                .slice(0, 4)
                .map((fw, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg" 
                       style={{ backgroundColor: 'var(--daakyi-background-alt)' }}>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-2 h-2 rounded-full"
                        style={{ 
                          backgroundColor: fw.priority === 'Critical' ? 'var(--daakyi-error)' : 
                                          fw.completion < 85 ? 'var(--daakyi-accent)' : 
                                          'var(--daakyi-success)' 
                        }}
                      />
                      <div>
                        <div 
                          className="font-medium text-sm"
                          style={{ color: 'var(--daakyi-text)' }}
                        >
                          {fw.framework} - {fw.completion}% Complete
                        </div>
                        <div 
                          className="text-xs"
                          style={{ color: 'var(--daakyi-text-muted)' }}
                        >
                          {fw.priority} Priority • Deadline: {fw.deadline}
                        </div>
                      </div>
                    </div>
                    <Badge 
                      size="sm"
                      style={{
                        backgroundColor: fw.priority === 'Critical' ? 'var(--daakyi-error)' : 
                                        fw.priority === 'High' ? 'var(--daakyi-accent)' : 
                                        'var(--daakyi-primary)',
                        color: 'white'
                      }}
                    >
                      {fw.priority}
                    </Badge>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Executive Summary Footer */}
      <Card className="daakyi-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div 
                className="text-lg font-semibold"
                style={{ color: 'var(--daakyi-text)' }}
              >
                Executive Summary
              </div>
              <div 
                className="text-sm max-w-2xl"
                style={{ color: 'var(--daakyi-text-secondary)' }}
              >
                Organization-wide compliance at <strong>{totalCompliance}%</strong> with <strong>{totalRisks}</strong> active risk items. 
                ROI averaging <strong>{avgROI}%</strong> across all compliance programs. 
                PCI DSS requires immediate attention before the February deadline.
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Link to="/leadership/reports">
                <DaakyiButton variant="secondary">
                  <Eye className="w-4 h-4 mr-2" />
                  Detailed Reports
                </DaakyiButton>
              </Link>
              <DaakyiButton variant="primary" onClick={handleExportExecutiveReport}>
                <Download className="w-4 h-4 mr-2" />
                Executive Report
              </DaakyiButton>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LeadershipAnalyticsDashboard;