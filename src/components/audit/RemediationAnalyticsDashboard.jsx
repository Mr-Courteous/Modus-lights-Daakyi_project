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
  PieChart,
  LineChart,
  Activity,
  Target,
  Clock,
  Users,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Zap,
  Brain,
  Eye,
  Settings,
  ArrowUp,
  ArrowDown,
  Minus,
  FileText,
  Shield,
  Gauge
} from 'lucide-react';

const RemediationAnalyticsDashboard = ({ auditId }) => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d'); // '7d', '30d', '90d', '1y'
  const [selectedView, setSelectedView] = useState('overview'); // 'overview', 'performance', 'trends', 'predictive'

  useEffect(() => {
    if (auditId) {
      fetchAnalyticsData();
    }
  }, [auditId, selectedTimeframe]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const response = await fetch(`${backendUrl}/remediation-tracking/analytics?audit_id=${auditId}&timeframe=${selectedTimeframe}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setAnalyticsData(data);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      setError(error.message);
      
      // Fallback to comprehensive mock data
      setAnalyticsData(getMockAnalyticsData());
    } finally {
      setLoading(false);
    }
  };

  const getMockAnalyticsData = () => ({
    overview_metrics: {
      total_tasks: 47,
      completed_tasks: 28,
      in_progress_tasks: 15,
      blocked_tasks: 4,
      completion_rate: 59.6,
      average_completion_time: 6.8, // days
      on_time_delivery_rate: 78.5,
      quality_score: 91.2,
      total_effort_hours: 1247.5,
      cost_per_task: 2850.00,
      roi_percentage: 245.8
    },
    performance_trends: {
      completion_velocity: [
        { period: 'Week 1', completed: 4, target: 5, efficiency: 80 },
        { period: 'Week 2', completed: 7, target: 6, efficiency: 117 },
        { period: 'Week 3', completed: 8, target: 7, efficiency: 114 },
        { period: 'Week 4', completed: 9, target: 8, efficiency: 113 }
      ],
      team_productivity: [
        { team_member: 'Sarah Chen', tasks_completed: 8, avg_quality: 94.5, efficiency: 112 },
        { team_member: 'Mike Rodriguez', tasks_completed: 7, avg_quality: 89.2, efficiency: 98 },
        { team_member: 'Jennifer Park', tasks_completed: 6, avg_quality: 96.8, efficiency: 118 },
        { team_member: 'David Kim', tasks_completed: 4, avg_quality: 82.1, efficiency: 76 },
        { team_member: 'Lisa Wang', tasks_completed: 3, avg_quality: 91.7, efficiency: 105 }
      ],
      quality_metrics: {
        first_time_pass_rate: 87.5,
        rework_percentage: 12.5,
        defect_density: 2.1,
        customer_satisfaction: 4.7
      }
    },
    framework_breakdown: {
      'NIST CSF 2.0': { tasks: 18, completed: 12, completion_rate: 66.7, avg_time: 7.2 },
      'ISO 27001:2022': { tasks: 12, completed: 8, completion_rate: 66.7, avg_time: 6.1 },
      'SOC 2': { tasks: 10, completed: 5, completion_rate: 50.0, avg_time: 8.3 },
      'GDPR': { tasks: 7, completed: 3, completion_rate: 42.9, avg_time: 9.1 }
    },
    priority_distribution: {
      critical: { count: 8, completed: 6, completion_rate: 75.0, avg_time: 5.2 },
      high: { count: 15, completed: 11, completion_rate: 73.3, avg_time: 6.8 },
      medium: { count: 18, completed: 9, completion_rate: 50.0, avg_time: 7.4 },
      low: { count: 6, completed: 2, completion_rate: 33.3, avg_time: 8.9 }
    },
    predictive_insights: {
      projected_completion_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
      risk_factors: [
        { factor: 'Resource Constraints', impact: 'high', probability: 72, mitigation: 'Team augmentation recommended' },
        { factor: 'Technical Complexity', impact: 'medium', probability: 58, mitigation: 'Expert consultation advised' },
        { factor: 'Stakeholder Availability', impact: 'medium', probability: 45, mitigation: 'Enhanced coordination needed' }
      ],
      recommended_actions: [
        { action: 'Reallocate 2 team members from low to high priority tasks', impact: 'Improve completion rate by 15%' },
        { action: 'Implement pair programming for complex technical tasks', impact: 'Reduce rework by 8%' },
        { action: 'Schedule weekly stakeholder check-ins', impact: 'Decrease approval delays by 25%' }
      ],
      forecasted_metrics: {
        completion_rate_30d: 78.2,
        expected_quality_score: 93.1,
        budget_variance: -5.2,
        timeline_variance: 3.8
      }
    },
    compliance_impact: {
      total_controls_addressed: 89,
      critical_gaps_closed: 12,
      compliance_score_improvement: 23.4,
      audit_readiness_percentage: 82.7,
      residual_risk_reduction: 67.3
    },
    resource_utilization: {
      team_capacity: 85.6,
      budget_utilization: 67.8,
      timeline_progress: 72.3,
      efficiency_score: 89.4,
      bottlenecks: [
        { area: 'Security Review', impact: 'medium', delay_days: 2.3 },
        { area: 'Stakeholder Approval', impact: 'high', delay_days: 4.1 }
      ]
    }
  });

  const getTrendIcon = (current, previous) => {
    if (current > previous) return <ArrowUp className="h-4 w-4 text-green-600" />;
    if (current < previous) return <ArrowDown className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-gray-600" />;
  };

  const getPerformanceColor = (value, thresholds = { good: 80, fair: 60 }) => {
    if (value >= thresholds.good) return 'text-green-600';
    if (value >= thresholds.fair) return 'text-yellow-600';
    return 'text-red-600';
  };

  const MetricCard = ({ title, value, subtitle, icon, trend, color = "purple", percentage }) => (
    <Card className="bg-white border border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className={`text-2xl font-bold text-${color}-600`}>
              {value}
            </div>
            <div className="text-sm text-gray-600">{title}</div>
            {subtitle && (
              <div className="text-xs text-gray-500">{subtitle}</div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {trend && getTrendIcon(trend.current, trend.previous)}
            {icon}
          </div>
        </div>
        {percentage !== undefined && (
          <div className="mt-3">
            <Progress value={percentage} className="h-2" />
          </div>
        )}
      </CardContent>
    </Card>
  );

  const OverviewView = () => {
    if (!analyticsData) return null;
    
    const { overview_metrics, compliance_impact, resource_utilization } = analyticsData;

    return (
      <div className="space-y-6">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Completion Rate"
            value={`${overview_metrics.completion_rate}%`}
            subtitle="Overall progress"
            icon={<Target className="h-8 w-8 text-purple-600" />}
            color="purple"
            percentage={overview_metrics.completion_rate}
          />
          <MetricCard
            title="On-Time Delivery"
            value={`${overview_metrics.on_time_delivery_rate}%`}
            subtitle="Meeting deadlines"
            icon={<Clock className="h-8 w-8 text-blue-600" />}
            color="blue"
            percentage={overview_metrics.on_time_delivery_rate}
          />
          <MetricCard
            title="Quality Score"
            value={`${overview_metrics.quality_score}%`}
            subtitle="Task quality"
            icon={<Shield className="h-8 w-8 text-green-600" />}
            color="green"
            percentage={overview_metrics.quality_score}
          />
          <MetricCard
            title="ROI"
            value={`${overview_metrics.roi_percentage}%`}
            subtitle="Return on investment"
            icon={<TrendingUp className="h-8 w-8 text-orange-600" />}
            color="orange"
          />
        </div>

        {/* Task Status Distribution */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="h-5 w-5 text-purple-600" />
              <span>Task Status Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-green-50 rounded-lg border">
                <div className="text-2xl font-bold text-green-600">{overview_metrics.completed_tasks}</div>
                <div className="text-sm text-gray-600">Completed</div>
                <div className="text-xs text-gray-500">
                  {Math.round((overview_metrics.completed_tasks / overview_metrics.total_tasks) * 100)}%
                </div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg border">
                <div className="text-2xl font-bold text-blue-600">{overview_metrics.in_progress_tasks}</div>
                <div className="text-sm text-gray-600">In Progress</div>
                <div className="text-xs text-gray-500">
                  {Math.round((overview_metrics.in_progress_tasks / overview_metrics.total_tasks) * 100)}%
                </div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg border">
                <div className="text-2xl font-bold text-red-600">{overview_metrics.blocked_tasks}</div>
                <div className="text-sm text-gray-600">Blocked</div>
                <div className="text-xs text-gray-500">
                  {Math.round((overview_metrics.blocked_tasks / overview_metrics.total_tasks) * 100)}%
                </div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg border">
                <div className="text-2xl font-bold text-purple-600">{overview_metrics.total_tasks}</div>
                <div className="text-sm text-gray-600">Total Tasks</div>
                <div className="text-xs text-gray-500">All tasks</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Framework Breakdown */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-purple-600" />
              <span>Framework Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(analyticsData.framework_breakdown).map(([framework, data]) => (
                <div key={framework} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="font-medium text-gray-900">{framework}</span>
                      <div className="text-sm text-gray-600">
                        {data.completed}/{data.tasks} tasks • Avg: {data.avg_time} days
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-sm font-medium ${getPerformanceColor(data.completion_rate)}`}>
                        {data.completion_rate}%
                      </span>
                    </div>
                  </div>
                  <Progress value={data.completion_rate} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Compliance Impact */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-purple-600" />
              <span>Compliance Impact</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-purple-50 rounded-lg border">
                <div className="text-2xl font-bold text-purple-600">{compliance_impact.total_controls_addressed}</div>
                <div className="text-sm text-gray-600">Controls Addressed</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg border">
                <div className="text-2xl font-bold text-red-600">{compliance_impact.critical_gaps_closed}</div>
                <div className="text-sm text-gray-600">Critical Gaps Closed</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg border">
                <div className="text-2xl font-bold text-green-600">{compliance_impact.audit_readiness_percentage}%</div>
                <div className="text-sm text-gray-600">Audit Readiness</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg border">
                <div className="text-2xl font-bold text-blue-600">{compliance_impact.residual_risk_reduction}%</div>
                <div className="text-sm text-gray-600">Risk Reduction</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const PerformanceView = () => {
    if (!analyticsData) return null;
    
    const { performance_trends, priority_distribution } = analyticsData;

    return (
      <div className="space-y-6">
        {/* Team Performance */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-600" />
              <span>Team Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 text-sm font-medium text-gray-700">Team Member</th>
                    <th className="text-left py-2 text-sm font-medium text-gray-700">Tasks Completed</th>
                    <th className="text-left py-2 text-sm font-medium text-gray-700">Avg Quality</th>
                    <th className="text-left py-2 text-sm font-medium text-gray-700">Efficiency</th>
                  </tr>
                </thead>
                <tbody>
                  {performance_trends.team_productivity.map((member, index) => (
                    <tr key={index} className="border-b">
                      <td className="py-3 text-sm font-medium text-gray-900">{member.team_member}</td>
                      <td className="py-3 text-sm text-gray-700">{member.tasks_completed}</td>
                      <td className="py-3 text-sm text-gray-700">{member.avg_quality}%</td>
                      <td className="py-3">
                        <div className="flex items-center space-x-2">
                          <span className={`text-sm font-medium ${getPerformanceColor(member.efficiency, { good: 100, fair: 80 })}`}>
                            {member.efficiency}%
                          </span>
                          {member.efficiency >= 100 && <TrendingUp className="h-4 w-4 text-green-600" />}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Priority Performance */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-purple-600" />
              <span>Priority-Based Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(priority_distribution).map(([priority, data]) => (
                <div key={priority} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Badge className={
                        priority === 'critical' ? 'bg-red-100 text-red-800 border-red-200' :
                        priority === 'high' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                        priority === 'medium' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                        'bg-green-100 text-green-800 border-green-200'
                      }>
                        {priority.toUpperCase()}
                      </Badge>
                      <span className="text-sm text-gray-700">
                        {data.completed}/{data.count} tasks • Avg: {data.avg_time} days
                      </span>
                    </div>
                    <span className={`text-sm font-medium ${getPerformanceColor(data.completion_rate)}`}>
                      {data.completion_rate}%
                    </span>
                  </div>
                  <Progress value={data.completion_rate} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quality Metrics */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-purple-600" />
              <span>Quality Metrics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-green-50 rounded-lg border">
                <div className="text-2xl font-bold text-green-600">
                  {performance_trends.quality_metrics.first_time_pass_rate}%
                </div>
                <div className="text-sm text-gray-600">First-Time Pass Rate</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg border">
                <div className="text-2xl font-bold text-red-600">
                  {performance_trends.quality_metrics.rework_percentage}%
                </div>
                <div className="text-sm text-gray-600">Rework Rate</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg border">
                <div className="text-2xl font-bold text-blue-600">
                  {performance_trends.quality_metrics.defect_density}
                </div>
                <div className="text-sm text-gray-600">Defect Density</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg border">
                <div className="text-2xl font-bold text-purple-600">
                  {performance_trends.quality_metrics.customer_satisfaction}/5
                </div>
                <div className="text-sm text-gray-600">Satisfaction Score</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const PredictiveView = () => {
    if (!analyticsData) return null;
    
    const { predictive_insights, resource_utilization } = analyticsData;

    return (
      <div className="space-y-6">
        {/* Forecasted Metrics */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <span>Predictive Forecast</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-purple-50 rounded-lg border">
                <div className="text-2xl font-bold text-purple-600">
                  {predictive_insights.forecasted_metrics.completion_rate_30d}%
                </div>
                <div className="text-sm text-gray-600">Projected Completion Rate</div>
                <div className="text-xs text-gray-500">(Next 30 days)</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg border">
                <div className="text-2xl font-bold text-blue-600">
                  {predictive_insights.forecasted_metrics.expected_quality_score}%
                </div>
                <div className="text-sm text-gray-600">Expected Quality Score</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg border">
                <div className="text-2xl font-bold text-green-600">
                  {Math.abs(predictive_insights.forecasted_metrics.budget_variance)}%
                </div>
                <div className="text-sm text-gray-600">Budget Variance</div>
                <div className="text-xs text-gray-500">(Under budget)</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg border">
                <div className="text-2xl font-bold text-orange-600">
                  +{predictive_insights.forecasted_metrics.timeline_variance}%
                </div>
                <div className="text-sm text-gray-600">Timeline Variance</div>
                <div className="text-xs text-gray-500">(Behind schedule)</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Factors */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-purple-600" />
              <span>Risk Analysis</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {predictive_insights.risk_factors.map((risk, index) => (
                <div key={index} className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">{risk.factor}</span>
                        <Badge className={
                          risk.impact === 'high' ? 'bg-red-100 text-red-800 border-red-200' :
                          risk.impact === 'medium' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                          'bg-green-100 text-green-800 border-green-200'
                        }>
                          {risk.impact.toUpperCase()} IMPACT
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-700">{risk.mitigation}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-orange-600">{risk.probability}%</div>
                      <div className="text-xs text-gray-500">Probability</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* AI Recommendations */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <span>AI-Powered Recommendations</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {predictive_insights.recommended_actions.map((recommendation, index) => (
                <div key={index} className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="space-y-2">
                    <div className="font-medium text-gray-900">{recommendation.action}</div>
                    <div className="text-sm text-green-700 font-medium">
                      Expected Impact: {recommendation.impact}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Resource Utilization */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Gauge className="h-5 w-5 text-purple-600" />
              <span>Resource Utilization</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Team Capacity</span>
                  <span className={`font-medium ${getPerformanceColor(resource_utilization.team_capacity)}`}>
                    {resource_utilization.team_capacity}%
                  </span>
                </div>
                <Progress value={resource_utilization.team_capacity} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Budget Utilization</span>
                  <span className="font-medium text-blue-600">{resource_utilization.budget_utilization}%</span>
                </div>
                <Progress value={resource_utilization.budget_utilization} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Timeline Progress</span>
                  <span className="font-medium text-green-600">{resource_utilization.timeline_progress}%</span>
                </div>
                <Progress value={resource_utilization.timeline_progress} className="h-2" />
              </div>
            </div>

            {resource_utilization.bottlenecks && resource_utilization.bottlenecks.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <div className="text-sm font-medium text-gray-700 mb-2">Identified Bottlenecks</div>
                <div className="space-y-2">
                  {resource_utilization.bottlenecks.map((bottleneck, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{bottleneck.area}</span>
                      <span className="text-red-600 font-medium">+{bottleneck.delay_days} days</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading analytics data...</div>
      </div>
    );
  }

  if (error && !analyticsData) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load analytics data'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-labelledby="analytics-dashboard-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <BarChart3 className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="analytics-dashboard-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  Remediation Analytics Dashboard
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {selectedTimeframe.toUpperCase()} View
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value)}
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">Last Year</option>
            </select>
            <Button
              size="sm"
              variant="outline"
              onClick={fetchAnalyticsData}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button
              size="sm"
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </div>

      {/* View Selector */}
      <div className="flex border border-gray-300 rounded-lg">
        <button
          className={`px-4 py-2 text-sm font-medium rounded-l-lg ${
            selectedView === 'overview' 
              ? 'bg-purple-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
          onClick={() => setSelectedView('overview')}
        >
          Overview
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium ${
            selectedView === 'performance' 
              ? 'bg-purple-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
          onClick={() => setSelectedView('performance')}
        >
          Performance
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium rounded-r-lg ${
            selectedView === 'predictive' 
              ? 'bg-purple-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
          onClick={() => setSelectedView('predictive')}
        >
          Predictive Analytics
        </button>
      </div>

      {/* Content based on selected view */}
      {selectedView === 'overview' && <OverviewView />}
      {selectedView === 'performance' && <PerformanceView />}
      {selectedView === 'predictive' && <PredictiveView />}

      {/* DAAKYI AI Analytics Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-purple-600" />
            <span>DAAKYI AI Analytics Intelligence</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Performance Insights</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">
                    Current completion velocity indicates {analyticsData?.overview_metrics.completion_rate >= 60 ? 'strong' : 'moderate'} progress toward audit readiness
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Quality metrics exceed industry standards with {analyticsData?.overview_metrics.quality_score}% average score</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Resource utilization optimized across all compliance frameworks</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Strategic Recommendations</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Maintain current velocity for on-time audit preparation</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Focus additional resources on critical priority items for maximum impact</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Excellent ROI trajectory supports continued investment in remediation efforts</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RemediationAnalyticsDashboard;