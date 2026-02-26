import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  Filler,
  RadialLinearScale
} from 'chart.js';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import { 
  X, ChevronRight, Filter, Download, RefreshCw, TrendingUp, TrendingDown,
  Target, AlertTriangle, CheckCircle, Users, Building, Shield, Clock,
  BarChart3, PieChart, Activity, Zap, Eye, ExternalLink, Calendar
} from 'lucide-react';
import AIRecommendations from './AIRecommendations';

// Register Chart.js components
ChartJS.register(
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
  Filler,
  RadialLinearScale
);

const ExecutiveDrillDown = ({
  isOpen,
  onClose,
  drillDownType,
  contextData,
  dashboardData
}) => {
  const [loading, setLoading] = useState(false);
  const [drillDownData, setDrillDownData] = useState(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  const [selectedDimension, setSelectedDimension] = useState('framework');
  const [selectedBusinessUnit, setSelectedBusinessUnit] = useState('all');
  const [exportFormat, setExportFormat] = useState('pdf');

  // Fetch drill-down specific data
  const fetchDrillDownData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      let endpoint = '';
      let params = new URLSearchParams();
      
      // Add common parameters
      params.append('time_range', selectedTimeRange);
      if (selectedBusinessUnit !== 'all') params.append('business_unit', selectedBusinessUnit);
      
      // Determine endpoint based on drill-down type
      switch (drillDownType) {
        case 'compliance_health':
          endpoint = '/api/assessment-analytics/compliance-health/breakdown';
          params.append('dimension', selectedDimension);
          break;
        case 'risk_trajectory':
          endpoint = '/api/assessment-analytics/risk-intelligence/trajectory';
          params.append('include_controls', 'true');
          break;
        case 'maturity_progression':
          endpoint = '/api/assessment-analytics/maturity-modeling/progression';
          params.append('include_assessments', 'true');
          break;
        default:
          endpoint = '/api/assessment-analytics/dashboard/executive';
      }
      
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}${endpoint}?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setDrillDownData(data);
      }
    } catch (error) {
      console.error('Failed to fetch drill-down data:', error);
      // Use fallback data from dashboard for demonstration
      setDrillDownData(generateFallbackData());
    } finally {
      setLoading(false);
    }
  };

  // Generate fallback data for demonstration
  const generateFallbackData = () => {
    switch (drillDownType) {
      case 'compliance_health':
        return {
          compliance_health_breakdown: {
            overall_health_score: dashboardData?.compliance_health_score?.overall_health_score || 89.2,
            target_health_score: dashboardData?.compliance_health_score?.target_health_score || 92,
            health_trend: dashboardData?.compliance_health_score?.health_trend || 'improving',
            trend_change: 3.2,
            industry_benchmark_score: dashboardData?.compliance_health_score?.industry_benchmark_score || 84,
            peer_percentile_ranking: dashboardData?.compliance_health_score?.peer_percentile_ranking || 78,
            framework_breakdown: {
              'NIST CSF v2.0': { health_score: 87.5, trend: 'improving', controls: 106 },
              'ISO 27001:2022': { health_score: 91.2, trend: 'stable', controls: 93 },
              'SOC 2 TSC': { health_score: 78.3, trend: 'improving', controls: 64 },
              'GDPR': { health_score: 72.8, trend: 'declining', controls: 21 }
            },
            business_unit_breakdown: {
              'Information Technology': { health_score: 92.1, trend: 'stable', teams: 8 },
              'Security': { health_score: 94.3, trend: 'improving', teams: 5 },
              'Compliance': { health_score: 87.6, trend: 'improving', teams: 3 },
              'Operations': { health_score: 81.9, trend: 'stable', teams: 6 },
              'Human Resources': { health_score: 78.4, trend: 'declining', teams: 4 },
              'Finance': { health_score: 85.2, trend: 'improving', teams: 4 }
            },
            detailed_breakdown: [
              { category: 'Access Control', health_score: 89.4, trend: 'improving', risk_level: 'low' },
              { category: 'Data Protection', health_score: 82.6, trend: 'stable', risk_level: 'medium' },
              { category: 'Incident Response', health_score: 75.9, trend: 'improving', risk_level: 'medium' },
              { category: 'Risk Management', health_score: 91.3, trend: 'stable', risk_level: 'low' },
              { category: 'Governance', health_score: 86.7, trend: 'improving', risk_level: 'low' }
            ]
          }
        };
      case 'risk_trajectory':
        return {
          risk_trajectory: {
            current_risk_score: 34.2,
            trend_direction: 'decreasing',
            trend_change: -2.3,
            high_risk_controls_count: 8,
            mitigation_rate: 73,
            historical_trend: {
              '30 days ago': { risk_score: 36.5, date: '2024-11-01' },
              '25 days ago': { risk_score: 35.8, date: '2024-11-06' },
              '20 days ago': { risk_score: 35.1, date: '2024-11-11' },
              '15 days ago': { risk_score: 34.9, date: '2024-11-16' },
              '10 days ago': { risk_score: 34.6, date: '2024-11-21' },
              '5 days ago': { risk_score: 34.3, date: '2024-11-26' },
              'Today': { risk_score: 34.2, date: '2024-12-01' }
            },
            contributing_controls: [
              { control_id: 'AC-01', risk_score: 85.2, category: 'Access Control' },
              { control_id: 'SC-07', risk_score: 78.6, category: 'System Communications' },
              { control_id: 'IR-04', risk_score: 72.1, category: 'Incident Response' },
              { control_id: 'RA-05', risk_score: 68.9, category: 'Risk Assessment' },
              { control_id: 'CP-09', risk_score: 61.3, category: 'Contingency Planning' }
            ],
            risk_by_category: [
              { category: 'Access Control', avg_risk_score: 42.8, control_count: 24 },
              { category: 'System Communications', avg_risk_score: 38.6, control_count: 18 },
              { category: 'Incident Response', avg_risk_score: 35.2, control_count: 16 },
              { category: 'Risk Assessment', avg_risk_score: 31.9, control_count: 12 },
              { category: 'Contingency Planning', avg_risk_score: 28.4, control_count: 14 }
            ]
          }
        };
      case 'maturity_progression':
        return {
          maturity_progression: {
            current_overall_maturity: 3.2,
            current_maturity_label: 'Managed Level',
            target_maturity_level: 4.0,
            progress_to_target: 78,
            industry_benchmark: 2.8,
            estimated_time_to_target: 8,
            historical_progression: {
              '6 months ago': { overall_maturity: 2.6, date: '2024-06-01' },
              '5 months ago': { overall_maturity: 2.8, date: '2024-07-01' },
              '4 months ago': { overall_maturity: 2.9, date: '2024-08-01' },
              '3 months ago': { overall_maturity: 3.0, date: '2024-09-01' },
              '2 months ago': { overall_maturity: 3.1, date: '2024-10-01' },
              '1 month ago': { overall_maturity: 3.15, date: '2024-11-01' },
              'Current': { overall_maturity: 3.2, date: '2024-12-01' }
            },
            current_maturity_breakdown: {
              process: 3.2,
              implementation: 3.8,
              measurement: 2.9,
              improvement: 3.1,
              optimization: 2.4
            },
            supporting_assessments: [
              { name: 'NIST CSF Assessment', framework: 'NIST CSF v2.0', maturity_contribution: 3.4 },
              { name: 'ISO 27001 Assessment', framework: 'ISO 27001:2022', maturity_contribution: 3.6 },
              { name: 'SOC 2 Assessment', framework: 'SOC 2 TSC', maturity_contribution: 2.8 },
              { name: 'GDPR Assessment', framework: 'GDPR', maturity_contribution: 2.9 }
            ]
          }
        };
      default:
        return null;
    }
  };

  useEffect(() => {
    if (isOpen && drillDownType) {
      fetchDrillDownData();
    }
  }, [isOpen, drillDownType, selectedTimeRange, selectedDimension, selectedBusinessUnit]);

  // Compliance Health Breakdown Component
  const ComplianceHealthDrillDown = () => {
    const healthData = drillDownData?.compliance_health_breakdown;
    if (!healthData) return null;
    
    // Framework breakdown chart
    const frameworkBreakdownData = {
      labels: Object.keys(healthData.framework_breakdown),
      datasets: [{
        label: 'Health Score by Framework',
        data: Object.values(healthData.framework_breakdown).map(f => f.health_score),
        backgroundColor: [
          'rgba(139, 92, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          '#8B5CF6',
          '#10B981',
          '#F59E0B',
          '#EF4444'
        ],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false
      }]
    };

    // Business unit breakdown chart
    const businessUnitData = {
      labels: Object.keys(healthData.business_unit_breakdown),
      datasets: [{
        data: Object.values(healthData.business_unit_breakdown).map(bu => bu.health_score),
        backgroundColor: [
          '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#6366F1', '#EC4899'
        ],
        borderWidth: 0,
        cutout: '60%'
      }]
    };

    return (
      <div className="space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Overall Health</h3>
                <p className="text-3xl font-bold">{healthData.overall_health_score.toFixed(1)}%</p>
              </div>
              <Target size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">
              Target: {healthData.target_health_score}%
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Trend</h3>
                <p className="text-3xl font-bold flex items-center">
                  {healthData.health_trend === 'improving' ? <TrendingUp size={24} className="mr-1" /> : 
                   healthData.health_trend === 'declining' ? <TrendingDown size={24} className="mr-1" /> : 
                   <Activity size={24} className="mr-1" />}
                  {healthData.health_trend}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90">30-Day Change</p>
                <p className="text-lg font-bold">+{healthData.trend_change}%</p>
              </div>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Benchmark</h3>
                <p className="text-3xl font-bold">{healthData.industry_benchmark_score}%</p>
              </div>
              <Users size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">
              Rank: {healthData.peer_percentile_ranking}th percentile
            </p>
          </motion.div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Framework Breakdown */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <Shield className="text-purple-600 mr-2" size={20} />
              Framework Performance
            </h3>
            <div className="h-64">
              <Bar 
                data={frameworkBreakdownData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  onClick: (event, elements) => {
                    if (elements.length > 0) {
                      const index = elements[0].index;
                      const framework = Object.keys(healthData.framework_breakdown)[index];
                      console.log('Clicked framework:', framework);
                      // Add drill-down functionality here
                    }
                  },
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      titleColor: '#FFFFFF',
                      bodyColor: '#FFFFFF',
                      callbacks: {
                        label: (context) => `Health Score: ${context.parsed.y}%`
                      }
                    }
                  },
                  scales: {
                    y: {
                      min: 0,
                      max: 100,
                      ticks: {
                        callback: function(value) {
                          return value + '%';
                        }
                      }
                    }
                  }
                }}
              />
            </div>
          </motion.div>

          {/* Business Unit Breakdown */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <Building className="text-purple-600 mr-2" size={20} />
              Business Unit Health
            </h3>
            <div className="h-64 flex items-center">
              <div className="w-1/2">
                <Doughnut 
                  data={businessUnitData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    onClick: (event, elements) => {
                      if (elements.length > 0) {
                        const index = elements[0].index;
                        const unit = Object.keys(healthData.business_unit_breakdown)[index];
                        console.log('Clicked business unit:', unit);
                        // Add drill-down functionality here
                      }
                    },
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          usePointStyle: true,
                          padding: 10,
                          font: { size: 10 }
                        }
                      },
                      tooltip: {
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        titleColor: '#FFFFFF',
                        bodyColor: '#FFFFFF',
                        callbacks: {
                          label: (context) => `${context.label}: ${context.parsed}%`
                        }
                      }
                    }
                  }}
                />
              </div>
              <div className="w-1/2 pl-4 space-y-2">
                {Object.entries(healthData.business_unit_breakdown).map(([unit, data]) => (
                  <div key={unit} className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-700">{unit}</span>
                    <span className="text-sm font-bold text-purple-600">{data.health_score.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Detailed Breakdown Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Detailed Health Metrics</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-4">Category</th>
                  <th className="text-left py-2 px-4">Health Score</th>
                  <th className="text-left py-2 px-4">Trend</th>
                  <th className="text-left py-2 px-4">Risk Level</th>
                  <th className="text-left py-2 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {healthData.detailed_breakdown.map((item, index) => (
                  <motion.tr
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="py-3 px-4 font-medium text-slate-800">{item.category}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${item.health_score}%` }}
                          ></div>
                        </div>
                        <span className="font-bold text-slate-700">{item.health_score}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        item.trend === 'improving' ? 'bg-green-100 text-green-800' :
                        item.trend === 'declining' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.trend}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        item.risk_level === 'low' ? 'bg-green-100 text-green-800' :
                        item.risk_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {item.risk_level}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button className="text-purple-600 hover:text-purple-800 text-sm font-medium transition-colors">
                        View Details
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* AI-Powered Recommendations */}
        <AIRecommendations
          drillDownType="framework_performance"
          contextData={contextData}
          dashboardData={dashboardData}
          isVisible={true}
        />
      </div>
    );
  };

  // Risk Trajectory Drill-Down Component
  const RiskTrajectoryDrillDown = () => {
    const riskData = drillDownData?.risk_trajectory;
    if (!riskData) return null;
    
    // Risk score trend chart
    const riskTrendData = {
      labels: Object.keys(riskData.historical_trend),
      datasets: [{
        label: 'Risk Score Trajectory',
        data: Object.values(riskData.historical_trend).map(point => point.risk_score),
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointRadius: 6,
        pointBorderWidth: 2,
        pointBackgroundColor: '#EF4444',
        pointBorderColor: '#FFFFFF'
      }]
    };

    // Contributing controls chart
    const contributingControlsData = {
      labels: riskData.contributing_controls.map(c => c.control_id),
      datasets: [{
        label: 'Control Risk Scores',
        data: riskData.contributing_controls.map(c => c.risk_score),
        backgroundColor: riskData.contributing_controls.map(c => 
          c.risk_score >= 80 ? '#EF4444' : c.risk_score >= 60 ? '#F59E0B' : '#10B981'
        ),
        borderRadius: 4,
        borderSkipped: false
      }]
    };

    return (
      <div className="space-y-6">
        {/* Risk Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Current Risk</h3>
                <p className="text-3xl font-bold">{riskData.current_risk_score.toFixed(1)}</p>
              </div>
              <AlertTriangle size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">Medium Risk Level</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Trend</h3>
                <p className="text-3xl font-bold flex items-center">
                  {riskData.trend_direction === 'increasing' ? <TrendingUp size={24} className="mr-1" /> : 
                   <TrendingDown size={24} className="mr-1" />}
                  {riskData.trend_change}%
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90">30-Day Change</p>
                <p className="text-lg font-bold">{riskData.trend_direction}</p>
              </div>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">High Risk Controls</h3>
                <p className="text-3xl font-bold">{riskData.high_risk_controls_count}</p>
              </div>
              <Shield size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">Requiring attention</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Mitigation Rate</h3>
                <p className="text-3xl font-bold">{riskData.mitigation_rate}%</p>
              </div>
              <CheckCircle size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">Last 30 days</p>
          </motion.div>
        </div>

        {/* Risk Trajectory Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
            <TrendingUp className="text-red-600 mr-2" size={20} />
            Risk Score Trajectory
          </h3>
          <div className="h-80">
            <Line 
              data={riskTrendData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: 'rgba(17, 24, 39, 0.95)',
                    titleColor: '#FFFFFF',
                    bodyColor: '#FFFFFF',
                    callbacks: {
                      label: (context) => `Risk Score: ${context.parsed.y.toFixed(1)}`
                    }
                  }
                },
                scales: {
                  x: {
                    title: {
                      display: true,
                      text: 'Time Period'
                    }
                  },
                  y: {
                    min: 0,
                    max: 100,
                    title: {
                      display: true,
                      text: 'Risk Score'
                    }
                  }
                }
              }}
            />
          </div>
        </motion.div>

        {/* Contributing Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <Shield className="text-purple-600 mr-2" size={20} />
              Contributing Controls
            </h3>
            <div className="h-64">
              <Bar 
                data={contributingControlsData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      titleColor: '#FFFFFF',
                      bodyColor: '#FFFFFF',
                      callbacks: {
                        label: (context) => `Risk Score: ${context.parsed.y.toFixed(1)}`
                      }
                    }
                  },
                  scales: {
                    x: {
                      ticks: {
                        maxRotation: 45,
                        font: { size: 10 }
                      }
                    },
                    y: {
                      min: 0,
                      max: 100,
                      title: {
                        display: true,
                        text: 'Risk Score'
                      }
                    }
                  }
                }}
              />
            </div>
          </motion.div>

          {/* Risk Categories */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Risk by Category</h3>
            <div className="space-y-4">
              {riskData.risk_by_category.map((category, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="font-medium text-slate-800">{category.category}</p>
                    <p className="text-sm text-slate-600">{category.control_count} controls</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${
                      category.avg_risk_score >= 70 ? 'text-red-600' :
                      category.avg_risk_score >= 40 ? 'text-orange-600' : 'text-green-600'
                    }`}>
                      {category.avg_risk_score.toFixed(1)}
                    </p>
                    <p className="text-sm text-slate-500">Avg Risk</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    );
  };

  // Maturity Progression Drill-Down Component
  const MaturityProgressionDrillDown = () => {
    const maturityData = drillDownData?.maturity_progression;
    if (!maturityData) return null;
    
    // Maturity progression over time
    const maturityProgressionData = {
      labels: Object.keys(maturityData.historical_progression),
      datasets: [{
        label: 'Maturity Level',
        data: Object.values(maturityData.historical_progression).map(point => point.overall_maturity),
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointRadius: 6,
        pointBorderWidth: 2,
        pointBackgroundColor: '#8B5CF6',
        pointBorderColor: '#FFFFFF'
      }]
    };

    // Maturity by dimension radar
    const maturityRadarData = {
      labels: ['Process', 'Implementation', 'Measurement', 'Improvement', 'Optimization'],
      datasets: [{
        label: 'Current Maturity',
        data: [
          maturityData.current_maturity_breakdown.process,
          maturityData.current_maturity_breakdown.implementation,
          maturityData.current_maturity_breakdown.measurement,
          maturityData.current_maturity_breakdown.improvement,
          maturityData.current_maturity_breakdown.optimization
        ],
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
        borderColor: '#8B5CF6',
        borderWidth: 3,
        pointRadius: 6,
        pointBorderWidth: 2,
        pointBackgroundColor: '#8B5CF6',
        pointBorderColor: '#FFFFFF'
      }]
    };

    return (
      <div className="space-y-6">
        {/* Maturity Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Current Level</h3>
                <p className="text-3xl font-bold">{maturityData.current_overall_maturity.toFixed(1)}</p>
              </div>
              <Target size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">
              {maturityData.current_maturity_label}
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Target Level</h3>
                <p className="text-3xl font-bold">{maturityData.target_maturity_level}</p>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90">Progress</p>
                <p className="text-lg font-bold">{maturityData.progress_to_target}%</p>
              </div>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Benchmark</h3>
                <p className="text-3xl font-bold">{maturityData.industry_benchmark}</p>
              </div>
              <Users size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">Industry Average</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Time to Target</h3>
                <p className="text-3xl font-bold">{maturityData.estimated_time_to_target}</p>
              </div>
              <Clock size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">Months</p>
          </motion.div>
        </div>

        {/* Maturity Progression Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
            <TrendingUp className="text-purple-600 mr-2" size={20} />
            Maturity Progression Timeline
          </h3>
          <div className="h-80">
            <Line 
              data={maturityProgressionData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: 'rgba(17, 24, 39, 0.95)',
                    titleColor: '#FFFFFF',
                    bodyColor: '#FFFFFF',
                    callbacks: {
                      label: (context) => `Maturity Level: ${context.parsed.y.toFixed(1)}`
                    }
                  }
                },
                scales: {
                  x: {
                    title: {
                      display: true,
                      text: 'Time Period'
                    }
                  },
                  y: {
                    min: 1,
                    max: 5,
                    title: {
                      display: true,
                      text: 'Maturity Level'
                    },
                    ticks: {
                      stepSize: 1,
                      callback: function(value) {
                        const levels = ['', 'Initial', 'Managed', 'Defined', 'Quantitatively Managed', 'Optimized'];
                        return levels[value] || value;
                      }
                    }
                  }
                }
              }}
            />
          </div>
        </motion.div>

        {/* Maturity Dimensions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <BarChart3 className="text-purple-600 mr-2" size={20} />
              Maturity by Dimension
            </h3>
            <div className="h-64">
              <Radar 
                data={maturityRadarData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      titleColor: '#FFFFFF',
                      bodyColor: '#FFFFFF'
                    }
                  },
                  scales: {
                    r: {
                      beginAtZero: true,
                      min: 0,
                      max: 5,
                      ticks: {
                        stepSize: 1,
                        callback: function(value) {
                          return value.toFixed(0);
                        }
                      }
                    }
                  }
                }}
              />
            </div>
          </motion.div>

          {/* Supporting Assessments */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Supporting Assessments</h3>
            <div className="space-y-4">
              {maturityData.supporting_assessments.map((assessment, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="font-medium text-slate-800">{assessment.name}</p>
                    <p className="text-sm text-slate-600">{assessment.framework}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-purple-600">
                      {assessment.maturity_contribution.toFixed(1)}
                    </p>
                    <p className="text-sm text-slate-500">Impact</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    );
  };

  // Render drill-down content based on type
  const renderDrillDownContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="animate-spin mx-auto mb-4 text-purple-600" size={32} />
            <p className="text-slate-600">Loading detailed analytics...</p>
          </div>
        </div>
      );
    }

    switch (drillDownType) {
      case 'compliance_health':
        return <ComplianceHealthDrillDown />;
      case 'risk_trajectory':
        return <RiskTrajectoryDrillDown />;
      case 'maturity_progression':
        return <MaturityProgressionDrillDown />;
      default:
        return (
          <div className="text-center py-8">
            <AlertTriangle className="mx-auto mb-4 text-slate-400" size={48} />
            <p className="text-slate-600">Drill-down type not supported</p>
          </div>
        );
    }
  };

  // Export handler
  const handleExport = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/assessment-analytics/export`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          drill_down_type: drillDownType,
          time_range: selectedTimeRange,
          business_unit: selectedBusinessUnit,
          format: exportFormat
        })
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${drillDownType}_drill_down.${exportFormat}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Eye size={24} />
                <div>
                  <h2 className="text-2xl font-bold">
                    {drillDownType === 'compliance_health' && 'Compliance Health Analysis'}
                    {drillDownType === 'risk_trajectory' && 'Risk Trajectory Analysis'}
                    {drillDownType === 'maturity_progression' && 'Maturity Progression Analysis'}
                  </h2>
                  <p className="text-purple-100 mt-1">
                    Detailed breakdown and insights for strategic decision-making
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-purple-500 rounded-lg transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            {/* Filters */}
            <div className="flex items-center space-x-4 mt-4">
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="px-3 py-2 bg-white text-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="1y">Last Year</option>
              </select>
              
              {drillDownType === 'compliance_health' && (
                <select
                  value={selectedDimension}
                  onChange={(e) => setSelectedDimension(e.target.value)}
                  className="px-3 py-2 bg-white text-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                >
                  <option value="framework">By Framework</option>
                  <option value="business_unit">By Business Unit</option>
                  <option value="control_category">By Control Category</option>
                </select>
              )}
              
              <select
                value={selectedBusinessUnit}
                onChange={(e) => setSelectedBusinessUnit(e.target.value)}
                className="px-3 py-2 bg-white text-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              >
                <option value="all">All Business Units</option>
                <option value="it">Information Technology</option>
                <option value="security">Security</option>
                <option value="compliance">Compliance</option>
                <option value="operations">Operations</option>
              </select>
              
              <button
                onClick={fetchDrillDownData}
                className="px-4 py-2 bg-purple-500 hover:bg-purple-400 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <RefreshCw size={16} />
                <span>Refresh</span>
              </button>
              
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-white text-purple-600 rounded-lg hover:bg-purple-50 transition-colors flex items-center space-x-2"
              >
                <Download size={16} />
                <span>Export</span>
              </button>
            </div>
          </div>
          
          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
            {renderDrillDownContent()}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ExecutiveDrillDown;