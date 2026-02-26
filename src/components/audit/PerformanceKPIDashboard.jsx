import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Target,
  Activity,
  Clock,
  Users,
  Shield,
  AlertTriangle,
  CheckCircle,
  Zap,
  Brain,
  Filter
} from 'lucide-react';

const PerformanceKPIDashboard = ({ auditId }) => {
  const [kpiData, setKpiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    if (auditId) {
      fetchKPIData();
    }
  }, [auditId, categoryFilter]);

  const fetchKPIData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const filterParam = categoryFilter ? `?kpi_category=${categoryFilter}` : '';
      const response = await fetch(`${backendUrl}/audit-readiness/${auditId}/performance-kpis${filterParam}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setKpiData(data);
    } catch (error) {
      console.error('Error fetching KPI data:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      setKpiData(getMockKPIData());
    } finally {
      setLoading(false);
    }
  };

  const getMockKPIData = () => ({
    audit_id: auditId,
    kpi_category_filter: categoryFilter,
    kpi_summary: {
      total_kpis: 7,
      performance_distribution: {
        excellent: 2,
        good: 3,
        average: 1,
        poor: 1
      },
      trend_analysis: {
        improving: 5,
        stable: 1,
        declining: 1
      },
      target_achievement: {
        on_target: 2,
        above_target: 2,
        below_target: 3
      },
      overall_health: "good"
    },
    category_performance: {
      velocity: {
        count: 1,
        excellent: 1,
        good: 0,
        average: 0,
        poor: 0
      },
      quality: {
        count: 2,
        excellent: 0,
        good: 2,
        average: 0,
        poor: 0
      },
      resource: {
        count: 2,
        excellent: 1,
        good: 1,
        average: 0,
        poor: 0
      },
      timeline: {
        count: 1,
        excellent: 0,
        good: 1,
        average: 0,
        poor: 0
      },
      risk: {
        count: 1,
        excellent: 0,
        good: 0,
        average: 1,
        poor: 0
      }
    },
    composite_scores: {
      velocity: 120.0,
      quality: 85.75,
      resource: 97.35,
      timeline: 92.0,
      risk: 68.0
    },
    kpi_data: [
      {
        kpi_id: "kpi-001",
        kpi_name: "Gap Closure Velocity",
        kpi_type: "velocity",
        current_value: 0.83,
        target_value: 0.80,
        baseline_value: 1.0,
        trend_direction: "up",
        performance_rating: "excellent",
        measurement_unit: "ratio",
        calculation_method: "actual_days / planned_days (lower is better)",
        historical_values: [
          {"date": "2025-01-01", "value": 1.0},
          {"date": "2025-01-08", "value": 0.95},
          {"date": "2025-01-15", "value": 0.87},
          {"date": "2025-01-22", "value": 0.83}
        ]
      },
      {
        kpi_id: "kpi-002",
        kpi_name: "Evidence Quality Score",
        kpi_type: "quality",
        current_value: 87.3,
        target_value: 90.0,
        baseline_value: 75.0,
        trend_direction: "up",
        performance_rating: "good",
        measurement_unit: "percentage",
        calculation_method: "weighted_average(ai_confidence, completeness, relevance)",
        historical_values: [
          {"date": "2025-01-01", "value": 75.0},
          {"date": "2025-01-08", "value": 79.2},
          {"date": "2025-01-15", "value": 84.1},
          {"date": "2025-01-22", "value": 87.3}
        ]
      },
      {
        kpi_id: "kpi-003",
        kpi_name: "Team Utilization Rate",
        kpi_type: "resource",
        current_value: 78.5,
        target_value: 80.0,
        baseline_value: 65.0,
        trend_direction: "up",
        performance_rating: "good",
        measurement_unit: "percentage",
        calculation_method: "total_workload / total_capacity * 100",
        historical_values: [
          {"date": "2025-01-01", "value": 65.0},
          {"date": "2025-01-08", "value": 71.2},
          {"date": "2025-01-15", "value": 75.8},
          {"date": "2025-01-22", "value": 78.5}
        ]
      }
    ],
    target_achievement_details: {
      on_target_kpis: ["Team Utilization Rate", "Timeline Adherence"],
      above_target_kpis: ["Gap Closure Velocity", "Budget Variance"],
      below_target_kpis: ["Evidence Quality Score", "Risk Mitigation Rate", "Stakeholder Engagement Score"]
    },
    performance_insights: {
      best_performing_category: "velocity",
      needs_attention_category: "risk",
      trending_positively: ["Gap Closure Velocity", "Evidence Quality Score", "Team Utilization Rate"],
      attention_required: ["Risk Mitigation Rate"]
    },
    ai_insights: {
      key_finding: "Performance health: 5/7 KPIs meeting or exceeding expectations",
      trending_positively: ["Gap Closure Velocity", "Evidence Quality Score", "Team Utilization Rate"],
      attention_required: ["Risk Mitigation Rate"],
      recommendations: [
        "Focus on improving 3 below-target KPIs: Evidence Quality Score, Risk Mitigation Rate, Stakeholder Engagement Score",
        "Leverage success in velocity category as best practice model",
        "Continue momentum on improving KPIs while maintaining strong performers"
      ]
    }
  });

  const getPerformanceColor = (rating) => {
    switch (rating) {
      case 'excellent': return 'bg-green-100 text-green-800 border-green-200';
      case 'good': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'average': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'poor': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return { icon: TrendingUp, color: 'text-green-500' };
      case 'down': return { icon: TrendingDown, color: 'text-red-500' };
      case 'stable': return { icon: Activity, color: 'text-gray-500' };
      default: return { icon: Activity, color: 'text-gray-500' };
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'velocity': return Clock;
      case 'quality': return CheckCircle;
      case 'resource': return Users;
      case 'timeline': return Target;
      case 'risk': return Shield;
      default: return BarChart3;
    }
  };

  const getTargetStatus = (current, target, measurement_unit) => {
    if (measurement_unit === "ratio") {
      // For ratio metrics like velocity, lower is better
      return current <= target ? 'on_target' : 'below_target';
    } else {
      // For most metrics, higher is better
      const difference = Math.abs(current - target) / target;
      if (difference <= 0.05) return 'on_target';
      return current >= target ? 'above_target' : 'below_target';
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
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading performance KPI data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          Failed to load performance KPI data: {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (!kpiData) {
    return (
      <Alert className="border-yellow-200 bg-yellow-50">
        <AlertTriangle className="h-4 w-4 text-yellow-600" />
        <AlertDescription className="text-yellow-800">
          No performance KPI data available for this audit.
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
            <BarChart3 className="mr-3 h-6 w-6 text-green-600" />
            Performance KPI Intelligence
          </h2>
          <p className="text-gray-600 mt-1">
            AI-powered comprehensive performance analysis across velocity, quality, resource, timeline, and risk metrics
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            aria-label="Filter by KPI category"
          >
            <option value="">All Categories</option>
            <option value="velocity">Velocity</option>
            <option value="quality">Quality</option>
            <option value="resource">Resource</option>
            <option value="timeline">Timeline</option>
            <option value="risk">Risk</option>
          </select>
          <Button 
            onClick={fetchKPIData}
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          icon={BarChart3}
          title="Total KPIs"
          value={kpiData.kpi_summary.total_kpis}
          subtitle={`${kpiData.kpi_summary.performance_distribution.excellent + kpiData.kpi_summary.performance_distribution.good} performing well`}
          color="from-blue-600 to-blue-700"
        />
        <MetricCard 
          icon={TrendingUp}
          title="Improving Trends"
          value={kpiData.kpi_summary.trend_analysis.improving}
          subtitle={`${kpiData.kpi_summary.trend_analysis.declining} declining`}
          color="from-green-600 to-green-700"
        />
        <MetricCard 
          icon={Target}
          title="On Target"
          value={kpiData.kpi_summary.target_achievement.on_target}
          subtitle={`${kpiData.kpi_summary.target_achievement.above_target} above target`}
          color="from-orange-600 to-orange-700"
        />
        <MetricCard 
          icon={CheckCircle}
          title="Overall Health"
          value={kpiData.kpi_summary.overall_health.toUpperCase()}
          subtitle="Performance status"
          color="from-purple-600 to-purple-700"
        />
      </div>

      {/* Performance Distribution */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="mr-2 h-5 w-5 text-purple-600" />
            Performance Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {Object.entries(kpiData.kpi_summary.performance_distribution).map(([rating, count]) => (
              <div key={rating} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-slate-900">{count}</div>
                <div className="text-sm capitalize text-gray-600">{rating}</div>
                <div className="w-full mt-2">
                  <Progress 
                    value={(count / kpiData.kpi_summary.total_kpis) * 100} 
                    className="h-2"
                  />
                </div>
              </div>
            ))}
          </div>
          
          {/* Trend Analysis */}
          <div className="pt-4 border-t">
            <h4 className="font-medium text-gray-900 mb-3">Trend Analysis</h4>
            <div className="flex space-x-6">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-sm text-gray-600">
                  {kpiData.kpi_summary.trend_analysis.improving} Improving
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Activity className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  {kpiData.kpi_summary.trend_analysis.stable} Stable
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <TrendingDown className="h-4 w-4 text-red-500" />
                <span className="text-sm text-gray-600">
                  {kpiData.kpi_summary.trend_analysis.declining} Declining
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Performance */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5 text-purple-600" />
            Category Performance Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(kpiData.category_performance).map(([category, performance]) => {
              const CategoryIcon = getCategoryIcon(category);
              const compositeScore = kpiData.composite_scores[category] || 0;
              
              return (
                <div key={category} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <CategoryIcon className="h-5 w-5 text-purple-600" />
                      <span className="font-medium capitalize text-slate-900">{category}</span>
                    </div>
                    <Badge className="text-xs">
                      {performance.count} KPI{performance.count !== 1 ? 's' : ''}
                    </Badge>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-2xl font-bold text-slate-900">
                      {compositeScore.toFixed(1)}
                    </div>
                    <div className="text-sm text-gray-500">Composite Score</div>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-1 text-xs">
                    <div className="text-center">
                      <div className="font-medium text-green-600">{performance.excellent}</div>
                      <div className="text-gray-500">Exc</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-blue-600">{performance.good}</div>
                      <div className="text-gray-500">Good</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-yellow-600">{performance.average}</div>
                      <div className="text-gray-500">Avg</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-red-600">{performance.poor}</div>
                      <div className="text-gray-500">Poor</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Individual KPIs */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="mr-2 h-5 w-5 text-purple-600" />
            Individual KPI Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {kpiData.kpi_data.map((kpi) => {
              const trendInfo = getTrendIcon(kpi.trend_direction);
              const TrendIcon = trendInfo.icon;
              const targetStatus = getTargetStatus(kpi.current_value, kpi.target_value, kpi.measurement_unit);
              
              return (
                <div key={kpi.kpi_id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="font-medium text-slate-900">{kpi.kpi_name}</div>
                      <Badge className={getPerformanceColor(kpi.performance_rating)}>
                        {kpi.performance_rating.toUpperCase()}
                      </Badge>
                      <Badge className="capitalize text-xs">{kpi.kpi_type}</Badge>
                    </div>
                    <div className="flex items-center space-x-2">
                      <TrendIcon className={`h-4 w-4 ${trendInfo.color}`} />
                      <Badge className={`${
                        targetStatus === 'on_target' ? 'bg-green-100 text-green-800' :
                        targetStatus === 'above_target' ? 'bg-blue-100 text-blue-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {targetStatus.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {kpi.measurement_unit === 'percentage' ? `${kpi.current_value}%` : 
                         kpi.measurement_unit === 'ratio' ? kpi.current_value.toFixed(3) :
                         kpi.current_value}
                      </div>
                      <div className="text-sm text-blue-800">Current Value</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {kpi.measurement_unit === 'percentage' ? `${kpi.target_value}%` : 
                         kpi.measurement_unit === 'ratio' ? kpi.target_value.toFixed(3) :
                         kpi.target_value}
                      </div>
                      <div className="text-sm text-green-800">Target Value</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-gray-600">
                        {kpi.measurement_unit === 'percentage' ? `${kpi.baseline_value}%` : 
                         kpi.measurement_unit === 'ratio' ? kpi.baseline_value.toFixed(3) :
                         kpi.baseline_value}
                      </div>
                      <div className="text-sm text-gray-800">Baseline</div>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 mb-2">
                    Calculation: {kpi.calculation_method}
                  </div>

                  {/* Historical Trend */}
                  <div className="mt-4">
                    <div className="text-sm font-medium text-gray-700 mb-2">Historical Trend</div>
                    <div className="flex space-x-2 overflow-x-auto">
                      {kpi.historical_values.map((point, idx) => (
                        <div key={idx} className="flex-shrink-0 text-center p-2 bg-gray-50 rounded text-xs">
                          <div>{point.date.split('-').slice(1).join('/')}</div>
                          <div className="font-medium">
                            {kpi.measurement_unit === 'percentage' ? `${point.value}%` : 
                             kpi.measurement_unit === 'ratio' ? point.value.toFixed(3) :
                             point.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Target Achievement Summary */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="mr-2 h-5 w-5 text-purple-600" />
            Target Achievement Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-medium text-green-800 mb-3 flex items-center">
                <CheckCircle className="h-4 w-4 mr-1" />
                On Target ({kpiData.target_achievement_details.on_target_kpis.length})
              </h4>
              <ul className="space-y-1">
                {kpiData.target_achievement_details.on_target_kpis.map((kpi, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    {kpi}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-blue-800 mb-3 flex items-center">
                <TrendingUp className="h-4 w-4 mr-1" />
                Above Target ({kpiData.target_achievement_details.above_target_kpis.length})
              </h4>
              <ul className="space-y-1">
                {kpiData.target_achievement_details.above_target_kpis.map((kpi, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    {kpi}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-red-800 mb-3 flex items-center">
                <AlertTriangle className="h-4 w-4 mr-1" />
                Below Target ({kpiData.target_achievement_details.below_target_kpis.length})
              </h4>
              <ul className="space-y-1">
                {kpiData.target_achievement_details.below_target_kpis.map((kpi, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-center">
                    <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                    {kpi}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center text-purple-800">
            <Brain className="mr-2 h-5 w-5" />
            DAAKYI AI Performance Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Alert className="border-blue-200 bg-blue-50">
              <Zap className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                <strong>Key Finding:</strong> {kpiData.ai_insights.key_finding}
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-purple-800 mb-3">Trending Positively</h4>
                <ul className="space-y-2">
                  {kpiData.ai_insights.trending_positively.map((kpi, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm">
                      <TrendingUp className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{kpi}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-purple-800 mb-3">Requires Attention</h4>
                <ul className="space-y-2">
                  {kpiData.ai_insights.attention_required.map((kpi, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm">
                      <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{kpi}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium text-purple-800 mb-3">Strategic Recommendations</h4>
              <ul className="space-y-2">
                {kpiData.ai_insights.recommendations.map((recommendation, index) => (
                  <li key={index} className="flex items-start space-x-2 text-sm">
                    <Target className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{recommendation}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PerformanceKPIDashboard;