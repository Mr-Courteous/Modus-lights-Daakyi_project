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
  RadialLinearScale
} from 'chart.js';
import { Line, Doughnut, Radar, Bar } from 'react-chartjs-2';
import { 
  Trophy, Target, Clock, TrendingUp, Star, Award, 
  CheckCircle, AlertTriangle, User, Calendar, 
  RefreshCw, Download, Zap, Medal
} from 'lucide-react';

const OperationalDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Fetch operational dashboard data
  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/assessment-analytics/dashboard/operational`, {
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
      console.error('Failed to fetch operational dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    
    // Auto-refresh every 2 minutes for operational dashboard
    const interval = setInterval(fetchDashboardData, 2 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  // Personal Performance Radar Chart
  const performanceRadarData = dashboardData?.performance_benchmarks ? {
    labels: ['Efficiency', 'Quality', 'Consistency', 'Collaboration', 'Innovation'],
    datasets: [
      {
        label: 'Your Performance',
        data: [
          dashboardData.personal_task_analytics.productivity_metrics.efficiency_score,
          dashboardData.evidence_quality_feedback.quality_trends.current_avg_quality,
          dashboardData.performance_benchmarks.historical_performance.consistency_score * 100,
          85, // Sample collaboration score
          78  // Sample innovation score
        ],
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
        borderColor: '#8B5CF6',
        borderWidth: 3,
        pointBackgroundColor: '#8B5CF6',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 3,
        pointRadius: 6
      },
      {
        label: 'Team Average',
        data: [85, 82, 80, 83, 75],
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderColor: '#10B981',
        borderWidth: 2,
        borderDash: [5, 5],
        pointBackgroundColor: '#10B981',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 2,
        pointRadius: 4
      }
    ]
  } : null;

  // Task Priority Distribution
  const taskDistributionData = dashboardData?.personal_task_analytics?.priority_breakdown ? {
    labels: ['Critical', 'High', 'Medium', 'Low'],
    datasets: [{
      data: [
        dashboardData.personal_task_analytics.priority_breakdown.critical,
        dashboardData.personal_task_analytics.priority_breakdown.high,
        dashboardData.personal_task_analytics.priority_breakdown.medium,
        dashboardData.personal_task_analytics.priority_breakdown.low
      ],
      backgroundColor: ['#EF4444', '#F59E0B', '#8B5CF6', '#10B981'],
      borderWidth: 0,
      cutout: '60%'
    }]
  } : null;

  // Assessment Progress Chart
  const assessmentProgressData = dashboardData?.assessment_progress?.active_assessments ? {
    labels: dashboardData.assessment_progress.active_assessments.map(a => a.name.substring(0, 15) + '...'),
    datasets: [{
      label: 'Progress %',
      data: dashboardData.assessment_progress.active_assessments.map(a => a.progress),
      backgroundColor: dashboardData.assessment_progress.active_assessments.map(a => 
        a.progress >= 80 ? '#10B981' : a.progress >= 60 ? '#8B5CF6' : a.progress >= 40 ? '#F59E0B' : '#EF4444'
      ),
      borderRadius: 8,
      borderSkipped: false
    }]
  } : null;

  // Evidence Quality Trend
  const qualityTrendData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Current'],
    datasets: [{
      label: 'Your Quality Score',
      data: [82.1, 84.3, 85.8, 86.3, dashboardData?.evidence_quality_feedback?.quality_trends?.current_avg_quality || 86.3],
      borderColor: '#8B5CF6',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      borderWidth: 3,
      fill: true,
      tension: 0.4,
      pointRadius: 6,
      pointBorderWidth: 3,
      pointBackgroundColor: '#8B5CF6',
      pointBorderColor: '#FFFFFF'
    }, {
      label: 'Team Average',
      data: [80.2, 81.1, 82.0, 83.2, 84.2],
      borderColor: '#10B981',
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderDash: [5, 5],
      pointRadius: 4,
      pointBorderWidth: 2,
      pointBackgroundColor: '#10B981',
      pointBorderColor: '#FFFFFF'
    }]
  };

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
          <p className="text-xl font-semibold text-slate-700">Loading Personal Dashboard...</p>
          <p className="text-slate-500">Gathering your performance insights</p>
        </div>
      </div>
    );
  }

  const efficiencyScore = dashboardData?.personal_task_analytics?.productivity_metrics?.efficiency_score || 0;
  const completionRate = dashboardData?.personal_task_analytics?.productivity_metrics?.completion_rate || 0;
  const qualityScore = dashboardData?.evidence_quality_feedback?.quality_trends?.current_avg_quality || 0;
  const currentLevel = dashboardData?.performance_benchmarks?.gamification_elements?.level || 'Expert Assessor (Level 4)';
  const monthlyPoints = dashboardData?.performance_benchmarks?.gamification_elements?.points_earned_this_month || 0;
  const leaderboardPosition = dashboardData?.performance_benchmarks?.gamification_elements?.leaderboard_position || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      {/* Header with Gamification */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex justify-between items-center mb-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                Personal Dashboard
              </h1>
              <div className="flex items-center space-x-2">
                <Trophy className="text-yellow-500" size={28} />
                <span className="text-lg font-bold text-slate-700">#{leaderboardPosition}</span>
              </div>
            </div>
            <p className="text-slate-600 mt-2">Your personalized performance analytics and task management</p>
            <div className="flex items-center space-x-4 mt-2">
              <div className="flex items-center space-x-2 px-3 py-1 bg-purple-100 rounded-full">
                <Star className="text-purple-600" size={16} />
                <span className="text-purple-800 font-semibold">{currentLevel}</span>
              </div>
              <div className="flex items-center space-x-2 px-3 py-1 bg-yellow-100 rounded-full">
                <Zap className="text-yellow-600" size={16} />
                <span className="text-yellow-800 font-semibold">{monthlyPoints} pts this month</span>
              </div>
            </div>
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
      </motion.div>

      {/* Achievement Badges */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <div className="flex items-center space-x-4 overflow-x-auto pb-2">
          {dashboardData?.performance_benchmarks?.gamification_elements?.badges_earned?.map((badge, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-2 px-4 py-2 bg-white rounded-full shadow-lg border border-slate-200 min-w-max"
            >
              <Award className="text-purple-600" size={16} />
              <span className="text-sm font-medium text-slate-700">{badge}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Performance Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Efficiency Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 hover:shadow-2xl transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Zap className="text-purple-600" size={24} />
            </div>
            <div className="text-sm font-medium text-purple-600">EFFICIENCY</div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">{efficiencyScore.toFixed(1)}%</h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Personal Efficiency</p>
          <p className="text-xs text-purple-600">
            +8.3% vs last quarter
          </p>
        </motion.div>

        {/* Task Completion */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 hover:shadow-2xl transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <CheckCircle className="text-green-600" size={24} />
            </div>
            <div className="text-sm font-medium text-green-600">COMPLETION</div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">{completionRate.toFixed(0)}%</h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Weekly Target Met</p>
          <p className="text-xs text-green-600">
            {dashboardData?.personal_task_analytics?.productivity_metrics?.assessments_completed_this_week || 0}/
            {dashboardData?.personal_task_analytics?.productivity_metrics?.weekly_target || 0} assessments
          </p>
        </motion.div>

        {/* Quality Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 hover:shadow-2xl transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <Star className="text-blue-600" size={24} />
            </div>
            <div className="text-sm font-medium text-blue-600">QUALITY</div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">{qualityScore.toFixed(1)}%</h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Evidence Quality</p>
          <p className="text-xs text-blue-600">
            {dashboardData?.evidence_quality_feedback?.quality_trends?.personal_trend || '+4.2 pts this month'}
          </p>
        </motion.div>

        {/* Pending Tasks */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 hover:shadow-2xl transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-100 rounded-xl">
              <Clock className="text-orange-600" size={24} />
            </div>
            <div className={`text-sm font-medium ${
              dashboardData?.personal_task_analytics?.current_workload?.overdue_tasks > 0 ? 'text-red-600' : 'text-orange-600'
            }`}>
              {dashboardData?.personal_task_analytics?.current_workload?.overdue_tasks > 0 ? 'OVERDUE' : 'PENDING'}
            </div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">
            {dashboardData?.personal_task_analytics?.priority_breakdown?.total_tasks || 0}
          </h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Active Tasks</p>
          <p className="text-xs text-orange-600">
            {dashboardData?.personal_task_analytics?.current_workload?.estimated_hours_remaining || 0}h remaining
          </p>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Performance Radar */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
            <Target className="text-purple-600 mr-2" size={20} />
            Performance Analysis
          </h3>
          
          <div className="h-80">
            {performanceRadarData && (
              <Radar 
                data={performanceRadarData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        usePointStyle: true,
                        padding: 20
                      }
                    }
                  },
                  scales: {
                    r: {
                      beginAtZero: true,
                      min: 0,
                      max: 100,
                      ticks: {
                        display: false
                      },
                      pointLabels: {
                        font: {
                          size: 12,
                          weight: 'bold'
                        }
                      }
                    }
                  }
                }}
              />
            )}
          </div>
        </motion.div>

        {/* Task Priority Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
            <AlertTriangle className="text-orange-600 mr-2" size={20} />
            Task Priority Breakdown
          </h3>
          
          <div className="h-80 flex items-center">
            <div className="w-1/2">
              {taskDistributionData && (
                <Doughnut 
                  data={taskDistributionData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          usePointStyle: true,
                          padding: 15
                        }
                      }
                    }
                  }}
                />
              )}
            </div>
            <div className="w-1/2 pl-6 space-y-4">
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {dashboardData?.personal_task_analytics?.priority_breakdown?.critical || 0}
                </div>
                <div className="text-sm text-slate-600">Critical Priority</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-amber-600">
                  {dashboardData?.personal_task_analytics?.priority_breakdown?.high || 0}
                </div>
                <div className="text-sm text-slate-600">High Priority</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {dashboardData?.personal_task_analytics?.priority_breakdown?.medium || 0}
                </div>
                <div className="text-sm text-slate-600">Medium Priority</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Assessment Progress & Quality Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Assessment Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
            <Calendar className="text-purple-600 mr-2" size={20} />
            Active Assessment Progress
          </h3>
          
          <div className="h-80">
            {assessmentProgressData && (
              <Bar 
                data={assessmentProgressData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (context) => `Progress: ${context.parsed.y}%`
                      }
                    }
                  },
                  scales: {
                    x: {
                      grid: { display: false },
                      ticks: {
                        maxRotation: 45,
                        font: { size: 10 }
                      }
                    },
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
            )}
          </div>
        </motion.div>

        {/* Quality Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
            <TrendingUp className="text-green-600 mr-2" size={20} />
            Evidence Quality Trend
          </h3>
          
          <div className="h-80">
            <Line 
              data={qualityTrendData}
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
                  }
                },
                scales: {
                  x: {
                    grid: { display: false }
                  },
                  y: {
                    min: 75,
                    max: 95,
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
          
          <div className="mt-4 p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-green-800">
              <strong>Great progress!</strong> Your evidence quality is {' '}
              {dashboardData?.evidence_quality_feedback?.quality_trends?.compared_to_team_avg || '+2.1 pts above team average'}.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Task Prioritization */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 mb-8"
      >
        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
          <Target className="text-purple-600 mr-2" size={20} />
          Prioritized Task List
        </h3>
        
        <div className="space-y-3">
          {dashboardData?.task_prioritization?.slice(0, 5).map((task, index) => {
            const priorityColor = task.priority_score >= 90 ? 'border-red-200 bg-red-50' :
                               task.priority_score >= 80 ? 'border-amber-200 bg-amber-50' :
                               'border-purple-200 bg-purple-50';
                               
            return (
              <motion.div
                key={task.task_id}
                whileHover={{ scale: 1.02 }}
                className={`p-4 rounded-lg border-l-4 ${priorityColor} hover:shadow-md transition-all cursor-pointer`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-slate-800">{task.title}</h4>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs px-2 py-1 bg-white rounded-full font-medium">
                      Score: {task.priority_score.toFixed(1)}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center space-x-1">
                      <Calendar size={14} />
                      <span>Due: {task.due_date}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock size={14} />
                      <span>{task.estimated_hours}h</span>
                    </span>
                  </div>
                  
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    task.impact_on_deadlines === 'high' ? 'bg-red-100 text-red-800' :
                    task.impact_on_deadlines === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {task.impact_on_deadlines} impact
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Recent Feedback & Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Recent Feedback */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.0 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
            <User className="text-purple-600 mr-2" size={20} />
            Recent Reviewer Feedback
          </h3>
          
          <div className="space-y-4">
            {dashboardData?.evidence_quality_feedback?.reviewer_feedback?.map((feedback, index) => (
              <div key={feedback.evidence_id} className="p-4 border border-slate-200 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-slate-800">{feedback.type}</span>
                  <span className={`text-lg font-bold ${
                    feedback.quality_score >= 90 ? 'text-green-600' :
                    feedback.quality_score >= 80 ? 'text-purple-600' : 'text-yellow-600'
                  }`}>
                    {feedback.quality_score}/100
                  </span>
                </div>
                <p className="text-sm text-slate-600 mb-2">{feedback.feedback}</p>
                <div className="text-xs text-slate-500">— {feedback.reviewer}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Improvement Suggestions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.1 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
            <Medal className="text-yellow-600 mr-2" size={20} />
            Personalized Suggestions
          </h3>
          
          <div className="space-y-3">
            {dashboardData?.improvement_suggestions?.map((suggestion, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-slate-50 rounded-lg">
                <CheckCircle className="text-green-600 mt-0.5" size={16} />
                <p className="text-sm text-slate-700">{suggestion}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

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
          <span>Export My Report</span>
        </button>
        
        <button className="px-6 py-3 bg-slate-600 text-white rounded-lg font-medium hover:bg-slate-700 
                         transition-colors flex items-center space-x-2 shadow-lg hover:shadow-xl">
          <Download size={16} />
          <span>Download Progress</span>
        </button>
      </motion.div>
    </div>
  );
};

export default OperationalDashboard;