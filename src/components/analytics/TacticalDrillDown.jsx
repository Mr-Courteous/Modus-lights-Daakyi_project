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
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut, Scatter } from 'react-chartjs-2';
import { 
  X, ChevronRight, Filter, Download, RefreshCw, TrendingUp, TrendingDown,
  Target, AlertTriangle, CheckCircle, Users, Building, Shield, Clock,
  BarChart3, PieChart, Activity, Zap, Eye, ExternalLink, Settings,
  FileCheck, Calendar, Award, AlertCircle, Layers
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
  Filler
);

const TacticalDrillDown = ({
  isOpen,
  onClose,
  drillDownType,
  contextData,
  dashboardData
}) => {
  const [loading, setLoading] = useState(false);
  const [drillDownData, setDrillDownData] = useState(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  const [selectedFramework, setSelectedFramework] = useState('all');
  const [selectedBusinessUnit, setSelectedBusinessUnit] = useState('all');
  const [selectedMetric, setSelectedMetric] = useState('completion_rate');

  // Fetch drill-down specific data
  const fetchDrillDownData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      let endpoint = '';
      let params = new URLSearchParams();
      
      // Add common parameters
      params.append('time_range', selectedTimeRange);
      if (selectedFramework !== 'all') params.append('framework', selectedFramework);
      if (selectedBusinessUnit !== 'all') params.append('business_unit', selectedBusinessUnit);
      
      // Determine endpoint based on drill-down type
      switch (drillDownType) {
        case 'framework_performance':
          endpoint = '/api/assessment-analytics/dashboard/tactical';
          params.append('focus', 'framework_performance');
          break;
        case 'assessment_pipeline':
          endpoint = '/api/assessment-analytics/dashboard/tactical';
          params.append('focus', 'assessment_pipeline');
          break;
        case 'team_performance':
          endpoint = '/api/assessment-analytics/dashboard/tactical';
          params.append('focus', 'team_performance');
          break;
        default:
          endpoint = '/api/assessment-analytics/dashboard/tactical';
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
      // Use fallback data for demonstration
      setDrillDownData(generateFallbackData());
    } finally {
      setLoading(false);
    }
  };

  // Generate fallback data for demonstration
  const generateFallbackData = () => {
    switch (drillDownType) {
      case 'framework_performance':
        return {
          framework_performance: {
            detailed_metrics: {
              'NIST CSF v2.0': {
                completion_rate: 87.5,
                average_score: 89.2,
                controls_total: 106,
                controls_completed: 93,
                controls_pending: 13,
                trend: 'improving',
                last_assessment: '2024-11-28',
                risk_level: 'low',
                maturity_level: 3.4,
                team_performance: {
                  'Security Team': { completion_rate: 92.1, avg_score: 91.5 },
                  'IT Team': { completion_rate: 84.3, avg_score: 87.8 },
                  'Compliance Team': { completion_rate: 89.7, avg_score: 88.9 }
                }
              },
              'ISO 27001:2022': {
                completion_rate: 91.2,
                average_score: 92.1,
                controls_total: 93,
                controls_completed: 85,
                controls_pending: 8,
                trend: 'stable',
                last_assessment: '2024-11-25',
                risk_level: 'low',
                maturity_level: 3.6,
                team_performance: {
                  'Security Team': { completion_rate: 95.2, avg_score: 93.8 },
                  'IT Team': { completion_rate: 88.1, avg_score: 90.4 },
                  'Compliance Team': { completion_rate: 90.5, avg_score: 92.1 }
                }
              },
              'SOC 2 TSC': {
                completion_rate: 78.3,
                average_score: 81.7,
                controls_total: 64,
                controls_completed: 50,
                controls_pending: 14,
                trend: 'improving',
                last_assessment: '2024-11-20',
                risk_level: 'medium',
                maturity_level: 2.8,
                team_performance: {
                  'Security Team': { completion_rate: 82.4, avg_score: 84.2 },
                  'IT Team': { completion_rate: 74.8, avg_score: 79.6 },
                  'Compliance Team': { completion_rate: 77.9, avg_score: 81.1 }
                }
              },
              'GDPR': {
                completion_rate: 72.8,
                average_score: 76.4,
                controls_total: 21,
                controls_completed: 15,
                controls_pending: 6,
                trend: 'declining',
                last_assessment: '2024-11-15',
                risk_level: 'high',
                maturity_level: 2.4,
                team_performance: {
                  'Legal Team': { completion_rate: 78.9, avg_score: 81.2 },
                  'Security Team': { completion_rate: 69.4, avg_score: 73.8 },
                  'IT Team': { completion_rate: 70.1, avg_score: 74.1 }
                }
              }
            },
            comparative_analysis: {
              completion_rate_trend: [
                { framework: 'NIST CSF v2.0', current: 87.5, previous: 85.2, change: 2.3 },
                { framework: 'ISO 27001:2022', current: 91.2, previous: 91.8, change: -0.6 },
                { framework: 'SOC 2 TSC', current: 78.3, previous: 74.1, change: 4.2 },
                { framework: 'GDPR', current: 72.8, previous: 76.2, change: -3.4 }
              ],
              benchmarks: {
                industry_average: { completion_rate: 82.4, average_score: 84.7 },
                top_quartile: { completion_rate: 91.2, average_score: 89.8 },
                our_ranking: 'Top 28%'
              }
            }
          }
        };
      case 'assessment_pipeline':
        return {
          assessment_pipeline: {
            bottleneck_analysis: [
              {
                stage: 'Evidence Collection',
                avg_time_days: 8.4,
                bottleneck_severity: 'high',
                affected_assessments: 23,
                root_causes: ['Complex documentation requirements', 'Multiple stakeholder approvals', 'Technical evidence gaps'],
                improvement_potential: '45% time reduction'
              },
              {
                stage: 'Initial Review',
                avg_time_days: 3.2,
                bottleneck_severity: 'medium',
                affected_assessments: 15,
                root_causes: ['Resource allocation conflicts', 'Reviewer availability'],
                improvement_potential: '30% time reduction'
              },
              {
                stage: 'Technical Validation',
                avg_time_days: 5.1,
                bottleneck_severity: 'high',
                affected_assessments: 19,
                root_causes: ['Technical complexity', 'Subject matter expert availability'],
                improvement_potential: '40% time reduction'
              },
              {
                stage: 'Final Approval',
                avg_time_days: 2.8,
                bottleneck_severity: 'low',
                affected_assessments: 8,
                root_causes: ['Executive availability'],
                improvement_potential: '20% time reduction'
              }
            ],
            pipeline_metrics: {
              total_assessments_in_progress: 47,
              average_cycle_time: 18.6,
              on_time_completion_rate: 73.4,
              quality_score: 86.7,
              resource_utilization: 78.9,
              bottleneck_impact: 'Medium Risk'
            },
            stage_performance: {
              'Initiation': { avg_time: 1.2, efficiency: 94.5, volume: 52 },
              'Planning': { avg_time: 2.8, efficiency: 87.3, volume: 48 },
              'Evidence Collection': { avg_time: 8.4, efficiency: 61.2, volume: 38 },
              'Review & Validation': { avg_time: 4.6, efficiency: 75.8, volume: 31 },
              'Completion': { avg_time: 1.6, efficiency: 89.4, volume: 29 }
            },
            improvement_recommendations: [
              {
                priority: 'high',
                area: 'Evidence Collection Automation',
                impact: 'Reduce cycle time by 3.8 days',
                effort: 'Medium',
                timeline: '6-8 weeks'
              },
              {
                priority: 'high',
                area: 'Technical Validation Streamlining',
                impact: 'Reduce cycle time by 2.1 days',
                effort: 'Low',
                timeline: '2-3 weeks'
              },
              {
                priority: 'medium',
                area: 'Resource Allocation Optimization',
                impact: 'Improve utilization by 15%',
                effort: 'Medium',
                timeline: '4-6 weeks'
              }
            ]
          }
        };
      case 'team_performance':
        return {
          team_performance: {
            team_metrics: {
              'Security Team': {
                members: 5,
                completion_rate: 89.4,
                average_score: 88.7,
                assessments_completed: 42,
                assessments_pending: 8,
                efficiency_rating: 'high',
                quality_rating: 'excellent',
                workload_balance: 'optimal',
                trend: 'improving',
                strengths: ['Technical expertise', 'Risk assessment', 'Control implementation'],
                areas_for_improvement: ['Documentation speed', 'Cross-framework knowledge'],
                top_performers: ['Alice Johnson', 'Michael Chen'],
                performance_score: 92.3
              },
              'IT Operations Team': {
                members: 8,
                completion_rate: 82.1,
                average_score: 84.9,
                assessments_completed: 67,
                assessments_pending: 15,
                efficiency_rating: 'medium',
                quality_rating: 'good',
                workload_balance: 'high',
                trend: 'stable',
                strengths: ['System knowledge', 'Technical implementation', 'Process adherence'],
                areas_for_improvement: ['Assessment methodology', 'Evidence quality'],
                top_performers: ['Sarah Williams', 'David Kumar'],
                performance_score: 85.7
              },
              'Compliance Team': {
                members: 3,
                completion_rate: 94.2,
                average_score: 91.8,
                assessments_completed: 28,
                assessments_pending: 3,
                efficiency_rating: 'high',
                quality_rating: 'excellent',
                workload_balance: 'optimal',
                trend: 'improving',
                strengths: ['Regulatory knowledge', 'Documentation', 'Process design'],
                areas_for_improvement: ['Technical depth', 'Automation adoption'],
                top_performers: ['Jennifer Lee', 'Robert Taylor'],
                performance_score: 94.1
              },
              'Legal Team': {
                members: 4,
                completion_rate: 76.8,
                average_score: 79.2,
                assessments_completed: 19,
                assessments_pending: 7,
                efficiency_rating: 'medium',
                quality_rating: 'good',
                workload_balance: 'high',
                trend: 'declining',
                strengths: ['Legal interpretation', 'Risk analysis', 'Stakeholder communication'],
                areas_for_improvement: ['Technical controls', 'Assessment speed', 'Tool adoption'],
                top_performers: ['Maria Rodriguez'],
                performance_score: 78.4
              }
            },
            comparative_metrics: {
              completion_rate_comparison: [
                { team: 'Compliance Team', rate: 94.2, benchmark: 85.0, variance: 9.2 },
                { team: 'Security Team', rate: 89.4, benchmark: 85.0, variance: 4.4 },
                { team: 'IT Operations Team', rate: 82.1, benchmark: 85.0, variance: -2.9 },
                { team: 'Legal Team', rate: 76.8, benchmark: 85.0, variance: -8.2 }
              ],
              workload_distribution: {
                'Security Team': { workload: 50, capacity: 55, utilization: 90.9 },
                'IT Operations Team': { workload: 82, capacity: 88, utilization: 93.2 },
                'Compliance Team': { workload: 31, capacity: 33, utilization: 93.9 },
                'Legal Team': { workload: 26, capacity: 32, utilization: 81.3 }
              },
              skill_gap_analysis: {
                'Technical Assessment Skills': { gap_score: 2.3, teams_affected: 2 },
                'Regulatory Knowledge': { gap_score: 1.8, teams_affected: 2 },
                'Process Efficiency': { gap_score: 2.7, teams_affected: 3 },
                'Documentation Quality': { gap_score: 1.4, teams_affected: 1 }
              }
            }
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
  }, [isOpen, drillDownType, selectedTimeRange, selectedFramework, selectedBusinessUnit]);

  // Framework Performance Drill-Down Component
  const FrameworkPerformanceDrillDown = () => {
    const frameworkData = drillDownData?.framework_performance;
    if (!frameworkData) return null;
    
    // Completion rate comparison chart
    const completionRateData = {
      labels: Object.keys(frameworkData.detailed_metrics),
      datasets: [{
        label: 'Completion Rate (%)',
        data: Object.values(frameworkData.detailed_metrics).map(f => f.completion_rate),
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

    // Average score comparison
    const avgScoreData = {
      labels: Object.keys(frameworkData.detailed_metrics),
      datasets: [{
        label: 'Average Score',
        data: Object.values(frameworkData.detailed_metrics).map(f => f.average_score),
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

    return (
      <div className="space-y-6">
        {/* Framework Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Object.entries(frameworkData.detailed_metrics).map(([framework, data]) => (
            <motion.div
              key={framework}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-xl border-2 ${
                data.risk_level === 'low' ? 'bg-green-50 border-green-200' :
                data.risk_level === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-sm">{framework}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  data.trend === 'improving' ? 'bg-green-100 text-green-800' :
                  data.trend === 'declining' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {data.trend}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Completion:</span>
                  <span className="font-bold">{data.completion_rate}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Avg Score:</span>
                  <span className="font-bold">{data.average_score}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Maturity:</span>
                  <span className="font-bold">L{data.maturity_level}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Completion Rate Comparison */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <BarChart3 className="text-purple-600 mr-2" size={20} />
              Framework Completion Rates
            </h3>
            <div className="h-64">
              <Bar 
                data={completionRateData}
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
                        label: (context) => `Completion Rate: ${context.parsed.y}%`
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

          {/* Average Score Trend */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <TrendingUp className="text-purple-600 mr-2" size={20} />
              Average Score Performance
            </h3>
            <div className="h-64">
              <Line 
                data={avgScoreData}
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
                        label: (context) => `Score: ${context.parsed.y.toFixed(1)}`
                      }
                    }
                  },
                  scales: {
                    y: {
                      min: 70,
                      max: 100
                    }
                  }
                }}
              />
            </div>
          </motion.div>
        </div>

        {/* Detailed Framework Analysis Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Detailed Framework Analysis</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-4">Framework</th>
                  <th className="text-left py-2 px-4">Progress</th>
                  <th className="text-left py-2 px-4">Score</th>
                  <th className="text-left py-2 px-4">Controls</th>
                  <th className="text-left py-2 px-4">Risk Level</th>
                  <th className="text-left py-2 px-4">Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(frameworkData.detailed_metrics).map(([framework, data]) => (
                  <motion.tr
                    key={framework}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="py-3 px-4 font-medium text-slate-800">{framework}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${data.completion_rate}%` }}
                          ></div>
                        </div>
                        <span className="font-bold text-slate-700">{data.completion_rate}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700">{data.average_score}</td>
                    <td className="py-3 px-4">
                      <span className="text-green-600">{data.controls_completed}</span>
                      <span className="text-slate-500">/{data.controls_total}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        data.risk_level === 'low' ? 'bg-green-100 text-green-800' :
                        data.risk_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {data.risk_level}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{data.last_assessment}</td>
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

  // Assessment Pipeline Drill-Down Component
  const AssessmentPipelineDrillDown = () => {
    const pipelineData = drillDownData?.assessment_pipeline;
    if (!pipelineData) return null;
    
    // Bottleneck severity chart
    const bottleneckData = {
      labels: pipelineData.bottleneck_analysis.map(b => b.stage),
      datasets: [{
        label: 'Average Time (Days)',
        data: pipelineData.bottleneck_analysis.map(b => b.avg_time_days),
        backgroundColor: pipelineData.bottleneck_analysis.map(b => 
          b.bottleneck_severity === 'high' ? 'rgba(239, 68, 68, 0.8)' :
          b.bottleneck_severity === 'medium' ? 'rgba(245, 158, 11, 0.8)' :
          'rgba(16, 185, 129, 0.8)'
        ),
        borderRadius: 8,
        borderSkipped: false
      }]
    };

    return (
      <div className="space-y-6">
        {/* Pipeline Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Active Assessments</h3>
                <p className="text-3xl font-bold">{pipelineData.pipeline_metrics.total_assessments_in_progress}</p>
              </div>
              <Activity size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">In pipeline</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Avg Cycle Time</h3>
                <p className="text-3xl font-bold">{pipelineData.pipeline_metrics.average_cycle_time}</p>
              </div>
              <Clock size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">Days</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">On-Time Rate</h3>
                <p className="text-3xl font-bold">{pipelineData.pipeline_metrics.on_time_completion_rate}%</p>
              </div>
              <CheckCircle size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">Completion rate</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">Quality Score</h3>
                <p className="text-3xl font-bold">{pipelineData.pipeline_metrics.quality_score}</p>
              </div>
              <Target size={32} className="opacity-80" />
            </div>
            <p className="text-sm opacity-90 mt-2">Average quality</p>
          </motion.div>
        </div>

        {/* Bottleneck Analysis Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
            <AlertTriangle className="text-orange-600 mr-2" size={20} />
            Pipeline Bottleneck Analysis
          </h3>
          <div className="h-80">
            <Bar 
              data={bottleneckData}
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
                      label: (context) => `Avg Time: ${context.parsed.y} days`
                    }
                  }
                },
                scales: {
                  y: {
                    title: {
                      display: true,
                      text: 'Average Time (Days)'
                    }
                  }
                }
              }}
            />
          </div>
        </motion.div>

        {/* Detailed Bottleneck Analysis */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Detailed Bottleneck Analysis</h3>
          <div className="space-y-4">
            {pipelineData.bottleneck_analysis.map((bottleneck, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className="border border-slate-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <h4 className="font-bold text-slate-800">{bottleneck.stage}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      bottleneck.bottleneck_severity === 'high' ? 'bg-red-100 text-red-800' :
                      bottleneck.bottleneck_severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {bottleneck.bottleneck_severity} severity
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-slate-800">{bottleneck.avg_time_days} days</p>
                    <p className="text-sm text-slate-500">{bottleneck.affected_assessments} affected</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-semibold text-slate-700 mb-2">Root Causes:</h5>
                    <ul className="space-y-1">
                      {bottleneck.root_causes.map((cause, i) => (
                        <li key={i} className="text-sm text-slate-600 flex items-center">
                          <AlertCircle size={12} className="text-red-500 mr-2" />
                          {cause}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-700 mb-2">Improvement Potential:</h5>
                    <p className="text-green-600 font-bold">{bottleneck.improvement_potential}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* AI-Powered Recommendations */}
        <AIRecommendations
          drillDownType="assessment_pipeline"
          contextData={contextData}
          dashboardData={dashboardData}
          isVisible={true}
        />
      </div>
    );
  };

  // Team Performance Drill-Down Component
  const TeamPerformanceDrillDown = () => {
    const teamData = drillDownData?.team_performance;
    if (!teamData) return null;
    
    // Team performance comparison chart
    const teamComparisonData = {
      labels: Object.keys(teamData.team_metrics),
      datasets: [{
        label: 'Performance Score',
        data: Object.values(teamData.team_metrics).map(t => t.performance_score),
        backgroundColor: [
          'rgba(139, 92, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderRadius: 8,
        borderSkipped: false
      }]
    };

    // Workload utilization scatter plot
    const workloadData = {
      datasets: [{
        label: 'Team Workload vs Performance',
        data: Object.entries(teamData.comparative_metrics.workload_distribution).map(([team, data]) => ({
          x: data.utilization,
          y: teamData.team_metrics[team].performance_score,
          label: team
        })),
        backgroundColor: 'rgba(139, 92, 246, 0.6)',
        borderColor: '#8B5CF6',
        borderWidth: 2,
        pointRadius: 8,
        pointHoverRadius: 12
      }]
    };

    return (
      <div className="space-y-6">
        {/* Team Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(teamData.team_metrics).map(([teamName, data]) => (
            <motion.div
              key={teamName}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-4 rounded-xl shadow-lg border border-slate-200"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-sm text-slate-800">{teamName}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  data.trend === 'improving' ? 'bg-green-100 text-green-800' :
                  data.trend === 'declining' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {data.trend}
                </span>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Members:</span>
                  <span className="font-bold">{data.members}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Completion:</span>
                  <span className="font-bold">{data.completion_rate}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Score:</span>
                  <span className="font-bold">{data.performance_score}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Balance:</span>
                  <span className={`font-bold ${
                    data.workload_balance === 'optimal' ? 'text-green-600' :
                    data.workload_balance === 'high' ? 'text-red-600' :
                    'text-yellow-600'
                  }`}>
                    {data.workload_balance}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Team Performance Comparison */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <Users className="text-purple-600 mr-2" size={20} />
              Team Performance Scores
            </h3>
            <div className="h-64">
              <Bar 
                data={teamComparisonData}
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
                        label: (context) => `Performance Score: ${context.parsed.y}`
                      }
                    }
                  },
                  scales: {
                    y: {
                      min: 70,
                      max: 100,
                      title: {
                        display: true,
                        text: 'Performance Score'
                      }
                    }
                  }
                }}
              />
            </div>
          </motion.div>

          {/* Workload vs Performance Analysis */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <Activity className="text-purple-600 mr-2" size={20} />
              Workload vs Performance
            </h3>
            <div className="h-64">
              <Scatter 
                data={workloadData}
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
                        label: (context) => {
                          const point = context.raw;
                          return [
                            `Team: ${point.label}`,
                            `Utilization: ${point.x}%`,
                            `Performance: ${point.y}`
                          ];
                        }
                      }
                    }
                  },
                  scales: {
                    x: {
                      title: {
                        display: true,
                        text: 'Utilization (%)'
                      },
                      min: 75,
                      max: 100
                    },
                    y: {
                      title: {
                        display: true,
                        text: 'Performance Score'
                      },
                      min: 70,
                      max: 100
                    }
                  }
                }}
              />
            </div>
          </motion.div>
        </div>

        {/* Team Details Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-slate-200"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Team Performance Details</h3>
          <div className="space-y-4">
            {Object.entries(teamData.team_metrics).map(([teamName, data]) => (
              <motion.div
                key={teamName}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="border border-slate-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <h4 className="font-bold text-slate-800">{teamName}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      data.efficiency_rating === 'high' ? 'bg-green-100 text-green-800' :
                      data.efficiency_rating === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {data.efficiency_rating} efficiency
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-purple-600">{data.performance_score}</p>
                    <p className="text-sm text-slate-500">Performance Score</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <h5 className="font-semibold text-slate-700 mb-2">Strengths:</h5>
                    <ul className="space-y-1">
                      {data.strengths.slice(0, 3).map((strength, i) => (
                        <li key={i} className="text-sm text-green-600 flex items-center">
                          <CheckCircle size={12} className="mr-2" />
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-700 mb-2">Areas for Improvement:</h5>
                    <ul className="space-y-1">
                      {data.areas_for_improvement.slice(0, 2).map((area, i) => (
                        <li key={i} className="text-sm text-orange-600 flex items-center">
                          <AlertTriangle size={12} className="mr-2" />
                          {area}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-700 mb-2">Top Performers:</h5>
                    <ul className="space-y-1">
                      {data.top_performers.map((performer, i) => (
                        <li key={i} className="text-sm text-blue-600 flex items-center">
                          <Award size={12} className="mr-2" />
                          {performer}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* AI-Powered Recommendations */}
        <AIRecommendations
          drillDownType="team_performance"
          contextData={contextData}
          dashboardData={dashboardData}
          isVisible={true}
        />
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
            <p className="text-slate-600">Loading tactical analytics...</p>
          </div>
        </div>
      );
    }

    switch (drillDownType) {
      case 'framework_performance':
        return <FrameworkPerformanceDrillDown />;
      case 'assessment_pipeline':
        return <AssessmentPipelineDrillDown />;
      case 'team_performance':
        return <TeamPerformanceDrillDown />;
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
          framework: selectedFramework,
          business_unit: selectedBusinessUnit,
          format: 'pdf'
        })
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${drillDownType}_tactical_analysis.pdf`;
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
                <Settings size={24} />
                <div>
                  <h2 className="text-2xl font-bold">
                    {drillDownType === 'framework_performance' && 'Framework Performance Analysis'}
                    {drillDownType === 'assessment_pipeline' && 'Assessment Pipeline Bottlenecks'}
                    {drillDownType === 'team_performance' && 'Team Performance Heatmaps'}
                  </h2>
                  <p className="text-purple-100 mt-1">
                    Tactical intelligence for GRC operational optimization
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
              
              <select
                value={selectedFramework}
                onChange={(e) => setSelectedFramework(e.target.value)}
                className="px-3 py-2 bg-white text-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              >
                <option value="all">All Frameworks</option>
                <option value="nist_csf">NIST CSF v2.0</option>
                <option value="iso_27001">ISO 27001:2022</option>
                <option value="soc2">SOC 2 TSC</option>
                <option value="gdpr">GDPR</option>
              </select>
              
              <select
                value={selectedBusinessUnit}
                onChange={(e) => setSelectedBusinessUnit(e.target.value)}
                className="px-3 py-2 bg-white text-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              >
                <option value="all">All Business Units</option>
                <option value="security">Security Team</option>
                <option value="it">IT Operations</option>
                <option value="compliance">Compliance</option>
                <option value="legal">Legal</option>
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
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            {renderDrillDownContent()}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TacticalDrillDown;