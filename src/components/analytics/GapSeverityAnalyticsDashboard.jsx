import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WorkflowProgressIndicator from '../common/WorkflowProgressIndicator';
import ContextualActionPanel from '../common/ContextualActionPanel';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
  Target,
  Zap,
  Brain,
  BarChart3,
  PieChart,
  LineChart,
  Thermometer,
  Network,
  GitBranch,
  Clock,
  DollarSign,
  Shield,
  Eye,
  Download,
  RefreshCw,
  Filter,
  Calendar,
  MapPin,
  Layers,
  Users,
  Building2,
  TrendingUp as TrendUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
  ArrowUp,
  ArrowDown,
  Minus,
  Play,
  Pause,
  RotateCw,
  Settings,
  Star,
  Flame,
  Snowflake,
  Wind
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Cell,
  Pie,
  ScatterChart,
  Scatter,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Treemap,
  Sankey
} from 'recharts';

const GapSeverityAnalyticsDashboard = () => {
  // State management
  const [activeTab, setActiveTab] = useState('heatmap');
  const [loading, setLoading] = useState(false);
  const [heatmapData, setHeatmapData] = useState(null);
  const [interdependencyData, setInterdependencyData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [businessImpactData, setBusinessImpactData] = useState(null);
  const [analyticsOverview, setAnalyticsOverview] = useState(null);
  const [filters, setFilters] = useState({
    frameworks: ['ISO/IEC 27001:2022', 'NIST CSF v2.0', 'SOC 2 Type II'],
    timeRange: 90,
    severityThreshold: 5.0,
    businessUnits: ['operations', 'engineering']
  });
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);
  const [showContextualPanel, setShowContextualPanel] = useState(true);
  const intervalRef = useRef(null);

  // Backend URL
  const backendUrl = process.env.REACT_APP_BACKEND_URL;

  // Fetch analytics overview on component mount
  useEffect(() => {
    fetchAnalyticsOverview();

    // Set up real-time updates
    if (realTimeUpdates) {
      intervalRef.current = setInterval(() => {
        fetchAnalyticsOverview();
      }, 30000); // Update every 30 seconds
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [realTimeUpdates]);

  // API call functions
  const fetchAnalyticsOverview = async () => {
    try {
      const token = localStorage.getItem('daakyi_token');
      if (!token || !backendUrl) return;

      const response = await fetch(`${backendUrl}/api/ai-gap-analysis/detect`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const apiData = await response.json();
        // Transform gap analysis response into analytics overview format
        const gaps = apiData.gaps || [];
        const totalGaps = gaps.length;
        const avgConfidence = totalGaps > 0
          ? gaps.reduce((sum, g) => sum + (g.ai_confidence || 0), 0) / totalGaps
          : 0;
        const readinessScore = apiData.overall_risk_score
          ? Math.round((10 - apiData.overall_risk_score) * 10)
          : 50;

        setAnalyticsOverview({
          summary_stats: {
            total_frameworks: apiData.frameworks_analyzed?.length || 0,
            active_assessments: totalGaps,
            critical_gaps: apiData.gaps_by_severity?.critical || 0,
            overall_readiness: readinessScore,
            trend_direction: readinessScore > 60 ? 'improving' : 'needs_attention'
          },
          severity_distribution: {
            critical: apiData.gaps_by_severity?.critical || 0,
            high: apiData.gaps_by_severity?.high || 0,
            medium: apiData.gaps_by_severity?.medium || 0,
            low: apiData.gaps_by_severity?.low || 0,
            minimal: apiData.gaps_by_severity?.info || 0
          },
          forecast_indicators: {
            '3_month_readiness': Math.min(100, readinessScore + 10),
            '6_month_readiness': Math.min(100, readinessScore + 20),
            '12_month_readiness': Math.min(100, readinessScore + 30),
            confidence_score: avgConfidence
          },
          business_impact_summary: {
            potential_savings: totalGaps * 35000,
            investment_required: totalGaps * 20000,
            roi_percentage: totalGaps > 0 ? Math.round(((totalGaps * 35000 - totalGaps * 20000) / (totalGaps * 20000)) * 100) : 0,
            payback_months: totalGaps > 0 ? Math.round(12 * (totalGaps * 20000) / (totalGaps * 35000)) : 0
          }
        });
      }
    } catch (error) {
      console.error('Failed to fetch analytics overview:', error);
    }
  };

  const generateHeatmap = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('daakyi_token');
      if (!token || !backendUrl) { setLoading(false); return; }

      const response = await fetch(`${backendUrl}/api/ai-gap-analysis/detect`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const apiData = await response.json();
        const gaps = apiData.gaps || [];
        const frameworks = [...new Set(gaps.flatMap(g => g.affected_frameworks || []))];

        setHeatmapData({
          heatmap_id: apiData.analysis_id || `heatmap_${Date.now()}`,
          severity_matrix: frameworks.map(fw =>
            gaps.filter(g => g.affected_frameworks?.includes(fw)).map(g => ({
              control_id: g.missing_controls?.[0] || g.id,
              framework: fw,
              severity_score: g.risk_score || 5.0,
              risk_level: g.severity,
              impact_category: [g.risk_category || 'compliance'],
              remediation_effort: g.estimated_effort_days || 30,
              cascading_risk: g.risk_score ? g.risk_score * 0.8 : 4.0
            }))
          ),
          trend_analysis: {
            severity_trend: 'improving',
            trend_percentage: 10,
            critical_controls_trend: -(apiData.gaps_by_severity?.critical || 0),
            overall_trajectory: (apiData.overall_risk_score || 5) < 5 ? 'positive' : 'needs_improvement'
          },
          risk_distribution: {
            critical: apiData.gaps_by_severity?.critical || 0,
            high: apiData.gaps_by_severity?.high || 0,
            medium: apiData.gaps_by_severity?.medium || 0,
            low: apiData.gaps_by_severity?.low || 0,
            minimal: apiData.gaps_by_severity?.info || 0
          },
          hotspots: gaps.filter(g => g.risk_score >= 7).map(g => ({
            control_id: g.missing_controls?.[0] || g.id,
            framework: g.affected_frameworks?.[0] || 'Unknown',
            severity_score: g.risk_score,
            priority: g.severity === 'critical' ? 'immediate_attention' : 'high_priority'
          })),
          recommendations: apiData.ai_insights?.slice(0, 3) || []
        });
      }
    } catch (error) {
      console.error('Failed to generate heatmap:', error);
    }
    setLoading(false);
  };

  const analyzeInterdependencies = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('daakyi_token');
      if (!token || !backendUrl) { setLoading(false); return; }

      const response = await fetch(`${backendUrl}/api/ai-gap-analysis/detect`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const apiData = await response.json();
        const gaps = apiData.gaps || [];

        // Build interdependency nodes from real gaps
        const nodes = gaps.map(g => ({
          control_id: g.missing_controls?.[0] || g.id,
          framework: g.affected_frameworks?.[0] || 'Unknown',
          influence_score: g.ai_confidence || 0.5,
          dependency_count: g.dependencies?.length || 0,
          cascading_impact: (g.risk_score || 5) / 10,
          connected_controls: g.dependencies || []
        }));

        // Build edges from shared frameworks
        const edges = [];
        for (let i = 0; i < gaps.length; i++) {
          for (let j = i + 1; j < gaps.length; j++) {
            const shared = (gaps[i].affected_frameworks || []).filter(fw =>
              (gaps[j].affected_frameworks || []).includes(fw)
            );
            if (shared.length > 0) {
              edges.push({
                source_control: gaps[i].missing_controls?.[0] || gaps[i].id,
                target_control: gaps[j].missing_controls?.[0] || gaps[j].id,
                relationship_type: 'correlates',
                strength: shared.length / Math.max(gaps[i].affected_frameworks?.length || 1, 1),
                risk_amplification: 1 + (gaps[i].risk_score + gaps[j].risk_score) / 20
              });
            }
          }
        }

        setInterdependencyData({
          analysis_id: apiData.analysis_id || `interdep_${Date.now()}`,
          nodes,
          edges,
          critical_paths: gaps.filter(g => g.severity === 'critical').map(g => ({
            path_id: g.id,
            controls: g.missing_controls || [],
            risk_amplification: g.risk_score ? g.risk_score / 4 : 1.5,
            impact_description: g.description
          })),
          impact_scenarios: [
            {
              scenario: 'Current Gap Impact',
              affected_controls: gaps.length,
              cascading_probability: gaps.length > 0 ? gaps.reduce((s, g) => s + (g.risk_score || 5), 0) / (gaps.length * 10) : 0,
              business_impact: (apiData.overall_risk_score || 5) > 7 ? 'critical' : 'moderate'
            }
          ]
        });
      }
    } catch (error) {
      console.error('Failed to analyze interdependencies:', error);
    }
    setLoading(false);
  };

  const generateForecast = async (horizon = "3_months") => {
    setLoading(true);
    try {
      const token = localStorage.getItem('daakyi_token');
      if (!token || !backendUrl) { setLoading(false); return; }

      const response = await fetch(`${backendUrl}/api/ai-gap-analysis/predict-compliance`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          target_frameworks: filters.frameworks,
          timeline_months: horizon === '3_months' ? 3 : horizon === '6_months' ? 6 : 12,
          available_budget: 200000,
          current_maturity_level: 'intermediate'
        })
      });

      if (response.ok) {
        const data = await response.json();
        const readinessScore = (data.readiness_score || 50) / 100;

        // Generate forecast timeline data
        const weeks = horizon === '3_months' ? 13 : horizon === '6_months' ? 26 : 52;
        const forecastPoints = Array.from({ length: weeks }, (_, i) => ({
          date: new Date(Date.now() + i * 7 * 24 * 60 * 60 * 1000).toISOString(),
          predicted_readiness: Math.min(0.98, readinessScore + (i * (1 - readinessScore) / weeks)),
          confidence_interval: [readinessScore * 0.9, Math.min(1, readinessScore * 1.1)],
          risk_trajectory: Math.max(0.02, (1 - readinessScore) - i * (1 - readinessScore) / weeks),
          milestone_probability: data.success_probability || 0.75
        }));

        setForecastData({
          forecast_id: `forecast_${Date.now()}`,
          horizon,
          baseline_readiness: readinessScore,
          forecast_data: forecastPoints,
          scenarios: {
            optimistic: forecastPoints.map(p => ({ ...p, predicted_readiness: Math.min(0.98, p.predicted_readiness * 1.15) })),
            pessimistic: forecastPoints.map(p => ({ ...p, predicted_readiness: p.predicted_readiness * 0.85 }))
          },
          key_milestones: (data.critical_path_items || []).map((item, idx) => ({
            name: item,
            target_date: new Date(Date.now() + (idx + 1) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            probability: data.success_probability || 0.75
          })),
          confidence_score: data.success_probability || 0.75
        });
      }
    } catch (error) {
      console.error('Failed to generate forecast:', error);
    }
    setLoading(false);
  };

  const generateBusinessImpact = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('daakyi_token');
      if (!token || !backendUrl) { setLoading(false); return; }

      const response = await fetch(`${backendUrl}/api/ai-gap-analysis/detect`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const apiData = await response.json();
        const gaps = apiData.gaps || [];
        const totalCost = gaps.reduce((sum, g) => sum + (g.estimated_cost || 20000), 0);
        const totalEffort = gaps.reduce((sum, g) => sum + (g.estimated_effort_days || 30), 0);
        const readinessScore = apiData.overall_risk_score
          ? Math.round((10 - apiData.overall_risk_score) * 10)
          : 50;

        setBusinessImpactData({
          assessment_id: apiData.analysis_id || `impact_${Date.now()}`,
          executive_summary: {
            overall_risk_level: (apiData.overall_risk_score || 5) > 7 ? 'high' : 'moderate',
            projected_improvement: `${gaps.length} compliance gaps identified across ${apiData.frameworks_analyzed?.length || 0} frameworks`,
            key_investments_needed: apiData.ai_insights?.slice(0, 2) || ['Gap remediation'],
            confidence_level: gaps.length > 0 ? 'high' : 'low'
          },
          impact_metrics: gaps.slice(0, 3).map(g => ({
            metric_name: g.title,
            current_value: g.risk_score || 5,
            projected_value: Math.max(1, (g.risk_score || 5) * 0.4),
            impact_magnitude: (g.risk_score || 5) / 10,
            confidence: g.ai_confidence || 0.75
          })),
          cost_benefit_analysis: {
            total_investment_required: totalCost,
            projected_cost_savings: Math.round(totalCost * 1.75),
            roi_percentage: 75,
            payback_period_months: Math.round(totalEffort / 30) + 6
          },
          dashboard_data: {
            key_metrics: {
              risk_score: apiData.overall_risk_score || 5,
              compliance_readiness: readinessScore,
              projected_savings: `$${Math.round(totalCost * 1.75 / 1000)}K`,
              time_to_target: `${Math.round(totalEffort / 30)} months`
            }
          }
        });
      }
    } catch (error) {
      console.error('Failed to generate business impact:', error);
    }
    setLoading(false);
  };


  // Severity color scheme
  const getSeverityColor = (level) => {
    const colors = {
      'critical': '#dc2626',
      'high': '#ea580c',
      'medium': '#d97706',
      'low': '#65a30d',
      'minimal': '#16a34a'
    };
    return colors[level] || '#6b7280';
  };

  const getSeverityIcon = (level) => {
    const icons = {
      'critical': Flame,
      'high': AlertTriangle,
      'medium': AlertCircle,
      'low': Info,
      'minimal': CheckCircle
    };
    const IconComponent = icons[level] || Info;
    return <IconComponent className="w-4 h-4" />;
  };

  // Main component render
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Workflow Progress Indicator */}
      <WorkflowProgressIndicator
        currentPhase="analyze"
        overallProgress={78}
      />

      {/* Contextual Action Panel */}
      <ContextualActionPanel
        userRole="analyst"
        currentModule="gap-severity-analytics"
        isVisible={showContextualPanel}
        onToggle={setShowContextualPanel}
      />

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-blue-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Gap Severity Analytics & Business Impact</h1>
            <p className="text-purple-200">Advanced risk visualization, interdependency modeling & predictive forecasting</p>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowContextualPanel(!showContextualPanel)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${showContextualPanel
                ? 'bg-white/20 text-white'
                : 'bg-white/10 text-purple-200 hover:bg-white/20 hover:text-white'
                }`}
            >
              Smart Assistant
            </button>

            <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${realTimeUpdates ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`}></div>
                <span className="text-sm">
                  {realTimeUpdates ? 'Live Updates' : 'Manual Refresh'}
                </span>
              </div>
            </div>

            {analyticsOverview && (
              <div className="text-right">
                <div className="text-2xl font-bold">{analyticsOverview.summary_stats?.overall_readiness}%</div>
                <div className="text-sm text-purple-200">Overall Readiness</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Analytics Overview Cards */}
      {analyticsOverview && (
        <div className="p-6 bg-white border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Summary Stats */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Active Frameworks</h3>
                  <div className="text-3xl font-bold">{analyticsOverview.summary_stats?.total_frameworks}</div>
                  <div className="text-sm opacity-90">{analyticsOverview.summary_stats?.active_assessments} assessments</div>
                </div>
                <Shield className="w-10 h-10 opacity-80" />
              </div>
            </div>

            {/* Critical Gaps */}
            <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Critical Gaps</h3>
                  <div className="text-3xl font-bold">{analyticsOverview.summary_stats?.critical_gaps}</div>
                  <div className="text-sm opacity-90">Require immediate attention</div>
                </div>
                <AlertTriangle className="w-10 h-10 opacity-80" />
              </div>
            </div>

            {/* ROI Projection */}
            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Projected ROI</h3>
                  <div className="text-3xl font-bold">{analyticsOverview.business_impact_summary?.roi_percentage}%</div>
                  <div className="text-sm opacity-90">{analyticsOverview.business_impact_summary?.payback_months} month payback</div>
                </div>
                <TrendingUp className="w-10 h-10 opacity-80" />
              </div>
            </div>

            {/* Forecast Confidence */}
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold mb-2">AI Confidence</h3>
                  <div className="text-3xl font-bold">{Math.round(analyticsOverview.forecast_indicators?.confidence_score * 100)}%</div>
                  <div className="text-sm opacity-90">Prediction accuracy</div>
                </div>
                <Brain className="w-10 h-10 opacity-80" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="p-6">
        {/* Tab Navigation */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'heatmap', label: 'Gap Severity Heatmaps', icon: Thermometer },
                { id: 'interdependency', label: 'Control Interdependencies', icon: Network },
                { id: 'forecast', label: 'Predictive Forecasting', icon: TrendingUp },
                { id: 'impact', label: 'Business Impact', icon: DollarSign }
              ].map(tab => {
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                  >
                    <TabIcon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Gap Severity Heatmaps Tab */}
            {activeTab === 'heatmap' && (
              <div className="space-y-6">
                {/* Controls */}
                <div className="bg-white rounded-xl shadow-sm p-6 border">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Heatmap Configuration</h3>
                    <div className="flex space-x-3">
                      <button
                        onClick={generateHeatmap}
                        disabled={loading}
                        className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center space-x-2"
                      >
                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Thermometer className="w-4 h-4" />}
                        <span>Generate Heatmap</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Time Range</label>
                      <select
                        value={filters.timeRange}
                        onChange={(e) => setFilters(prev => ({ ...prev, timeRange: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      >
                        <option value={30}>Last 30 days</option>
                        <option value={90}>Last 90 days</option>
                        <option value={180}>Last 6 months</option>
                        <option value={365}>Last year</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Severity Threshold</label>
                      <select
                        value={filters.severityThreshold}
                        onChange={(e) => setFilters(prev => ({ ...prev, severityThreshold: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      >
                        <option value={3.0}>Low (3.0+)</option>
                        <option value={5.0}>Medium (5.0+)</option>
                        <option value={7.0}>High (7.0+)</option>
                        <option value={8.5}>Critical (8.5+)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Business Units</label>
                      <select
                        multiple
                        value={filters.businessUnits}
                        onChange={(e) => setFilters(prev => ({ ...prev, businessUnits: Array.from(e.target.selectedOptions, option => option.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      >
                        <option value="operations">Operations</option>
                        <option value="engineering">Engineering</option>
                        <option value="finance">Finance</option>
                        <option value="legal">Legal</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Export Options</label>
                      <div className="flex space-x-2">
                        <button className="flex-1 bg-blue-100 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-200 transition-colors text-sm">
                          <Download className="w-4 h-4 mx-auto" />
                        </button>
                        <button className="flex-1 bg-green-100 text-green-700 px-3 py-2 rounded-lg hover:bg-green-200 transition-colors text-sm">
                          CSV
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Heatmap Visualization */}
                {heatmapData && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Heatmap */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Severity Heatmap Matrix</h3>

                      <div className="space-y-4">
                        {heatmapData.severity_matrix?.map((frameworkData, frameworkIndex) => (
                          <div key={frameworkIndex} className="space-y-2">
                            <h4 className="font-medium text-gray-700">
                              {frameworkData[0]?.framework || `Framework ${frameworkIndex + 1}`}
                            </h4>
                            <div className="grid grid-cols-10 gap-1">
                              {frameworkData.map((control, controlIndex) => (
                                <div
                                  key={controlIndex}
                                  className="aspect-square rounded-lg flex items-center justify-center text-xs font-medium text-white cursor-pointer hover:scale-105 transition-transform"
                                  style={{ backgroundColor: getSeverityColor(control.risk_level) }}
                                  title={`${control.control_id}: ${control.severity_score.toFixed(1)}`}
                                >
                                  {control.severity_score.toFixed(1)}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Legend */}
                      <div className="mt-6 flex items-center justify-center space-x-6">
                        {Object.entries(heatmapData.risk_distribution || {}).map(([level, count]) => (
                          <div key={level} className="flex items-center space-x-2">
                            <div
                              className="w-4 h-4 rounded"
                              style={{ backgroundColor: getSeverityColor(level) }}
                            ></div>
                            <span className="text-sm text-gray-600 capitalize">
                              {level} ({count})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Sidebar Analytics */}
                    <div className="space-y-6">
                      {/* Trend Analysis */}
                      <div className="bg-white rounded-xl shadow-sm p-6 border">
                        <h4 className="font-semibold text-gray-900 mb-4">Trend Analysis</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Overall Trajectory</span>
                            <div className="flex items-center space-x-1">
                              {heatmapData.trend_analysis?.overall_trajectory === 'positive' ? (
                                <ArrowUp className="w-4 h-4 text-green-500" />
                              ) : (
                                <ArrowDown className="w-4 h-4 text-red-500" />
                              )}
                              <span className="text-sm font-medium capitalize">
                                {heatmapData.trend_analysis?.overall_trajectory}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Severity Trend</span>
                            <span className="text-sm font-medium text-green-600">
                              {heatmapData.trend_analysis?.trend_percentage}% improving
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Critical Controls</span>
                            <span className="text-sm font-medium text-green-600">
                              {heatmapData.trend_analysis?.critical_controls_trend} decrease
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Hotspots */}
                      <div className="bg-white rounded-xl shadow-sm p-6 border">
                        <h4 className="font-semibold text-gray-900 mb-4">Critical Hotspots</h4>
                        <div className="space-y-3">
                          {heatmapData.hotspots?.map((hotspot, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                              <div>
                                <div className="font-medium text-red-900">{hotspot.control_id}</div>
                                <div className="text-sm text-red-600">{hotspot.framework}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-red-700">{hotspot.severity_score}</div>
                                <div className="text-xs text-red-500">Critical</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Recommendations */}
                      <div className="bg-white rounded-xl shadow-sm p-6 border">
                        <h4 className="font-semibold text-gray-900 mb-4">AI Recommendations</h4>
                        <div className="space-y-3">
                          {heatmapData.recommendations?.map((recommendation, index) => (
                            <div key={index} className="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg">
                              <Brain className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                              <p className="text-sm text-purple-900">{recommendation}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Control Interdependencies Tab */}
            {activeTab === 'interdependency' && (
              <div className="space-y-6">
                {/* Controls */}
                <div className="bg-white rounded-xl shadow-sm p-6 border">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Interdependency Analysis</h3>
                    <button
                      onClick={analyzeInterdependencies}
                      disabled={loading}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
                    >
                      {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Network className="w-4 h-4" />}
                      <span>Analyze Dependencies</span>
                    </button>
                  </div>
                </div>

                {/* Interdependency Visualization */}
                {interdependencyData && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Network Diagram */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Control Network</h3>

                      {/* Simplified network visualization */}
                      <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                          <Network className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600">Interactive network diagram</p>
                          <p className="text-sm text-gray-500 mt-2">
                            {interdependencyData.nodes?.length} nodes, {interdependencyData.edges?.length} relationships
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Analysis Results */}
                    <div className="space-y-6">
                      {/* Critical Paths */}
                      <div className="bg-white rounded-xl shadow-sm p-6 border">
                        <h4 className="font-semibold text-gray-900 mb-4">Critical Paths</h4>
                        <div className="space-y-3">
                          {interdependencyData.critical_paths?.map((path, index) => (
                            <div key={index} className="p-3 bg-orange-50 rounded-lg">
                              <div className="font-medium text-orange-900 mb-2">{path.path_id}</div>
                              <div className="text-sm text-orange-700 mb-2">{path.impact_description}</div>
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-orange-600">Risk Amplification</span>
                                <span className="text-sm font-bold text-orange-700">{path.risk_amplification}x</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Impact Scenarios */}
                      <div className="bg-white rounded-xl shadow-sm p-6 border">
                        <h4 className="font-semibold text-gray-900 mb-4">Impact Scenarios</h4>
                        <div className="space-y-3">
                          {interdependencyData.impact_scenarios?.map((scenario, index) => (
                            <div key={index} className="p-3 bg-yellow-50 rounded-lg">
                              <div className="font-medium text-yellow-900 mb-2">{scenario.scenario}</div>
                              <div className="grid grid-cols-2 gap-2 text-sm">
                                <div>
                                  <span className="text-yellow-600">Affected Controls:</span>
                                  <span className="font-medium ml-1">{scenario.affected_controls}</span>
                                </div>
                                <div>
                                  <span className="text-yellow-600">Probability:</span>
                                  <span className="font-medium ml-1">{Math.round(scenario.cascading_probability * 100)}%</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Predictive Forecasting Tab */}
            {activeTab === 'forecast' && (
              <div className="space-y-6">
                {/* Controls */}
                <div className="bg-white rounded-xl shadow-sm p-6 border">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Compliance Forecasting</h3>
                    <div className="flex space-x-3">
                      <select
                        onChange={(e) => generateForecast(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      >
                        <option value="3_months">3 Months</option>
                        <option value="6_months">6 Months</option>
                        <option value="12_months">12 Months</option>
                        <option value="24_months">24 Months</option>
                      </select>
                      <button
                        onClick={() => generateForecast()}
                        disabled={loading}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center space-x-2"
                      >
                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
                        <span>Generate Forecast</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Forecast Visualization */}
                {forecastData && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Chart */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Readiness Projection</h3>

                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsLineChart data={forecastData.forecast_data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="date"
                              tickFormatter={(date) => new Date(date).toLocaleDateString()}
                            />
                            <YAxis domain={[0, 1]} tickFormatter={(value) => `${Math.round(value * 100)}%`} />
                            <Tooltip
                              labelFormatter={(date) => new Date(date).toLocaleDateString()}
                              formatter={(value) => [`${Math.round(value * 100)}%`, 'Readiness']}
                            />
                            <Line
                              type="monotone"
                              dataKey="predicted_readiness"
                              stroke="#8b5cf6"
                              strokeWidth={3}
                              dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                            />
                          </RechartsLineChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Scenarios */}
                      <div className="mt-6 grid grid-cols-2 gap-4">
                        <div className="p-4 bg-green-50 rounded-lg">
                          <h4 className="font-medium text-green-900 mb-2">Optimistic Scenario</h4>
                          <div className="text-2xl font-bold text-green-700">
                            {Math.round((forecastData.scenarios?.optimistic?.[forecastData.scenarios.optimistic.length - 1]?.predicted_readiness || 0) * 100)}%
                          </div>
                          <p className="text-sm text-green-600">Best case projection</p>
                        </div>

                        <div className="p-4 bg-red-50 rounded-lg">
                          <h4 className="font-medium text-red-900 mb-2">Pessimistic Scenario</h4>
                          <div className="text-2xl font-bold text-red-700">
                            {Math.round((forecastData.scenarios?.pessimistic?.[forecastData.scenarios.pessimistic.length - 1]?.predicted_readiness || 0) * 100)}%
                          </div>
                          <p className="text-sm text-red-600">Worst case projection</p>
                        </div>
                      </div>
                    </div>

                    {/* Milestones & Insights */}
                    <div className="space-y-6">
                      {/* Key Milestones */}
                      <div className="bg-white rounded-xl shadow-sm p-6 border">
                        <h4 className="font-semibold text-gray-900 mb-4">Key Milestones</h4>
                        <div className="space-y-3">
                          {forecastData.key_milestones?.map((milestone, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                              <div>
                                <div className="font-medium text-blue-900">{milestone.name}</div>
                                <div className="text-sm text-blue-600">
                                  {new Date(milestone.target_date).toLocaleDateString()}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-blue-700">
                                  {Math.round(milestone.probability * 100)}%
                                </div>
                                <div className="text-xs text-blue-500">Probability</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Model Confidence */}
                      <div className="bg-white rounded-xl shadow-sm p-6 border">
                        <h4 className="font-semibold text-gray-900 mb-4">Model Confidence</h4>
                        <div className="text-center">
                          <div className="text-3xl font-bold text-purple-600 mb-2">
                            {Math.round(forecastData.confidence_score * 100)}%
                          </div>
                          <p className="text-sm text-gray-600">Prediction accuracy</p>

                          <div className="mt-4 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${forecastData.confidence_score * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Business Impact Tab */}
            {activeTab === 'impact' && (
              <div className="space-y-6">
                {/* Controls */}
                <div className="bg-white rounded-xl shadow-sm p-6 border">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Business Impact Assessment</h3>
                    <button
                      onClick={generateBusinessImpact}
                      disabled={loading}
                      className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 flex items-center space-x-2"
                    >
                      {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <DollarSign className="w-4 h-4" />}
                      <span>Generate Assessment</span>
                    </button>
                  </div>
                </div>

                {/* Business Impact Dashboard */}
                {businessImpactData && (
                  <div className="space-y-6">
                    {/* Executive Summary */}
                    <div className="bg-white rounded-xl shadow-sm p-6 border">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Executive Summary</h3>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600 mb-1">
                            {businessImpactData.dashboard_data?.key_metrics?.risk_score}
                          </div>
                          <div className="text-sm text-gray-600">Risk Score</div>
                        </div>

                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600 mb-1">
                            {businessImpactData.dashboard_data?.key_metrics?.compliance_readiness}%
                          </div>
                          <div className="text-sm text-gray-600">Compliance Readiness</div>
                        </div>

                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600 mb-1">
                            {businessImpactData.dashboard_data?.key_metrics?.projected_savings}
                          </div>
                          <div className="text-sm text-gray-600">Projected Savings</div>
                        </div>

                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-600 mb-1">
                            {businessImpactData.dashboard_data?.key_metrics?.time_to_target}
                          </div>
                          <div className="text-sm text-gray-600">Time to Target</div>
                        </div>
                      </div>

                      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                        <p className="text-gray-700">
                          <strong>Overall Assessment:</strong> {businessImpactData.executive_summary?.projected_improvement}
                          with {businessImpactData.executive_summary?.confidence_level} confidence level.
                        </p>
                      </div>
                    </div>

                    {/* Cost-Benefit Analysis */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-white rounded-xl shadow-sm p-6 border">
                        <h4 className="font-semibold text-gray-900 mb-4">Cost-Benefit Analysis</h4>

                        <div className="space-y-4">
                          <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                            <span className="text-red-700">Investment Required</span>
                            <span className="font-bold text-red-900">
                              ${businessImpactData.cost_benefit_analysis?.total_investment_required?.toLocaleString()}
                            </span>
                          </div>

                          <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                            <span className="text-green-700">Projected Savings</span>
                            <span className="font-bold text-green-900">
                              ${businessImpactData.cost_benefit_analysis?.projected_cost_savings?.toLocaleString()}
                            </span>
                          </div>

                          <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                            <span className="text-blue-700">ROI</span>
                            <span className="font-bold text-blue-900">
                              {businessImpactData.cost_benefit_analysis?.roi_percentage}%
                            </span>
                          </div>

                          <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                            <span className="text-purple-700">Payback Period</span>
                            <span className="font-bold text-purple-900">
                              {businessImpactData.cost_benefit_analysis?.payback_period_months} months
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Impact Metrics */}
                      <div className="bg-white rounded-xl shadow-sm p-6 border">
                        <h4 className="font-semibold text-gray-900 mb-4">Impact Metrics</h4>

                        <div className="space-y-4">
                          {businessImpactData.impact_metrics?.map((metric, index) => (
                            <div key={index} className="p-3 border rounded-lg">
                              <div className="font-medium text-gray-900 mb-2">{metric.metric_name}</div>
                              <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-600">Current: {metric.current_value}</span>
                                <span className="text-gray-600">Projected: {metric.projected_value}</span>
                              </div>
                              <div className="mt-2 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-600 h-2 rounded-full"
                                  style={{ width: `${metric.confidence * 100}%` }}
                                ></div>
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {Math.round(metric.confidence * 100)}% confidence
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default GapSeverityAnalyticsDashboard;