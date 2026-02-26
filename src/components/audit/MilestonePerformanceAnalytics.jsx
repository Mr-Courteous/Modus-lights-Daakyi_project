import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Target,
  Activity,
  Users,
  AlertTriangle,
  BarChart3,
  Calendar,
  Zap,
  Brain,
  Star
} from 'lucide-react';

const MilestonePerformanceAnalytics = ({ auditId }) => {
  const [milestoneData, setMilestoneData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [milestoneFilter, setMilestoneFilter] = useState('');
  const [includePredictions, setIncludePredictions] = useState(true);

  useEffect(() => {
    if (auditId) {
      fetchMilestoneData();
    }
  }, [auditId, milestoneFilter, includePredictions]);

  const fetchMilestoneData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const params = new URLSearchParams();
      if (milestoneFilter) params.append('milestone_id', milestoneFilter);
      params.append('include_predictions', includePredictions);
      
      const response = await fetch(`${backendUrl}/audit-readiness/${auditId}/milestone-performance?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setMilestoneData(data);
    } catch (error) {
      console.error('Error fetching milestone performance data:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      setMilestoneData(getMockMilestoneData());
    } finally {
      setLoading(false);
    }
  };

  const getMockMilestoneData = () => ({
    audit_id: auditId,
    milestone_filter: milestoneFilter,
    performance_summary: {
      total_milestones: 4,
      completed: 1,
      in_progress: 2,
      not_started: 1,
      completion_rate: 0.25,
      average_velocity_score: 1.003,
      average_quality_score: 89.1,
      velocity_trend: "on_schedule"
    },
    performance_aggregates: {
      average_velocity_score: 1.003,
      average_quality_score: 89.1,
      average_effort_variance: 1.025,
      total_active_blockers: 4,
      velocity_trend: "on_schedule"
    },
    risk_analysis: {
      at_risk_milestones: 1,
      risk_details: [
        {
          milestone_id: "milestone-003",
          milestone_name: "Vendor Assessments Complete",
          risk_factors: [
            "Velocity score: 1.12",
            "Active blockers: 3",
            "Dependencies not satisfied"
          ],
          risk_level: "medium"
        }
      ]
    },
    team_performance_summary: {
      "user-123": 95.0,
      "user-202": 90.0,
      "user-456": 88.0,
      "user-789": 88.5,
      "user-101": 88.0
    },
    critical_path_analysis: {
      critical_milestones: ["milestone-003", "milestone-004"],
      bottleneck_milestone: "milestone-003",
      fastest_milestone: "milestone-001"
    },
    milestone_data: [
      {
        milestone_id: "milestone-001",
        milestone_name: "ISMS Documentation Complete",
        planned_start: "2024-12-15T00:00:00Z",
        planned_end: "2025-01-05T00:00:00Z",
        actual_start: "2024-12-17T00:00:00Z",
        actual_end: "2025-01-07T00:00:00Z",
        completion_percentage: 100.0,
        velocity_score: 0.90,
        quality_score: 92.5,
        effort_variance: 0.85,
        blockers_count: 2,
        dependencies_satisfied: true,
        team_performance: {
          "user-123": 95.0,
          "user-202": 90.0,
          "user-456": 88.0
        },
        risk_mitigation_effectiveness: 0.85
      },
      {
        milestone_id: "milestone-002",
        milestone_name: "All Training Records Updated",
        planned_start: "2024-12-20T00:00:00Z",
        planned_end: "2025-01-10T00:00:00Z",
        actual_start: "2024-12-22T00:00:00Z",
        actual_end: null,
        completion_percentage: 75.0,
        velocity_score: 0.88,
        quality_score: 89.2,
        effort_variance: 1.05,
        blockers_count: 1,
        dependencies_satisfied: true,
        team_performance: {
          "user-789": 92.0,
          "user-456": 87.0
        },
        risk_mitigation_effectiveness: 0.90
      },
      {
        milestone_id: "milestone-003",
        milestone_name: "Vendor Assessments Complete",
        planned_start: "2024-12-25T00:00:00Z",
        planned_end: "2025-01-20T00:00:00Z",
        actual_start: "2024-12-27T00:00:00Z",
        actual_end: null,
        completion_percentage: 60.0,
        velocity_score: 1.12,
        quality_score: 85.7,
        effort_variance: 1.20,
        blockers_count: 3,
        dependencies_satisfied: false,
        team_performance: {
          "user-789": 85.0,
          "user-101": 88.0
        },
        risk_mitigation_effectiveness: 0.70
      },
      {
        milestone_id: "milestone-004",
        milestone_name: "Audit Preparation Complete",
        planned_start: "2025-01-20T00:00:00Z",
        planned_end: "2025-02-10T00:00:00Z",
        actual_start: null,
        actual_end: null,
        completion_percentage: 0.0,
        velocity_score: 1.0,
        quality_score: 0.0,
        effort_variance: 1.0,
        blockers_count: 0,
        dependencies_satisfied: false,
        team_performance: {},
        risk_mitigation_effectiveness: 0.0
      }
    ],
    predictions: includePredictions ? {
      "milestone-004": {
        milestone_name: "Audit Preparation Complete",
        planned_completion: "2025-02-10T00:00:00Z",
        predicted_completion: "2025-02-14T00:00:00Z",
        predicted_velocity_score: 1.089,
        confidence_level: "medium",
        risk_factors: [
          "Team velocity trending slower than planned",
          "Average effort variance: 102.5%",
          "Dependency chain at risk"
        ],
        success_probability: 0.822
      }
    } : {},
    ai_insights: {
      key_finding: "Milestone performance: 1/4 completed, average velocity 1.00x planned",
      performance_highlights: [
        "Best performing milestone: milestone-001",
        "Team quality score averaging 89.1%",
        "Effort variance 102.5% of planned"
      ],
      attention_required: [
        "1 milestones identified as at-risk",
        "Total 4 active blockers across all milestones",
        "Dependency chain management critical for upcoming milestones"
      ],
      recommendations: [
        "Focus on resolving blockers for at-risk milestones to maintain timeline",
        "Leverage high-performing team patterns for upcoming milestone assignments",
        "Implement proactive dependency management for future milestones"
      ]
    }
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'not_started': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'overdue': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getVelocityColor = (score) => {
    if (score < 0.9) return 'text-green-600'; // Faster than planned
    if (score <= 1.1) return 'text-blue-600'; // On schedule
    return 'text-red-600'; // Behind schedule
  };

  const getRiskLevelColor = (level) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
  };

  const getMilestoneStatus = (milestone) => {
    if (milestone.completion_percentage === 100) return 'completed';
    if (milestone.completion_percentage > 0) return 'in_progress';
    if (milestone.actual_start) return 'in_progress';
    return 'not_started';
  };

  const MetricCard = ({ icon: Icon, title, value, subtitle, color = "from-purple-600 to-purple-700" }) => (
    <Card 
      className="bg-white border border-gray-200 hover:border-purple-300 transition-all duration-300 hover:scale-105 hover:shadow-lg group"
      role="region"
      aria-label={`${title} metric: ${value}`}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="text-2xl font-bold text-slate-900">{value}</div>
            <div className="text-sm font-medium text-gray-700">{title}</div>
            {subtitle && (
              <div className="text-xs text-gray-500">{subtitle}</div>
            )}
          </div>
          <div className={`p-3 bg-gradient-to-r ${color} rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300`}>
            <Icon className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-96 bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading milestone performance data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          Failed to load milestone performance data: {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (!milestoneData) {
    return (
      <Alert className="border-yellow-200 bg-yellow-50">
        <AlertTriangle className="h-4 w-4 text-yellow-600" />
        <AlertDescription className="text-yellow-800">
          No milestone performance data available for this audit.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center">
            <Target className="mr-3 h-6 w-6 text-indigo-600" />
            Milestone Performance Analytics
          </h2>
          <p className="text-gray-600 mt-1">
            AI-powered milestone tracking with velocity analysis, team performance, and predictive insights
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={milestoneFilter}
            onChange={(e) => setMilestoneFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            aria-label="Filter by milestone"
          >
            <option value="">All Milestones</option>
            {milestoneData.milestone_data.map((milestone) => (
              <option key={milestone.milestone_id} value={milestone.milestone_id}>
                {milestone.milestone_name}
              </option>
            ))}
          </select>
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={includePredictions}
              onChange={(e) => setIncludePredictions(e.target.checked)}
              className="rounded border-gray-300 focus:ring-purple-500"
            />
            <span>Predictions</span>
          </label>
          <Button 
            onClick={fetchMilestoneData}
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Performance Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          icon={CheckCircle}
          title="Completion Rate"
          value={`${Math.round(milestoneData.performance_summary.completion_rate * 100)}%`}
          subtitle={`${milestoneData.performance_summary.completed}/${milestoneData.performance_summary.total_milestones} completed`}
          color="from-green-600 to-green-700"
        />
        <MetricCard 
          icon={Clock}
          title="Avg Velocity"
          value={milestoneData.performance_summary.average_velocity_score.toFixed(3)}
          subtitle={milestoneData.performance_summary.velocity_trend.replace('_', ' ')}
          color="from-blue-600 to-blue-700"
        />
        <MetricCard 
          icon={Star}
          title="Quality Score"
          value={`${milestoneData.performance_summary.average_quality_score.toFixed(1)}%`}
          subtitle="Team performance avg"
          color="from-orange-600 to-orange-700"
        />
        <MetricCard 
          icon={AlertTriangle}
          title="At Risk"
          value={milestoneData.risk_analysis.at_risk_milestones}
          subtitle={`${milestoneData.performance_aggregates.total_active_blockers} active blockers`}
          color="from-red-600 to-red-700"
        />
      </div>

      {/* Milestone Details */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="mr-2 h-5 w-5 text-purple-600" />
            Milestone Tracking Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {milestoneData.milestone_data.map((milestone) => {
              const status = getMilestoneStatus(milestone);
              const isAtRisk = milestoneData.risk_analysis.risk_details.some(r => r.milestone_id === milestone.milestone_id);
              
              return (
                <div key={milestone.milestone_id} className={`border-2 rounded-lg p-4 ${
                  isAtRisk ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'
                }`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="font-medium text-slate-900">{milestone.milestone_name}</div>
                      <Badge className={getStatusColor(status)}>
                        {status.replace('_', ' ').toUpperCase()}
                      </Badge>
                      {isAtRisk && (
                        <Badge className="bg-red-100 text-red-800">
                          AT RISK
                        </Badge>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-slate-900">
                        {Math.round(milestone.completion_percentage)}%
                      </div>
                      <div className="text-sm text-gray-500">Complete</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <Progress 
                      value={milestone.completion_percentage} 
                      className={`h-3 ${
                        isAtRisk ? 'bg-red-200' : 
                        milestone.completion_percentage === 100 ? 'bg-green-200' : 
                        'bg-blue-200'
                      }`}
                    />
                  </div>

                  {/* Key Metrics */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className={`text-lg font-bold ${getVelocityColor(milestone.velocity_score)}`}>
                        {milestone.velocity_score.toFixed(3)}
                      </div>
                      <div className="text-xs text-gray-500">Velocity Score</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-lg font-bold text-green-600">
                        {milestone.quality_score.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">Quality Score</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-lg font-bold text-blue-600">
                        {milestone.effort_variance.toFixed(2)}x
                      </div>
                      <div className="text-xs text-gray-500">Effort Variance</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className={`text-lg font-bold ${milestone.blockers_count > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {milestone.blockers_count}
                      </div>
                      <div className="text-xs text-gray-500">Active Blockers</div>
                    </div>
                  </div>

                  {/* Timeline Information */}
                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Planned Start:</span>
                        <span className="font-medium">{formatDate(milestone.planned_start)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Actual Start:</span>
                        <span className="font-medium">{formatDate(milestone.actual_start)}</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Planned End:</span>
                        <span className="font-medium">{formatDate(milestone.planned_end)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Actual End:</span>
                        <span className="font-medium">{formatDate(milestone.actual_end)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Team Performance */}
                  {Object.keys(milestone.team_performance).length > 0 && (
                    <div className="mb-4">
                      <div className="text-sm font-medium text-gray-700 mb-2">Team Performance</div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        {Object.entries(milestone.team_performance).map(([userId, performance]) => (
                          <div key={userId} className="flex justify-between items-center p-2 bg-gray-50 rounded text-sm">
                            <span>{userId}</span>
                            <span className="font-medium">{performance.toFixed(1)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Risk Information */}
                  {isAtRisk && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center mb-2">
                        <AlertTriangle className="h-4 w-4 text-red-600 mr-2" />
                        <span className="font-medium text-red-800">Risk Factors</span>
                      </div>
                      {milestoneData.risk_analysis.risk_details
                        .filter(r => r.milestone_id === milestone.milestone_id)
                        .map((risk, idx) => (
                          <ul key={idx} className="text-sm text-red-700 ml-6">
                            {risk.risk_factors.filter(factor => factor).map((factor, factorIdx) => (
                              <li key={factorIdx} className="list-disc">{factor}</li>
                            ))}
                          </ul>
                        ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Predictions */}
      {includePredictions && Object.keys(milestoneData.predictions).length > 0 && (
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5 text-purple-600" />
              AI-Powered Predictions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(milestoneData.predictions).map(([milestoneId, prediction]) => (
                <div key={milestoneId} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-medium text-slate-900">{prediction.milestone_name}</div>
                    <Badge className={`${
                      prediction.confidence_level === 'high' ? 'bg-green-100 text-green-800' :
                      prediction.confidence_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {prediction.confidence_level.toUpperCase()} CONFIDENCE
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-lg font-bold text-blue-600">
                        {formatDate(prediction.predicted_completion)}
                      </div>
                      <div className="text-sm text-blue-800">Predicted Completion</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-lg font-bold text-green-600">
                        {Math.round(prediction.success_probability * 100)}%
                      </div>
                      <div className="text-sm text-green-800">Success Probability</div>
                    </div>
                    <div className="text-center p-3 bg-orange-50 rounded-lg">
                      <div className={`text-lg font-bold ${getVelocityColor(prediction.predicted_velocity_score)}`}>
                        {prediction.predicted_velocity_score.toFixed(3)}
                      </div>
                      <div className="text-sm text-orange-800">Predicted Velocity</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-2">Risk Factors</div>
                    <ul className="space-y-1">
                      {prediction.risk_factors.map((factor, idx) => (
                        <li key={idx} className="flex items-center space-x-2 text-sm">
                          <AlertTriangle className="h-3 w-3 text-orange-500 flex-shrink-0" />
                          <span className="text-gray-600">{factor}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Team Performance Summary */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="mr-2 h-5 w-5 text-purple-600" />
            Team Performance Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(milestoneData.team_performance_summary).map(([userId, performance]) => (
              <div key={userId} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-slate-900">{userId}</span>
                  <Badge className={`${
                    performance >= 90 ? 'bg-green-100 text-green-800' :
                    performance >= 80 ? 'bg-blue-100 text-blue-800' :
                    performance >= 70 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {performance.toFixed(1)}%
                  </Badge>
                </div>
                <Progress value={performance} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Critical Path Analysis */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="mr-2 h-5 w-5 text-purple-600" />
            Critical Path Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                <AlertTriangle className="h-4 w-4 text-red-500 mr-1" />
                Critical Milestones
              </h4>
              <ul className="space-y-2">
                {milestoneData.critical_path_analysis.critical_milestones.map((milestoneId) => {
                  const milestone = milestoneData.milestone_data.find(m => m.milestone_id === milestoneId);
                  return (
                    <li key={milestoneId} className="text-sm text-gray-700 flex items-center">
                      <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                      {milestone ? milestone.milestone_name : milestoneId}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                Bottleneck
              </h4>
              {milestoneData.critical_path_analysis.bottleneck_milestone && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-sm font-medium text-red-800">
                    {milestoneData.milestone_data.find(m => 
                      m.milestone_id === milestoneData.critical_path_analysis.bottleneck_milestone
                    )?.milestone_name || milestoneData.critical_path_analysis.bottleneck_milestone}
                  </div>
                  <div className="text-xs text-red-600">Requires immediate attention</div>
                </div>
              )}
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                <Star className="h-4 w-4 text-green-500 mr-1" />
                Best Performer
              </h4>
              {milestoneData.critical_path_analysis.fastest_milestone && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="text-sm font-medium text-green-800">
                    {milestoneData.milestone_data.find(m => 
                      m.milestone_id === milestoneData.critical_path_analysis.fastest_milestone
                    )?.milestone_name || milestoneData.critical_path_analysis.fastest_milestone}
                  </div>
                  <div className="text-xs text-green-600">Exemplary performance</div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center text-purple-800">
            <Brain className="mr-2 h-5 w-5" />
            DAAKYI AI Milestone Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Alert className="border-blue-200 bg-blue-50">
              <Zap className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                <strong>Key Finding:</strong> {milestoneData.ai_insights.key_finding}
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium text-purple-800 mb-3">Performance Highlights</h4>
                <ul className="space-y-2">
                  {milestoneData.ai_insights.performance_highlights.map((highlight, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm">
                      <Star className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-purple-800 mb-3">Attention Required</h4>
                <ul className="space-y-2">
                  {milestoneData.ai_insights.attention_required.map((item, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm">
                      <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-purple-800 mb-3">Recommendations</h4>
                <ul className="space-y-2">
                  {milestoneData.ai_insights.recommendations.map((recommendation, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm">
                      <Target className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{recommendation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MilestonePerformanceAnalytics;