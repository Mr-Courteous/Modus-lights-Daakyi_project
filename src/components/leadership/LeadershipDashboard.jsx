import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Shield, 
  Target, 
  BarChart3,
  Users,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Star,
  Filter,
  Download,
  RefreshCw,
  Eye,
  MapPin,
  Activity,
  FileText,
  Lightbulb,
  Zap
} from 'lucide-react';

const LeadershipDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('month');
  const [selectedFrameworks, setSelectedFrameworks] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedTimeframe, selectedFrameworks]);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      
      const params = new URLSearchParams({
        timeframe: selectedTimeframe
      });
      if (selectedFrameworks) {
        params.append('frameworks', selectedFrameworks);
      }

      const response = await fetch(`${backendUrl}/api/mvp1/leadership/dashboard?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
        setError(null);
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      console.error('Error fetching leadership dashboard:', err);
      setError(err.message);
      
      // Fallback to comprehensive mock data for development
      setDashboardData({
        organizational_overview: {
          total_engagements: 8,
          active_engagements: 5,
          completed_engagements: 3,
          total_frameworks: 4,
          active_analysts: 12,
          active_auditors: 4,
          organization_maturity: "Managed",
          overall_compliance_score: 82.5,
          compliance_trend: "+5.2%",
          risk_exposure: "Medium",
          last_board_update: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
        },
        compliance_metrics: {
          overall_compliance_percentage: 82.5,
          framework_breakdown: {
            "ISO 27001": { score: 85.2, trend: "+3.1%", status: "On Track" },
            "NIST CSF": { score: 78.9, trend: "+7.2%", status: "Improving" },
            "SOC 2 Type I": { score: 89.1, trend: "+1.5%", status: "Excellent" },
            "Ghana CII Directives": { score: 76.3, trend: "+4.8%", status: "Developing" }
          },
          controls_summary: {
            total_controls: 345,
            implemented: 285,
            in_progress: 42,
            not_started: 18,
            implementation_rate: 82.6
          },
          audit_readiness: {
            ready_frameworks: 2,
            developing_frameworks: 2,
            estimated_readiness_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
            readiness_percentage: 78.5
          }
        },
        risk_assessment: {
          overall_risk_score: 65,
          risk_level: "Medium",
          critical_risks: 2,
          high_risks: 8,
          medium_risks: 23,
          low_risks: 67,
          top_risk_categories: [
            { category: "Data Protection", score: 72, trend: "Stable" },
            { category: "Access Management", score: 68, trend: "Improving" },
            { category: "Incident Response", score: 75, trend: "Declining" }
          ],
          risk_velocity: {
            risks_mitigated: 15,
            new_risks_identified: 8,
            net_risk_reduction: 7,
            trend: "Improving"
          }
        },
        framework_status: {
          frameworks_tracked: 4,
          frameworks_certified: 1,
          frameworks_in_assessment: 2,
          frameworks_planned: 1,
          certification_pipeline: [
            {
              framework: "SOC 2 Type I",
              status: "Certified",
              expiry_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
              confidence: 95.2
            },
            {
              framework: "ISO 27001",
              status: "Assessment",
              expected_certification: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
              confidence: 78.9
            }
          ]
        },
        performance_trends: {
          compliance_trend_data: [
            { period: "Q1 2024", score: 72.5 },
            { period: "Q2 2024", score: 76.2 },
            { period: "Q3 2024", score: 79.8 },
            { period: "Q4 2024", score: 82.5 }
          ],
          analyst_productivity: {
            submissions_per_month: 45,
            avg_completion_time: 3.2,
            quality_score: 87.3,
            trend: "Improving"
          },
          auditor_efficiency: {
            reviews_per_month: 38,
            avg_review_time: 2.1,
            approval_rate: 78.5,
            trend: "Stable"
          },
          ai_performance: {
            avg_confidence_score: 89.2,
            accuracy_rate: 94.5,
            processing_time: 1.3,
            trend: "Excellent"
          }
        },
        ai_insights: [
          {
            insight_id: "INS-ABC12345",
            type: "trend",
            title: "Compliance Velocity Acceleration",
            description: "AI analysis indicates 23% faster control implementation across all frameworks",
            confidence: 92.5,
            impact: "high",
            recommendation: "Leverage current momentum to accelerate ISO 27001 certification timeline"
          },
          {
            insight_id: "INS-DEF67890",
            type: "opportunity",
            title: "Framework Synergy Optimization",
            description: "Cross-framework control mapping reveals 34% efficiency gain opportunity",
            confidence: 89.7,
            impact: "high",
            recommendation: "Implement unified control framework for accelerated compliance"
          }
        ],
        strategic_recommendations: [
          {
            recommendation_id: "REC-ABC12345",
            priority: "critical",
            title: "Accelerate ISO 27001 Certification",
            description: "Current momentum and AI insights support fast-track certification approach",
            business_impact: "Revenue enablement for enterprise clients",
            implementation_timeline: "60 days",
            roi_estimate: "250% within 12 months"
          }
        ],
        executive_alerts: [
          {
            alert_id: "ALT-ABC12345",
            severity: "medium",
            title: "SOC 2 Certification Renewal Due",
            description: "SOC 2 Type I certification expires in 6 months",
            action_required: "Schedule renewal audit with approved firm",
            due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            owner: "Chief Compliance Officer"
          }
        ]
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchDashboardData(true);
  };

  const handleExportReport = () => {
    console.log('Export executive report');
    // Implement report export functionality
  };

  const getStatusColor = (status) => {
    const colors = {
      'On Track': 'text-green-600 bg-green-50 border-green-200',
      'Improving': 'text-blue-600 bg-blue-50 border-blue-200',
      'Excellent': 'text-purple-600 bg-purple-50 border-purple-200',
      'Developing': 'text-yellow-600 bg-yellow-50 border-yellow-200',
      'At Risk': 'text-red-600 bg-red-50 border-red-200'
    };
    return colors[status] || 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const getRiskLevelColor = (level) => {
    const colors = {
      'Low': 'text-green-600 bg-green-50',
      'Medium': 'text-yellow-600 bg-yellow-50',
      'High': 'text-orange-600 bg-orange-50',
      'Critical': 'text-red-600 bg-red-50'
    };
    return colors[level] || 'text-gray-600 bg-gray-50';
  };

  const getSeverityColor = (severity) => {
    const colors = {
      'low': 'text-green-600 bg-green-50 border-green-200',
      'medium': 'text-yellow-600 bg-yellow-50 border-yellow-200',
      'high': 'text-orange-600 bg-orange-50 border-orange-200',
      'critical': 'text-red-600 bg-red-50 border-red-200'
    };
    return colors[severity] || colors.medium;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading executive dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Executive Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Strategic compliance oversight and intelligence
              </p>
            </div>
            
            {/* DAAKYI AI Enhancement Banner */}
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2">
                <Star className="h-4 w-4" />
                <span className="text-sm font-medium">DAAKYI AI</span>
                <span className="bg-white bg-opacity-20 text-xs px-2 py-1 rounded">
                  EXECUTIVE INTELLIGENCE
                </span>
              </div>
              
              <div className="flex space-x-2">
                <button 
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                
                <button 
                  onClick={handleExportReport}
                  className="bg-purple-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 flex items-center"
                >
                  <Download className="h-4 w-4 mr-1" />
                  Export Report
                </button>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="pb-6 flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <select 
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
              </select>
            </div>
            
            <input
              type="text"
              placeholder="Filter frameworks (comma-separated)"
              value={selectedFrameworks}
              onChange={(e) => setSelectedFrameworks(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent w-64"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
              <p className="text-yellow-800">
                Using demo data. Backend connection: {error}
              </p>
            </div>
          </div>
        )}

        {/* Executive KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Overall Compliance</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">
                  {dashboardData?.organizational_overview?.overall_compliance_score || 0}%
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <Shield className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-green-600 font-medium">
                {dashboardData?.organizational_overview?.compliance_trend || "+0%"} from last period
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Engagements</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">
                  {dashboardData?.organizational_overview?.active_engagements || 0}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">
                of {dashboardData?.organizational_overview?.total_engagements || 0} total
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Risk Exposure</p>
                <p className="text-3xl font-bold text-yellow-600 mt-1">
                  {dashboardData?.risk_assessment?.risk_level || "Medium"}
                </p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">
                {dashboardData?.risk_assessment?.critical_risks || 0} critical risks
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Maturity Level</p>
                <p className="text-3xl font-bold text-green-600 mt-1">
                  {dashboardData?.organizational_overview?.organization_maturity || "Managed"}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">
                CMM Level 4
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Framework Status */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900">Framework Compliance Status</h2>
            </div>
            
            <div className="p-6">
              {dashboardData?.compliance_metrics?.framework_breakdown && (
                <div className="space-y-4">
                  {Object.entries(dashboardData.compliance_metrics.framework_breakdown).map(([framework, data]) => (
                    <div key={framework} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-gray-900">{framework}</h3>
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(data.status)}`}>
                            {data.status}
                          </span>
                          <span className="text-2xl font-bold text-gray-900">{data.score}%</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="w-full bg-gray-200 rounded-full h-2 mr-4">
                          <div 
                            className="bg-purple-600 h-2 rounded-full" 
                            style={{ width: `${data.score}%` }}
                          ></div>
                        </div>
                        <span className="text-green-600 font-medium whitespace-nowrap">
                          {data.trend} trend
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* AI Insights */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center space-x-2">
                  <Lightbulb className="h-5 w-5 text-purple-600" />
                  <h2 className="text-xl font-semibold text-gray-900">AI Insights</h2>
                </div>
              </div>
              <div className="p-6">
                {dashboardData?.ai_insights?.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.ai_insights.slice(0, 3).map((insight, index) => (
                      <div key={index} className="border-l-4 border-purple-400 pl-4">
                        <h3 className="font-medium text-gray-900 mb-1">{insight.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Star className="h-4 w-4 text-yellow-500" />
                            <span className="text-xs text-gray-500">{insight.confidence}% confidence</span>
                          </div>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            insight.impact === 'high' ? 'bg-red-50 text-red-700' :
                            insight.impact === 'medium' ? 'bg-yellow-50 text-yellow-700' :
                            'bg-green-50 text-green-700'
                          }`}>
                            {insight.impact?.toUpperCase()} IMPACT
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Lightbulb className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 text-sm">No AI insights available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Executive Alerts */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  <h2 className="text-xl font-semibold text-gray-900">Executive Alerts</h2>
                </div>
              </div>
              <div className="p-6">
                {dashboardData?.executive_alerts?.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.executive_alerts.map((alert, index) => (
                      <div key={index} className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)}`}>
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-medium text-gray-900">{alert.title}</h3>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                            {alert.severity?.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                        <div className="text-xs text-gray-500">
                          <div>Due: {formatDate(alert.due_date)}</div>
                          <div>Owner: {alert.owner}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <CheckCircle className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 text-sm">No active alerts</p>
                  </div>
                )}
              </div>
            </div>

            {/* Performance Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-blue-600" />
                  <h2 className="text-xl font-semibold text-gray-900">Performance Summary</h2>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Team Productivity</span>
                    <span className="font-medium text-green-600">
                      {dashboardData?.performance_trends?.analyst_productivity?.trend || "Stable"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">AI Performance</span>
                    <span className="font-medium text-purple-600">
                      {dashboardData?.performance_trends?.ai_performance?.trend || "Excellent"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Approval Rate</span>
                    <span className="font-medium text-blue-600">
                      {dashboardData?.performance_trends?.auditor_efficiency?.approval_rate || 0}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadershipDashboard;