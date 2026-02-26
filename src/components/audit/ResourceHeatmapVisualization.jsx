import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Users,
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  BarChart3,
  Zap,
  Brain,
  Calendar,
  User
} from 'lucide-react';

const ResourceHeatmapVisualization = ({ auditId }) => {
  const [heatmapData, setHeatmapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [includeForecast, setIncludeForecast] = useState(true);

  useEffect(() => {
    if (auditId) {
      fetchHeatmapData();
    }
  }, [auditId, includeForecast]);

  const fetchHeatmapData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const response = await fetch(`${backendUrl}/audit-readiness/${auditId}/resource-heatmap?include_forecast=${includeForecast}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setHeatmapData(data);
    } catch (error) {
      console.error('Error fetching resource heatmap data:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      setHeatmapData(getMockHeatmapData());
    } finally {
      setLoading(false);
    }
  };

  const getMockHeatmapData = () => ({
    audit_id: auditId,
    team_overview: {
      team_size: 5,
      total_capacity: 4.8,
      total_workload: 3.6,
      overall_utilization: 0.75,
      capacity_status: "optimal"
    },
    capacity_analysis: {
      over_utilized_count: 1,
      optimal_utilized_count: 3,
      under_utilized_count: 1,
      over_utilized_members: ["Michael Rodriguez"],
      under_utilized_members: ["Lisa Thompson"],
      capacity_efficiency: 0.75,
      capacity_shortage: 0,
      available_capacity: 1.2
    },
    burnout_risk_analysis: {
      distribution: {
        "low": 3,
        "medium": 1,
        "high": 1,
        "critical": 0
      },
      high_risk_members: ["Michael Rodriguez"],
      declining_performance: ["Michael Rodriguez"]
    },
    role_capacity_analysis: {
      role_utilization: {
        "CISO": 0.85,
        "Security Engineer": 0.95,
        "Compliance Manager": 0.70,
        "IT Auditor": 0.75,
        "Technical Writer": 0.50
      },
      critical_roles: ["Security Engineer"],
      capacity_gaps: []
    },
    weekly_capacity_forecast: includeForecast ? {
      "2025-01-15": {
        utilization_rate: 0.75,
        capacity_shortfall: 0,
        available_capacity: 1.2
      },
      "2025-01-22": {
        utilization_rate: 0.85,
        capacity_shortfall: 0,
        available_capacity: 0.7
      },
      "2025-01-29": {
        utilization_rate: 0.88,
        capacity_shortfall: 0,
        available_capacity: 0.6
      },
      "2025-02-05": {
        utilization_rate: 0.78,
        capacity_shortfall: 0,
        available_capacity: 1.1
      }
    } : {},
    critical_periods: [
      {
        week: "2025-01-29",
        issue: "over_capacity",
        severity: "medium",
        recommendation: "Reassign non-critical tasks or extend timeline"
      }
    ],
    team_heatmap: [
      {
        team_member_id: "user-123",
        name: "Sarah Chen",
        role: "CISO",
        current_workload: 0.85,
        capacity: 1.0,
        utilization_rate: 0.85,
        assigned_gaps: ["GAP-A1B2C3D4", "GAP-M3N4O5P6"],
        assigned_milestones: ["milestone-001", "milestone-004"],
        expertise_areas: ["Governance", "Strategy", "Risk Management"],
        availability_forecast: {
          "2025-01-15": 0.90,
          "2025-01-22": 0.80,
          "2025-01-29": 0.85,
          "2025-02-05": 0.75
        },
        burnout_risk: "medium",
        performance_trend: "stable"
      },
      {
        team_member_id: "user-456",
        name: "Michael Rodriguez",
        role: "Security Engineer",
        current_workload: 0.95,
        capacity: 1.0,
        utilization_rate: 0.95,
        assigned_gaps: ["GAP-E5F6G7H8", "GAP-I9J0K1L2"],
        assigned_milestones: ["milestone-002", "milestone-003"],
        expertise_areas: ["Access Management", "Encryption", "Technical Controls"],
        availability_forecast: {
          "2025-01-15": 0.95,
          "2025-01-22": 0.00,
          "2025-01-29": 0.00,
          "2025-02-05": 0.90
        },
        burnout_risk: "high",
        performance_trend: "declining"
      },
      {
        team_member_id: "user-789",
        name: "Jennifer Park",
        role: "Compliance Manager",
        current_workload: 0.70,
        capacity: 1.0,
        utilization_rate: 0.70,
        assigned_gaps: ["GAP-Q7R8S9T0"],
        assigned_milestones: ["milestone-003"],
        expertise_areas: ["Documentation", "Process Management", "Training"],
        availability_forecast: {
          "2025-01-15": 0.70,
          "2025-01-22": 0.85,
          "2025-01-29": 0.85,
          "2025-02-05": 0.70
        },
        burnout_risk: "low",
        performance_trend: "improving"
      }
    ],
    optimization_recommendations: [
      {
        priority: "high",
        recommendation: "Address 1 over-utilized team members",
        action: "Redistribute workload or extend timeline"
      },
      {
        priority: "medium",
        recommendation: "Leverage 1 under-utilized team members",
        action: "Cross-train for critical skills or accelerate timeline"
      }
    ],
    ai_insights: {
      key_finding: "Team operating at 75% capacity with 1 critical periods identified",
      efficiency_opportunities: [
        "Cross-training Lisa Thompson in technical controls could provide Michael Rodriguez backup",
        "Jennifer Park has available capacity to absorb documentation tasks during Michael's vacation",
        "David Kim's part-time availability is well-utilized but could be increased for sprint periods"
      ],
      risk_alerts: [
        "Michael Rodriguez at 95% utilization with declining performance trend",
        "Week of 2025-01-22 shows capacity constraint due to planned vacation"
      ]
    }
  });

  const getUtilizationColor = (utilization) => {
    if (utilization < 0.6) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (utilization <= 0.85) return 'bg-green-100 text-green-800 border-green-200';
    if (utilization <= 0.95) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const getBurnoutRiskColor = (risk) => {
    switch (risk) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPerformanceTrendIcon = (trend) => {
    switch (trend) {
      case 'improving': return { icon: TrendingUp, color: 'text-green-500' };
      case 'declining': return { icon: TrendingDown, color: 'text-red-500' };
      case 'stable': return { icon: Activity, color: 'text-gray-500' };
      default: return { icon: Activity, color: 'text-gray-500' };
    }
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
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading resource heatmap data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          Failed to load resource heatmap data: {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (!heatmapData) {
    return (
      <Alert className="border-yellow-200 bg-yellow-50">
        <AlertTriangle className="h-4 w-4 text-yellow-600" />
        <AlertDescription className="text-yellow-800">
          No resource heatmap data available for this audit.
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
            <Users className="mr-3 h-6 w-6 text-blue-600" />
            Resource Heatmap Intelligence
          </h2>
          <p className="text-gray-600 mt-1">
            AI-powered team capacity analysis with burnout risk assessment and optimization insights
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={includeForecast}
              onChange={(e) => setIncludeForecast(e.target.checked)}
              className="rounded border-gray-300 focus:ring-purple-500"
            />
            <span>Include Forecast</span>
          </label>
          <Button 
            onClick={fetchHeatmapData}
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Team Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          icon={Users}
          title="Team Size"
          value={heatmapData.team_overview.team_size}
          subtitle={`${heatmapData.team_overview.capacity_status} status`}
          color="from-blue-600 to-blue-700"
        />
        <MetricCard 
          icon={Activity}
          title="Overall Utilization"
          value={`${Math.round(heatmapData.team_overview.overall_utilization * 100)}%`}
          subtitle={`${heatmapData.team_overview.total_workload.toFixed(1)}/${heatmapData.team_overview.total_capacity.toFixed(1)} capacity`}
          color="from-green-600 to-green-700"
        />
        <MetricCard 
          icon={AlertTriangle}
          title="Over-Utilized"
          value={heatmapData.capacity_analysis.over_utilized_count}
          subtitle="Team members at risk"
          color="from-orange-600 to-orange-700"
        />
        <MetricCard 
          icon={CheckCircle}
          title="Available Capacity"
          value={heatmapData.capacity_analysis.available_capacity.toFixed(1)}
          subtitle="Ready for reassignment"
          color="from-purple-600 to-purple-700"
        />
      </div>

      {/* Team Heatmap */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="mr-2 h-5 w-5 text-purple-600" />
            Team Capacity Heatmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {heatmapData.team_heatmap.map((member) => {
              const trendInfo = getPerformanceTrendIcon(member.performance_trend);
              const TrendIcon = trendInfo.icon;
              
              return (
                <div key={member.team_member_id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-gray-100 rounded-full">
                        <User className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{member.name}</div>
                        <div className="text-sm text-gray-500">{member.role}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getUtilizationColor(member.utilization_rate)}>
                        {Math.round(member.utilization_rate * 100)}% Utilized
                      </Badge>
                      <Badge className={getBurnoutRiskColor(member.burnout_risk)}>
                        {member.burnout_risk.toUpperCase()} Risk
                      </Badge>
                      <TrendIcon className={`h-4 w-4 ${trendInfo.color}`} />
                    </div>
                  </div>

                  {/* Utilization Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Capacity Utilization</span>
                      <span>{Math.round(member.utilization_rate * 100)}%</span>
                    </div>
                    <Progress 
                      value={member.utilization_rate * 100} 
                      className={`h-3 ${
                        member.utilization_rate > 0.95 ? 'bg-red-200' :
                        member.utilization_rate > 0.85 ? 'bg-yellow-200' :
                        'bg-green-200'
                      }`}
                    />
                  </div>

                  {/* Assignments */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-2">Assigned Gaps</div>
                      <div className="flex flex-wrap gap-1">
                        {member.assigned_gaps.map((gap, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {gap}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-2">Assigned Milestones</div>
                      <div className="flex flex-wrap gap-1">
                        {member.assigned_milestones.map((milestone, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {milestone}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Expertise Areas */}
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-2">Expertise Areas</div>
                    <div className="flex flex-wrap gap-1">
                      {member.expertise_areas.map((area, idx) => (
                        <Badge key={idx} className="bg-blue-100 text-blue-800 text-xs">
                          {area}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Weekly Forecast */}
                  {includeForecast && member.availability_forecast && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="text-sm font-medium text-gray-700 mb-2">Weekly Availability Forecast</div>
                      <div className="grid grid-cols-4 gap-2">
                        {Object.entries(member.availability_forecast).map(([week, availability]) => (
                          <div key={week} className="text-center p-2 bg-gray-50 rounded">
                            <div className="text-xs text-gray-500">{week.split('-').slice(1).join('/')}</div>
                            <div className={`text-sm font-medium ${
                              availability === 0 ? 'text-red-600' :
                              availability < 0.7 ? 'text-yellow-600' :
                              'text-green-600'
                            }`}>
                              {availability === 0 ? 'OFF' : `${Math.round(availability * 100)}%`}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Role Capacity Analysis */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="mr-2 h-5 w-5 text-purple-600" />
            Role-Based Capacity Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(heatmapData.role_capacity_analysis.role_utilization).map(([role, utilization]) => (
              <div key={role} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <span className="font-medium text-slate-900">{role}</span>
                  {heatmapData.role_capacity_analysis.critical_roles.includes(role) && (
                    <Badge className="bg-red-100 text-red-800">CRITICAL</Badge>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-24">
                    <Progress 
                      value={utilization * 100} 
                      className={`h-2 ${
                        utilization > 0.95 ? 'bg-red-200' :
                        utilization > 0.85 ? 'bg-yellow-200' :
                        'bg-green-200'
                      }`}
                    />
                  </div>
                  <span className="text-sm font-medium w-12 text-right">
                    {Math.round(utilization * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Weekly Capacity Forecast */}
      {includeForecast && Object.keys(heatmapData.weekly_capacity_forecast).length > 0 && (
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="mr-2 h-5 w-5 text-purple-600" />
              Weekly Capacity Forecast
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(heatmapData.weekly_capacity_forecast).map(([week, forecast]) => (
                <div key={week} className="p-4 border border-gray-200 rounded-lg">
                  <div className="text-center mb-3">
                    <div className="text-sm font-medium text-gray-700">{week}</div>
                    <div className={`text-2xl font-bold ${
                      forecast.utilization_rate > 0.95 ? 'text-red-600' :
                      forecast.utilization_rate > 0.85 ? 'text-yellow-600' :
                      'text-green-600'
                    }`}>
                      {Math.round(forecast.utilization_rate * 100)}%
                    </div>
                  </div>
                  <div className="space-y-1 text-xs text-gray-600">
                    <div>Available: {forecast.available_capacity.toFixed(1)}</div>
                    {forecast.capacity_shortfall > 0 && (
                      <div className="text-red-600">Shortfall: {forecast.capacity_shortfall.toFixed(1)}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Critical Periods */}
      {heatmapData.critical_periods.length > 0 && (
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="mr-2 h-5 w-5 text-red-600" />
              Critical Periods Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {heatmapData.critical_periods.map((period, index) => (
                <Alert key={index} className={`${
                  period.severity === 'high' ? 'border-red-200 bg-red-50' :
                  period.severity === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                  'border-blue-200 bg-blue-50'
                }`}>
                  <AlertTriangle className={`h-4 w-4 ${
                    period.severity === 'high' ? 'text-red-600' :
                    period.severity === 'medium' ? 'text-yellow-600' :
                    'text-blue-600'
                  }`} />
                  <AlertDescription className={`${
                    period.severity === 'high' ? 'text-red-800' :
                    period.severity === 'medium' ? 'text-yellow-800' :
                    'text-blue-800'
                  }`}>
                    <strong>Week {period.week}:</strong> {period.issue.replace('_', ' ').toUpperCase()} - {period.recommendation}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center text-purple-800">
            <Brain className="mr-2 h-5 w-5" />
            DAAKYI AI Resource Optimization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Alert className="border-blue-200 bg-blue-50">
              <Zap className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                <strong>Key Finding:</strong> {heatmapData.ai_insights.key_finding}
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-purple-800 mb-3">Efficiency Opportunities</h4>
                <ul className="space-y-2">
                  {heatmapData.ai_insights.efficiency_opportunities.map((opportunity, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm">
                      <TrendingUp className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{opportunity}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-purple-800 mb-3">Risk Alerts</h4>
                <ul className="space-y-2">
                  {heatmapData.ai_insights.risk_alerts.map((alert, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm">
                      <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{alert}</span>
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

export default ResourceHeatmapVisualization;