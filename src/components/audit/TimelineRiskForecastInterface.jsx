import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  AlertTriangle,
  Clock,
  TrendingUp,
  Target,
  Users,
  Shield,
  BarChart3,
  Activity,
  Zap,
  Brain,
  Calendar,
  CheckCircle
} from 'lucide-react';

const TimelineRiskForecastInterface = ({ auditId }) => {
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [forecastHorizon, setForecastHorizon] = useState(45);

  useEffect(() => {
    if (auditId) {
      fetchRiskForecastData();
    }
  }, [auditId, forecastHorizon]);

  const fetchRiskForecastData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const response = await fetch(`${backendUrl}/audit-readiness/${auditId}/timeline-risk-forecast?forecast_horizon_days=${forecastHorizon}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setRiskData(data);
    } catch (error) {
      console.error('Error fetching timeline risk forecast data:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      setRiskData(getMockRiskData());
    } finally {
      setLoading(false);
    }
  };

  const getMockRiskData = () => ({
    audit_id: auditId,
    forecast_horizon_days: forecastHorizon,
    baseline_timeline: 45,
    risk_summary: {
      total_risk_factors: 5,
      critical_risks: 2,
      high_probability_risks: 2,
      high_impact_risks: 2,
      total_risk_exposure_days: 8.75,
      risk_mitigation_coverage: 0.4,
      overall_risk_level: "medium",
      probability_of_delay: 0.15,
      expected_delay_days: 5
    },
    scenario_analysis: {
      optimistic: {
        timeline_days: 48,
        probability: 0.90,
        assumptions: "All mitigation strategies successful, no new risks emerge"
      },
      realistic: {
        timeline_days: 50,
        probability: 0.70,
        assumptions: "60% of identified risks materialize with average impact"
      },
      pessimistic: {
        timeline_days: 54,
        probability: 0.10,
        assumptions: "All identified risks materialize with maximum impact"
      }
    },
    monte_carlo_simulation: {
      iterations: 100,
      success_probability: 0.85,
      confidence_interval: "75.0% probability within 7-day buffer",
      risk_distribution: {
        mean_timeline: 49.8,
        median_timeline: 49.0,
        p90_timeline: 53.2
      }
    },
    risk_factors: [
      {
        risk_id: "risk-001",
        risk_type: "dependency",
        risk_description: "Board approval meeting scheduled during CEO travel period",
        probability: 0.75,
        impact_score: 0.85,
        timeline_impact_days: 7,
        mitigation_strategies: [
          "Schedule emergency board meeting via video conference",
          "Delegate approval authority to COO",
          "Prepare comprehensive pre-read materials"
        ],
        current_status: "identified",
        owner: "user-123"
      },
      {
        risk_id: "risk-002",
        risk_type: "resource",
        risk_description: "Key security engineer on planned vacation during critical phase",
        probability: 0.95,
        impact_score: 0.60,
        timeline_impact_days: 5,
        mitigation_strategies: [
          "Cross-train backup security engineer",
          "Document all critical procedures",
          "Adjust timeline to accommodate vacation"
        ],
        current_status: "mitigating",
        owner: "user-456"
      }
    ],
    mitigation_priorities: [
      {
        risk_factor: "Board approval meeting scheduled during CEO travel period",
        risk_id: "risk-001",
        impact_score: 0.85,
        probability: 0.75,
        priority: "critical",
        action_required: "immediate",
        owner: "user-123"
      },
      {
        risk_factor: "Key security engineer on planned vacation during critical phase",
        risk_id: "risk-002",
        impact_score: 0.60,
        probability: 0.95,
        priority: "high",
        action_required: "within_week",
        owner: "user-456"
      }
    ],
    ai_insights: {
      key_finding: "Timeline at risk: 85% probability of meeting original timeline",
      critical_risks: [
        "Board approval meeting scheduled during CEO travel period",
        "Key security engineer on planned vacation during critical phase"
      ],
      recommendations: [
        "Focus immediate attention on 2 critical risks",
        "Implement daily risk monitoring for dependency and external risks",
        "Consider timeline buffer of 5 days for realistic planning"
      ]
    }
  });

  const getRiskLevelColor = (level) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRiskTypeIcon = (type) => {
    switch (type) {
      case 'dependency': return Calendar;
      case 'resource': return Users;
      case 'complexity': return BarChart3;
      case 'external': return Shield;
      case 'technical': return Activity;
      default: return AlertTriangle;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'identified': return 'bg-red-100 text-red-800';
      case 'mitigating': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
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
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading timeline risk forecast data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          Failed to load timeline risk forecast data: {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (!riskData) {
    return (
      <Alert className="border-yellow-200 bg-yellow-50">
        <AlertTriangle className="h-4 w-4 text-yellow-600" />
        <AlertDescription className="text-yellow-800">
          No timeline risk forecast data available for this audit.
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
            <AlertTriangle className="mr-3 h-6 w-6 text-orange-600" />
            Timeline Risk Forecast Intelligence
          </h2>
          <p className="text-gray-600 mt-1">
            AI-powered Monte Carlo simulation and scenario planning for timeline risk management
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={forecastHorizon}
            onChange={(e) => setForecastHorizon(parseInt(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            aria-label="Select forecast horizon"
          >
            <option value={30}>30 Days</option>
            <option value={45}>45 Days</option>
            <option value={60}>60 Days</option>
            <option value={90}>90 Days</option>
          </select>
          <Button 
            onClick={fetchRiskForecastData}
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Risk Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          icon={AlertTriangle}
          title="Total Risk Factors"
          value={riskData.risk_summary.total_risk_factors}
          subtitle={`${riskData.risk_summary.critical_risks} critical`}
          color="from-red-600 to-red-700"
        />
        <MetricCard 
          icon={Clock}
          title="Expected Delay"
          value={`${riskData.risk_summary.expected_delay_days} days`}
          subtitle={`${Math.round(riskData.risk_summary.probability_of_delay * 100)}% probability`}
          color="from-orange-600 to-orange-700"
        />
        <MetricCard 
          icon={Shield}
          title="Mitigation Coverage"
          value={`${Math.round(riskData.risk_summary.risk_mitigation_coverage * 100)}%`}
          subtitle="Risks being addressed"
          color="from-blue-600 to-blue-700"
        />
        <MetricCard 
          icon={Target}
          title="Risk Level"
          value={riskData.risk_summary.overall_risk_level.toUpperCase()}
          subtitle={`${riskData.risk_summary.total_risk_exposure_days.toFixed(1)} days exposure`}
          color="from-purple-600 to-purple-700"
        />
      </div>

      {/* Scenario Analysis */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="mr-2 h-5 w-5 text-purple-600" />
            Timeline Scenario Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(riskData.scenario_analysis).map(([scenario, data]) => (
              <div key={scenario} className={`p-4 rounded-lg border-2 ${
                scenario === 'optimistic' ? 'border-green-200 bg-green-50' :
                scenario === 'realistic' ? 'border-yellow-200 bg-yellow-50' :
                'border-red-200 bg-red-50'
              }`}>
                <div className="text-center mb-3">
                  <div className="text-2xl font-bold text-slate-900">{data.timeline_days} days</div>
                  <div className="text-sm font-medium capitalize text-gray-700">{scenario} Scenario</div>
                  <div className="text-xs text-gray-500">{Math.round(data.probability * 100)}% probability</div>
                </div>
                <div className="text-xs text-gray-600 text-center">
                  {data.assumptions}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-2">Baseline Timeline: {riskData.baseline_timeline} days</h4>
            <div className="text-sm text-blue-700">
              Current forecast range: {riskData.scenario_analysis.optimistic.timeline_days} - {riskData.scenario_analysis.pessimistic.timeline_days} days
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Monte Carlo Simulation Results */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="mr-2 h-5 w-5 text-purple-600" />
            Monte Carlo Simulation Results
            <Badge className="ml-2 bg-purple-100 text-purple-800">{riskData.monte_carlo_simulation.iterations} iterations</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600">
                  {Math.round(riskData.monte_carlo_simulation.success_probability * 100)}%
                </div>
                <div className="text-sm text-green-800">Success Probability</div>
                <div className="text-xs text-green-600 mt-1">Meeting original timeline</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-sm font-medium text-blue-800">Confidence Interval</div>
                <div className="text-blue-700">{riskData.monte_carlo_simulation.confidence_interval}</div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Mean Timeline:</span>
                <span className="font-medium">{riskData.monte_carlo_simulation.risk_distribution.mean_timeline.toFixed(1)} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Median Timeline:</span>
                <span className="font-medium">{riskData.monte_carlo_simulation.risk_distribution.median_timeline.toFixed(1)} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>90th Percentile:</span>
                <span className="font-medium">{riskData.monte_carlo_simulation.risk_distribution.p90_timeline.toFixed(1)} days</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Factors */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="mr-2 h-5 w-5 text-red-600" />
            Identified Risk Factors
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {riskData.risk_factors.map((risk) => {
              const RiskIcon = getRiskTypeIcon(risk.risk_type);
              return (
                <div key={risk.risk_id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <RiskIcon className="h-4 w-4 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-slate-900 mb-1">{risk.risk_description}</div>
                        <div className="flex items-center space-x-2 mb-2">
                          <Badge className="capitalize text-xs">{risk.risk_type}</Badge>
                          <Badge className={getStatusColor(risk.current_status)}>{risk.current_status}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-600">{risk.timeline_impact_days} days</div>
                      <div className="text-xs text-gray-500">Potential Impact</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                    <div>
                      <span className="text-gray-500">Probability:</span> 
                      <span className="font-medium ml-1">{Math.round(risk.probability * 100)}%</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Impact Score:</span> 
                      <span className="font-medium ml-1">{risk.impact_score.toFixed(2)}</span>
                    </div>
                  </div>

                  {risk.mitigation_strategies.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-2">Mitigation Strategies:</div>
                      <ul className="space-y-1">
                        {risk.mitigation_strategies.map((strategy, idx) => (
                          <li key={idx} className="flex items-center space-x-2 text-sm">
                            <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                            <span className="text-gray-600">{strategy}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Mitigation Priorities */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="mr-2 h-5 w-5 text-purple-600" />
            Mitigation Priorities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {riskData.mitigation_priorities.map((priority, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="text-lg font-bold text-gray-400">#{index + 1}</div>
                  <div>
                    <div className="font-medium text-slate-900 text-sm">{priority.risk_factor}</div>
                    <div className="text-xs text-gray-500">Owner: {priority.owner}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getRiskLevelColor(priority.priority)}>
                    {priority.priority.toUpperCase()}
                  </Badge>
                  <Badge className={`${
                    priority.action_required === 'immediate' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {priority.action_required.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center text-purple-800">
            <Brain className="mr-2 h-5 w-5" />
            DAAKYI AI Risk Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Alert className="border-blue-200 bg-blue-50">
              <Zap className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                <strong>Key Finding:</strong> {riskData.ai_insights.key_finding}
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-purple-800 mb-3">Critical Risk Areas</h4>
                <ul className="space-y-2">
                  {riskData.ai_insights.critical_risks.map((risk, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm">
                      <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-purple-800 mb-3">Strategic Recommendations</h4>
                <ul className="space-y-2">
                  {riskData.ai_insights.recommendations.map((recommendation, index) => (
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

export default TimelineRiskForecastInterface;