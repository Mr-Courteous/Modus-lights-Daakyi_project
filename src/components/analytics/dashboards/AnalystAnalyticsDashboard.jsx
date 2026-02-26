import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Upload, 
  Target,
  TrendingUp,
  Clock,
  BarChart3,
  PieChart,
  Calendar,
  Users,
  Shield,
  CheckCircle,
  AlertTriangle,
  Eye,
  ArrowRight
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
 * Analyst Analytics Dashboard
 * Comprehensive analytics dashboard for Security Analysts
 * 
 * Features:
 * - Assessment progress tracking with visual charts
 * - Evidence upload metrics and trends
 * - Tokuro AI analysis results visualization
 * - Framework mapping progress analytics
 * - Real-time data updates and filtering
 * - Export capabilities for all data
 */

const AnalystAnalyticsDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Filter states
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const [selectedFrameworks, setSelectedFrameworks] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);

  // Data states
  const [analyticsData, setAnalyticsData] = useState({
    assessmentProgress: [],
    evidenceMetrics: [],
    tokuroAnalysis: [],
    frameworkProgress: [],
    timeSeriesData: [],
    comparisonData: []
  });

  // Mock data for demonstration
  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange, selectedFrameworks]);

  const fetchAnalyticsData = async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    else setLoading(true);

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Generate mock analytics data
      const mockData = {
        // Assessment progress over time
        assessmentProgress: generateMockTimeSeriesData(30, 75, 15).map(item => ({
          date: item.date,
          completed: Math.floor(item.value * 0.6),
          inProgress: Math.floor(item.value * 0.3),
          pending: Math.floor(item.value * 0.1)
        })),

        // Evidence upload metrics
        evidenceMetrics: [
          { name: 'Documents', value: 156, color: 'var(--daakyi-primary)' },
          { name: 'Screenshots', value: 89, color: 'var(--daakyi-success)' },
          { name: 'Logs', value: 67, color: 'var(--daakyi-accent)' },
          { name: 'Certificates', value: 23, color: 'var(--daakyi-secondary)' }
        ],

        // Tokuro AI confidence distribution
        tokuroAnalysis: [
          { name: 'High Confidence (90%+)', value: 142, color: 'var(--daakyi-success)' },
          { name: 'Medium (70-89%)', value: 87, color: 'var(--daakyi-accent)' },
          { name: 'Low (<70%)', value: 31, color: 'var(--daakyi-error)' }
        ],

        // Framework completion progress
        frameworkProgress: generateMockFrameworkData().map(fw => ({
          ...fw,
          completed: Math.floor(fw.value * 0.7),
          inProgress: Math.floor(fw.value * 0.2),
          pending: Math.floor(fw.value * 0.1)
        })),

        // Weekly trend data
        timeSeriesData: generateMockTimeSeriesData(7, 25, 8).map((item, index) => ({
          date: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index],
          evidenceUploads: item.value,
          assessmentCompletions: Math.floor(item.value * 0.4),
          tokuroAnalyses: Math.floor(item.value * 0.6)
        })),

        // Framework comparison data
        comparisonData: [
          { framework: 'ISO 27001', completion: 89, evidence: 67, confidence: 92 },
          { framework: 'SOC 2', completion: 82, evidence: 54, confidence: 87 },
          { framework: 'NIST CSF', completion: 91, evidence: 72, confidence: 94 },
          { framework: 'GDPR', completion: 85, evidence: 61, confidence: 89 },
          { framework: 'PCI DSS', completion: 78, evidence: 48, confidence: 83 }
        ]
      };

      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Export handlers
  const handleExportPDF = () => {
    console.log('Exporting PDF report...');
    // TODO: Implement PDF export
  };

  const handleExportCSV = () => {
    const csvData = analyticsData.comparisonData.map(item => ({
      Framework: item.framework,
      'Completion %': item.completion,
      'Evidence Count': item.evidence,
      'Confidence Score': item.confidence
    }));
    exportToCSV(csvData, 'analyst-analytics.csv');
  };

  const handleExportImage = () => {
    console.log('Exporting chart images...');
    // TODO: Implement image export
  };

  const handleExportExcel = () => {
    console.log('Exporting Excel file...');
    // TODO: Implement Excel export
  };

  // Clear all filters
  const handleClearFilters = () => {
    setDateRange({ start: null, end: null });
    setSelectedFrameworks([]);
    setSelectedRoles([]);
  };

  // Summary calculations
  const totalAssessments = analyticsData.comparisonData.reduce((sum, fw) => sum + fw.completion, 0);
  const totalEvidence = analyticsData.evidenceMetrics.reduce((sum, ev) => sum + ev.value, 0);
  const avgConfidence = analyticsData.comparisonData.length > 0 
    ? Math.round(analyticsData.comparisonData.reduce((sum, fw) => sum + fw.confidence, 0) / analyticsData.comparisonData.length)
    : 0;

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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 
            className="text-3xl font-bold"
            style={{ color: 'var(--daakyi-text)' }}
          >
            Assessment Analytics
          </h1>
          <p 
            className="text-lg mt-2"
            style={{ color: 'var(--daakyi-text-secondary)' }}
          >
            Comprehensive insights into your compliance assessment progress and performance
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge 
            className="px-3 py-1 text-sm font-medium"
            style={{
              backgroundColor: 'var(--daakyi-info)',
              color: 'white'
            }}
          >
            Analyst View
          </Badge>
          <ExportButton
            onExportPDF={handleExportPDF}
            onExportCSV={handleExportCSV}
            onExportImage={handleExportImage}
            onExportExcel={handleExportExcel}
            loading={refreshing}
          />
        </div>
      </div>

      {/* Analytics Filters */}
      <AnalyticsFilters
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        frameworks={['ISO 27001', 'SOC 2', 'NIST CSF', 'GDPR', 'PCI DSS', 'HIPAA']}
        selectedFrameworks={selectedFrameworks}
        onFrameworkChange={setSelectedFrameworks}
        roles={[]}
        selectedRoles={selectedRoles}
        onRoleChange={setSelectedRoles}
        onRefresh={() => fetchAnalyticsData(true)}
        onExport={handleExportCSV}
        onClearAll={handleClearFilters}
        loading={refreshing}
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricWidget
          title="Total Assessments"
          value={analyticsData.comparisonData.length}
          previousValue={analyticsData.comparisonData.length - 1}
          icon={FileText}
          format="number"
          status="info"
          tooltip="Total number of compliance frameworks being assessed"
          progress={{
            current: analyticsData.comparisonData.filter(fw => fw.completion >= 80).length,
            total: analyticsData.comparisonData.length,
            label: "Near completion"
          }}
        />
        
        <MetricWidget
          title="Evidence Uploaded"
          value={totalEvidence}
          previousValue={Math.floor(totalEvidence * 0.85)}
          icon={Upload}
          format="number"
          status="success"
          tooltip="Total evidence files uploaded across all frameworks"
        />
        
        <MetricWidget
          title="Avg Tokuro Score"
          value={avgConfidence}
          previousValue={avgConfidence - 3}
          unit="%"
          icon={Shield}
          format="number"
          status="success"
          tooltip="Average confidence score from Tokuro AI analysis"
        />
        
        <MetricWidget
          title="This Week Activity"
          value={analyticsData.timeSeriesData.reduce((sum, day) => sum + day.evidenceUploads, 0)}
          previousValue={Math.floor(analyticsData.timeSeriesData.reduce((sum, day) => sum + day.evidenceUploads, 0) * 0.9)}
          icon={TrendingUp}
          format="number"
          status="info"
          tooltip="Evidence uploads completed this week"
        />
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity Trend */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              Weekly Activity Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnalyticsChart
              type="bar"
              data={analyticsData.timeSeriesData}
              height={300}
              config={{
                xKey: 'date',
                bars: [
                  { key: 'evidenceUploads', color: 'var(--daakyi-primary)' },
                  { key: 'assessmentCompletions', color: 'var(--daakyi-success)' },
                  { key: 'tokuroAnalyses', color: 'var(--daakyi-accent)' }
                ],
                showLegend: true
              }}
            />
          </CardContent>
        </Card>

        {/* Evidence Type Distribution */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <PieChart className="w-5 h-5 mr-2" />
              Evidence Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnalyticsChart
              type="pie"
              data={analyticsData.evidenceMetrics}
              height={300}
              config={{
                valueKey: 'value',
                showLabels: true,
                showLegend: true
              }}
            />
          </CardContent>
        </Card>
      </div>

      {/* Framework Progress Analysis */}
      <Card className="daakyi-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Target className="w-5 h-5 mr-2" />
              Framework Completion Progress
            </CardTitle>
            <Link to="/analyst/assessments">
              <DaakyiButton variant="ghost" size="sm">
                View Details
                <ArrowRight className="w-4 h-4 ml-1" />
              </DaakyiButton>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <AnalyticsChart
            type="bar"
            data={analyticsData.comparisonData}
            height={350}
            config={{
              xKey: 'framework',
              bars: [
                { key: 'completion', color: 'var(--daakyi-primary)' },
                { key: 'confidence', color: 'var(--daakyi-success)' }
              ],
              showLegend: true,
              unit: '%'
            }}
          />
        </CardContent>
      </Card>

      {/* Tokuro AI Analysis Results */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Confidence Distribution */}
        <Card className="daakyi-card">
          <CardHeader>
            <CardTitle 
              className="flex items-center text-sm"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <Shield className="w-4 h-4 mr-2" />
              Tokuro AI Confidence
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnalyticsChart
              type="pie"
              data={analyticsData.tokuroAnalysis}
              height={250}
              config={{
                valueKey: 'value',
                showLabels: false,
                showLegend: true
              }}
            />
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="daakyi-card lg:col-span-2">
          <CardHeader>
            <CardTitle 
              className="flex items-center"
              style={{ color: 'var(--daakyi-text)' }}
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              Performance Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div 
                  className="text-2xl font-bold"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  {analyticsData.tokuroAnalysis[0]?.value || 0}
                </div>
                <div 
                  className="text-sm"
                  style={{ color: 'var(--daakyi-text-muted)' }}
                >
                  High Confidence
                </div>
              </div>
              <div className="text-center">
                <div 
                  className="text-2xl font-bold"
                  style={{ color: 'var(--daakyi-primary)' }}
                >
                  {Math.round((totalAssessments / analyticsData.comparisonData.length) || 0)}%
                </div>
                <div 
                  className="text-sm"
                  style={{ color: 'var(--daakyi-text-muted)' }}
                >
                  Avg Completion
                </div>
              </div>
              <div className="text-center">
                <div 
                  className="text-2xl font-bold"
                  style={{ color: 'var(--daakyi-accent)' }}
                >
                  {totalEvidence}
                </div>
                <div 
                  className="text-sm"
                  style={{ color: 'var(--daakyi-text-muted)' }}
                >
                  Evidence Files
                </div>
              </div>
              <div className="text-center">
                <div 
                  className="text-2xl font-bold"
                  style={{ color: 'var(--daakyi-info)' }}
                >
                  {analyticsData.comparisonData.filter(fw => fw.completion >= 90).length}
                </div>
                <div 
                  className="text-sm"
                  style={{ color: 'var(--daakyi-text-muted)' }}
                >
                  Near Complete
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Items */}
      <Card className="daakyi-card">
        <CardHeader>
          <CardTitle 
            className="flex items-center"
            style={{ color: 'var(--daakyi-text)' }}
          >
            <AlertTriangle className="w-5 h-5 mr-2" />
            Recommended Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analyticsData.comparisonData
              .filter(fw => fw.completion < 80)
              .map((fw, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle 
                      className="w-4 h-4"
                      style={{ color: 'var(--daakyi-accent)' }}
                    />
                    <div>
                      <div 
                        className="font-medium"
                        style={{ color: 'var(--daakyi-text)' }}
                      >
                        Complete {fw.framework} assessment
                      </div>
                      <div 
                        className="text-sm"
                        style={{ color: 'var(--daakyi-text-muted)' }}
                      >
                        Current progress: {fw.completion}% - {fw.evidence} evidence files
                      </div>
                    </div>
                  </div>
                  <Link to={`/analyst/assessments?framework=${fw.framework}`}>
                    <DaakyiButton variant="secondary" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      Review
                    </DaakyiButton>
                  </Link>
                </div>
              ))}
            
            {analyticsData.comparisonData.filter(fw => fw.completion < 80).length === 0 && (
              <div className="text-center py-4">
                <CheckCircle 
                  className="w-8 h-8 mx-auto mb-2"
                  style={{ color: 'var(--daakyi-success)' }}
                />
                <div 
                  className="font-medium"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  Great work! All frameworks are on track
                </div>
                <div 
                  className="text-sm"
                  style={{ color: 'var(--daakyi-text-muted)' }}
                >
                  No immediate actions required
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalystAnalyticsDashboard;