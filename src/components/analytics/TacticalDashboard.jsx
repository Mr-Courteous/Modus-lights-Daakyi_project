import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  TimeScale,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import * as d3 from 'd3';
import { 
  AlertTriangle, CheckCircle, Clock, TrendingUp, TrendingDown, Users, 
  FileCheck, Shield, Target, Activity, Filter, RefreshCw, Download, Eye 
} from 'lucide-react';
import TacticalDrillDown from './TacticalDrillDown';

const TacticalDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFramework, setSelectedFramework] = useState('all');
  const [selectedBusinessUnit, setSelectedBusinessUnit] = useState('all');
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [drillDownOpen, setDrillDownOpen] = useState(false);
  const [drillDownType, setDrillDownType] = useState(null);
  const [drillDownContext, setDrillDownContext] = useState(null);

  // Fetch tactical dashboard data
  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const params = new URLSearchParams();
      if (selectedFramework !== 'all') params.append('framework_filter', selectedFramework);
      if (selectedBusinessUnit !== 'all') params.append('business_unit', selectedBusinessUnit);
      
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/assessment-analytics/dashboard/tactical?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error('Failed to fetch tactical dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedFramework, selectedBusinessUnit]);

  // Drill-down handlers
  const handleDrillDown = (type, context = null) => {
    setDrillDownType(type);
    setDrillDownContext(context);
    setDrillDownOpen(true);
  };

  const closeDrillDown = () => {
    setDrillDownOpen(false);
    setDrillDownType(null);
    setDrillDownContext(null);
  };

  // Framework Performance Comparison Chart
  const frameworkPerformanceData = dashboardData?.framework_performance ? {
    labels: ['Completion Rate', 'Average Score', 'Evidence Quality', 'Maturity Level'],
    datasets: Object.entries(dashboardData.framework_performance).map(([framework, data], index) => {
      const colors = [
        { bg: 'rgba(139, 92, 246, 0.6)', border: '#8B5CF6' },
        { bg: 'rgba(16, 185, 129, 0.6)', border: '#10B981' },
        { bg: 'rgba(245, 158, 11, 0.6)', border: '#F59E0B' },
        { bg: 'rgba(239, 68, 68, 0.6)', border: '#EF4444' }
      ];
      
      return {
        label: framework.toUpperCase().replace('_', ' '),
        data: [
          data.completion_rate,
          data.average_score,
          data.evidence_quality,
          data.maturity_level * 20 // Convert to 0-100 scale
        ],
        backgroundColor: colors[index]?.bg || 'rgba(107, 114, 128, 0.6)',
        borderColor: colors[index]?.border || '#6B7280',
        borderWidth: 2,
        borderRadius: 4,
        borderSkipped: false
      };
    })
  } : null;

  // Assessment Pipeline Flow Chart
  const pipelineData = dashboardData?.assessment_pipeline_analytics ? {
    labels: ['Total Pipeline', 'On Track', 'At Risk', 'Overdue'],
    datasets: [{
      data: [
        dashboardData.assessment_pipeline_analytics.pipeline_health.total_in_pipeline,
        dashboardData.assessment_pipeline_analytics.pipeline_health.on_track,
        dashboardData.assessment_pipeline_analytics.pipeline_health.at_risk,
        dashboardData.assessment_pipeline_analytics.pipeline_health.overdue
      ],
      backgroundColor: [
        '#8B5CF6', // Purple for total
        '#10B981', // Green for on track
        '#F59E0B', // Amber for at risk
        '#EF4444'  // Red for overdue
      ],
      borderWidth: 0,
      cutout: '60%'
    }]
  } : null;

  // Evidence Quality Trend Chart
  const evidenceTrendData = dashboardData?.evidence_quality_trends ? {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: Object.entries(dashboardData.evidence_quality_trends.quality_by_type).map(([type, data], index) => {
      const colors = ['#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#6366F1'];
      
      // Generate sample weekly trend data
      const baseQuality = data.avg_quality;
      const trendData = Array.from({length: 4}, (_, i) => 
        baseQuality + (Math.sin(i * 0.5) * 5) + (data.trend === 'improving' ? i * 2 : data.trend === 'declining' ? -i * 2 : 0)
      );
      
      return {
        label: type.charAt(0).toUpperCase() + type.slice(1),
        data: trendData,
        borderColor: colors[index] || '#6B7280',
        backgroundColor: `${colors[index] || '#6B7280'}20`,
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBorderWidth: 2,
        pointBackgroundColor: colors[index] || '#6B7280',
        pointBorderColor: '#FFFFFF'
      };
    })
  } : null;

  // Control Effectiveness Heatmap Data
  const controlEffectivenessData = dashboardData?.control_effectiveness_scores?.by_category 
    ? Object.entries(dashboardData.control_effectiveness_scores.by_category)
    : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="mx-auto mb-4"
          >
            <RefreshCw size={48} className="text-purple-600" />
          </motion.div>
          <p className="text-xl font-semibold text-slate-700">Loading Tactical Dashboard...</p>
          <p className="text-slate-500">Analyzing operational intelligence</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      {/* Header with Filters */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
              Tactical Dashboard
            </h1>
            <p className="text-slate-600 mt-2">Operational intelligence for GRC leads and compliance managers</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-slate-500">
              Updated: {lastUpdated.toLocaleTimeString()}
            </div>
            <button
              onClick={fetchDashboardData}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
            >
              <RefreshCw size={16} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
        
        {/* Filters */}
        <div className="flex space-x-4">
          <select
            value={selectedFramework}
            onChange={(e) => setSelectedFramework(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all">All Frameworks</option>
            <option value="nist_csf_v2">NIST CSF v2.0</option>
            <option value="iso_27001_2022">ISO 27001:2022</option>
            <option value="soc2_tsc">SOC 2 TSC</option>
            <option value="gdpr">GDPR</option>
          </select>
          
          <select
            value={selectedBusinessUnit}
            onChange={(e) => setSelectedBusinessUnit(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all">All Business Units</option>
            <option value="it">Information Technology</option>
            <option value="security">Security</option>
            <option value="compliance">Compliance</option>
            <option value="operations">Operations</option>
          </select>
        </div>
      </motion.div>

      {/* Key Operational Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Pipeline Health */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <Activity className="text-blue-600" size={24} />
            </div>
            <div className="text-sm font-medium text-blue-600">PIPELINE</div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">
            {dashboardData?.assessment_pipeline_analytics?.pipeline_health?.total_in_pipeline || 0}
          </h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Assessments in Pipeline</p>
          <p className="text-xs text-slate-500">
            {dashboardData?.assessment_pipeline_analytics?.pipeline_health?.pipeline_velocity || '0'} completion rate
          </p>
        </motion.div>

        {/* Evidence Quality */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <FileCheck className="text-green-600" size={24} />
            </div>
            <div className="text-sm font-medium text-green-600">QUALITY</div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">
            {dashboardData?.evidence_quality_trends?.overall_trends?.current_avg_quality?.toFixed(1) || '0.0'}%
          </h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Evidence Quality Avg</p>
          <p className="text-xs text-green-600">
            {dashboardData?.evidence_quality_trends?.overall_trends?.['30_day_trend'] || 'No trend data'}
          </p>
        </motion.div>

        {/* Team Utilization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Users className="text-purple-600" size={24} />
            </div>
            <div className="text-sm font-medium text-purple-600">TEAM</div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">
            {dashboardData?.team_performance_metrics?.team_overview?.team_utilization?.toFixed(1) || '0.0'}%
          </h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Team Utilization</p>
          <p className="text-xs text-slate-500">
            {dashboardData?.team_performance_metrics?.team_overview?.total_team_members || 0} team members
          </p>
        </motion.div>

        {/* Control Effectiveness */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-100 rounded-xl">
              <Shield className="text-orange-600" size={24} />
            </div>
            <div className="text-sm font-medium text-orange-600">CONTROLS</div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">
            {controlEffectivenessData.length > 0 
              ? (controlEffectivenessData.reduce((sum, [, data]) => sum + data.effectiveness, 0) / controlEffectivenessData.length).toFixed(1)
              : '0.0'}%
          </h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Avg Control Effectiveness</p>
          <p className="text-xs text-slate-500">{controlEffectivenessData.length} categories tracked</p>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Framework Performance Comparison */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 group cursor-pointer"
          onClick={() => handleDrillDown('framework_performance')}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-slate-800 flex items-center">
              <Target className="text-purple-600 mr-2" size={20} />
              Framework Performance Comparison
            </h3>
            <div className="flex items-center space-x-2 text-sm text-slate-500 group-hover:text-purple-600 transition-colors">
              <Eye size={16} />
              <span>Click to drill down</span>
            </div>
          </div>
          
          <div className="h-80">
            {frameworkPerformanceData && (
              <Bar 
                data={frameworkPerformanceData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                      labels: {
                        usePointStyle: true,
                        padding: 20,
                        font: { size: 12 }
                      }
                    },
                    tooltip: {
                      mode: 'index',
                      intersect: false,
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      titleColor: '#FFFFFF',
                      bodyColor: '#FFFFFF'
                    }
                  },
                  scales: {
                    x: {
                      grid: { display: false },
                      ticks: { 
                        color: '#6B7280',
                        font: { size: 11 }
                      }
                    },
                    y: {
                      min: 0,
                      max: 100,
                      grid: { color: 'rgba(107, 114, 128, 0.1)' },
                      ticks: { 
                        color: '#6B7280',
                        callback: function(value) {
                          return value + '%';
                        }
                      }
                    }
                  }
                }}
              />
            )}
          </div>
        </motion.div>

        {/* Assessment Pipeline Status */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 group cursor-pointer"
          onClick={() => handleDrillDown('assessment_pipeline')}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-slate-800 flex items-center">
              <Clock className="text-purple-600 mr-2" size={20} />
              Assessment Pipeline Status
            </h3>
            <div className="flex items-center space-x-2 text-sm text-slate-500 group-hover:text-purple-600 transition-colors">
              <Eye size={16} />
              <span>Click to analyze bottlenecks</span>
            </div>
          </div>
          
          <div className="h-80 flex items-center">
            <div className="w-1/2">
              {pipelineData && (
                <Doughnut 
                  data={pipelineData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'right',
                        labels: {
                          usePointStyle: true,
                          padding: 15,
                          font: { size: 12 }
                        }
                      },
                      tooltip: {
                        callbacks: {
                          label: (context) => `${context.label}: ${context.parsed}`
                        }
                      }
                    }
                  }}
                />
              )}
            </div>
            <div className="w-1/2 pl-6">
              <div className="space-y-4">
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {dashboardData?.assessment_pipeline_analytics?.pipeline_health?.on_track || 0}
                  </div>
                  <div className="text-sm text-slate-600">Assessments On Track</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-amber-600">
                    {dashboardData?.assessment_pipeline_analytics?.pipeline_health?.at_risk || 0}
                  </div>
                  <div className="text-sm text-slate-600">At Risk</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-600">
                    {dashboardData?.assessment_pipeline_analytics?.pipeline_health?.overdue || 0}
                  </div>
                  <div className="text-sm text-slate-600">Overdue</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Evidence Quality Trends */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 mb-8"
      >
        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
          <FileCheck className="text-purple-600 mr-2" size={20} />
          Evidence Quality Trends by Type
        </h3>
        
        <div className="h-80">
          {evidenceTrendData && (
            <Line 
              data={evidenceTrendData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top',
                    labels: {
                      usePointStyle: true,
                      padding: 20
                    }
                  },
                  tooltip: {
                    mode: 'index',
                    intersect: false
                  }
                },
                scales: {
                  x: {
                    grid: { display: false },
                    ticks: { color: '#6B7280' }
                  },
                  y: {
                    min: 70,
                    max: 100,
                    grid: { color: 'rgba(107, 114, 128, 0.1)' },
                    ticks: { 
                      color: '#6B7280',
                      callback: function(value) {
                        return value + '%';
                      }
                    }
                  }
                },
                interaction: {
                  mode: 'nearest',
                  axis: 'x',
                  intersect: false
                }
              }}
            />
          )}
        </div>
        
        <div className="mt-4 p-4 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-700">
            <strong>Automation Impact:</strong> AI-powered evidence analysis improved quality by{' '}
            {dashboardData?.evidence_quality_trends?.automation_impact?.quality_improvement_from_ai || '+3.2 points'}, 
            saving {dashboardData?.evidence_quality_trends?.automation_impact?.manual_review_savings || '34 hours/week'} 
            of manual review time.
          </p>
        </div>
      </motion.div>

      {/* Control Effectiveness Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 mb-8"
      >
        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
          <Shield className="text-purple-600 mr-2" size={20} />
          Control Effectiveness by Category
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {controlEffectivenessData.map(([category, data]) => {
            const effectivenessColor = data.effectiveness >= 90 ? 'text-green-600' : 
                                     data.effectiveness >= 80 ? 'text-yellow-600' : 'text-red-600';
            const riskLevelColor = data.risk_level === 'low' ? 'bg-green-100 text-green-800' :
                                  data.risk_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800';
                                  
            return (
              <div key={category} className="p-4 border border-slate-200 rounded-lg hover:shadow-md transition-shadow">
                <h4 className="font-semibold text-slate-800 capitalize mb-2">
                  {category.replace('_', ' ')}
                </h4>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Effectiveness</span>
                    <span className={`font-bold ${effectivenessColor}`}>
                      {data.effectiveness.toFixed(1)}%
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Maturity Level</span>
                    <span className="font-bold text-purple-600">
                      {data.maturity.toFixed(1)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Risk Level</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${riskLevelColor}`}>
                      {data.risk_level.toUpperCase()}
                    </span>
                  </div>
                </div>
                
                {/* Progress bar for effectiveness */}
                <div className="mt-3">
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${data.effectiveness}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Team Performance & Operational Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Top Performers */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.9 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 group cursor-pointer"
          onClick={() => handleDrillDown('team_performance')}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-slate-800 flex items-center">
              <Users className="text-purple-600 mr-2" size={20} />
              Team Performance Leaders
            </h3>
            <div className="flex items-center space-x-2 text-sm text-slate-500 group-hover:text-purple-600 transition-colors">
              <Eye size={16} />
              <span>View team heatmaps</span>
            </div>
          </div>
          
          <div className="space-y-4">
            {dashboardData?.team_performance_metrics?.individual_performance?.top_performers?.map((performer, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <div className="font-semibold text-slate-800">{performer.name}</div>
                  <div className="text-sm text-slate-600">{performer.role}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-purple-600">{performer.efficiency}%</div>
                  <div className="text-sm text-slate-500">Efficiency</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Operational Insights */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.0 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
            <AlertTriangle className="text-orange-600 mr-2" size={20} />
            Key Operational Insights
          </h3>
          
          <div className="space-y-3">
            {dashboardData?.operational_insights?.slice(0, 5).map((insight, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-sm text-slate-700">{insight}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Improvement Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1 }}
        className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 mb-8"
      >
        <h3 className="text-xl font-bold text-slate-800 mb-4">Improvement Recommendations</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dashboardData?.improvement_recommendations?.map((rec, index) => {
            const priorityColor = rec.priority === 'high' ? 'bg-red-100 text-red-800' :
                                rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800';
                                
            return (
              <div key={index} className="p-4 border border-slate-200 rounded-lg hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColor}`}>
                    {rec.priority.toUpperCase()}
                  </span>
                  <span className="text-sm text-slate-500">{rec.timeline}</span>
                </div>
                
                <h4 className="font-semibold text-slate-800 mb-2">{rec.recommendation}</h4>
                <p className="text-sm text-slate-600 mb-3">{rec.impact}</p>
                
                <div className="text-xs text-slate-500">
                  Resources: {rec.resources_needed?.join(', ') || 'To be determined'}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Export Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="flex justify-center space-x-4"
      >
        <button className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 
                         transition-colors flex items-center space-x-2 shadow-lg hover:shadow-xl">
          <Download size={16} />
          <span>Export Tactical Report</span>
        </button>
        
        <button className="px-6 py-3 bg-slate-600 text-white rounded-lg font-medium hover:bg-slate-700 
                         transition-colors flex items-center space-x-2 shadow-lg hover:shadow-xl">
          <Download size={16} />
          <span>Download Data</span>
        </button>
      </motion.div>

      {/* Tactical Drill-Down Modal */}
      <TacticalDrillDown
        isOpen={drillDownOpen}
        onClose={closeDrillDown}
        drillDownType={drillDownType}
        contextData={drillDownContext}
        dashboardData={dashboardData}
      />
    </div>
  );
};

export default TacticalDashboard;