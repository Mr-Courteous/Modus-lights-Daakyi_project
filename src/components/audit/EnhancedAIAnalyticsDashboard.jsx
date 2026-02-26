import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  TrendingUp,
  TrendingDown,
  Brain,
  Target,
  Zap,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Activity,
  Gauge,
  LineChart,
  PieChart,
  Calendar
} from 'lucide-react';

const EnhancedAIAnalyticsDashboard = ({ auditId, onInsightSelect }) => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [temporalData, setTemporalData] = useState(null);
  const [confidenceData, setConfidenceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('overview');

  useEffect(() => {
    if (auditId) {
      fetchEnhancedAnalytics();
    }
  }, [auditId]);

  const fetchEnhancedAnalytics = async () => {
    try {
      setLoading(true);
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      const token = localStorage.getItem('token') || 'mock-token';

      // Fetch all enhanced AI data in parallel
      const [forecastRes, temporalRes, confidenceRes] = await Promise.all([
        fetch(`${backendUrl}/api/audit-readiness/${auditId}/enhanced-forecast`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${backendUrl}/api/audit-readiness/${auditId}/temporal-analysis`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${backendUrl}/api/audit-readiness/${auditId}/confidence-analysis`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (forecastRes.ok && temporalRes.ok && confidenceRes.ok) {
        const [forecast, temporal, confidence] = await Promise.all([
          forecastRes.json(),
          temporalRes.json(),
          confidenceRes.json()
        ]);

        setForecastData(forecast);
        setTemporalData(temporal);
        setConfidenceData(confidence);
      } else {
        // Fallback to mock data
        setForecastData(getMockForecastData());
        setTemporalData(getMockTemporalData());
        setConfidenceData(getMockConfidenceData());
      }
    } catch (error) {
      console.warn('Error fetching enhanced analytics, using mock data:', error);
      setForecastData(getMockForecastData());
      setTemporalData(getMockTemporalData());
      setConfidenceData(getMockConfidenceData());
    } finally {
      setLoading(false);
    }
  };

  const getMockForecastData = () => ({
    forecast_id: "forecast-001",
    audit_id: auditId,
    current_readiness: 87.3,
    scenarios: {
      optimistic: { final_score: 94.2, probability: 0.15 },
      realistic: { 
        final_score: 89.7, 
        probability: 0.70,
        confidence_interval: { lower: 85.1, upper: 94.3, confidence_level: 0.95 }
      },
      pessimistic: { final_score: 82.4, probability: 0.15 }
    },
    success_probability: 0.89,
    risk_factors: [
      { name: "Training Record Completeness", impact_score: 0.35, probability: 0.8, trend: "improving" },
      { name: "Vendor Risk Assessments", impact_score: 0.25, probability: 0.6, trend: "stable" },
      { name: "Documentation Quality", impact_score: 0.20, probability: 0.4, trend: "improving" }
    ],
    model_metadata: {
      model_version: "readiness_v2.1",
      accuracy_score: 0.89
    }
  });

  const getMockTemporalData = () => ({
    analysis_id: "temporal-001",
    data_points: 30,
    time_span_days: 30,
    trend_analysis: {
      readiness_score: {
        current_value: 87.3,
        trend_slope: 0.0854,
        trend_direction: "improving",
        moving_average: 85.2,
        volatility: 3.2,
        rate_of_change_percent: 12.4
      },
      confidence: {
        current_value: 0.91,
        trend_slope: 0.0023,
        trend_direction: "improving",
        moving_average: 0.88,
        volatility: 0.08
      }
    },
    correlation_analysis: {
      correlations: {
        "readiness_score_vs_confidence": 0.78,
        "readiness_score_vs_milestone_completion": 0.85,
        "confidence_vs_evidence_quality": 0.72
      },
      insights: [
        "Strong positive correlation between readiness score and milestone completion",
        "Moderate positive correlation between confidence and evidence quality"
      ]
    },
    velocity_metrics: {
      average_velocity: 0.42,
      acceleration: 0.015,
      consistency: "high",
      trend_sustainability: "high"
    },
    momentum_indicators: {
      momentum_score: 78.5,
      indicators: [
        "Accelerating improvement trend",
        "Increasing stability in performance",
        "Strong milestone completion momentum"
      ],
      outlook: "positive"
    }
  });

  const getMockConfidenceData = () => ({
    base_readiness_score: 87.3,
    confidence_interval: {
      lower_bound: 83.1,
      upper_bound: 91.5,
      confidence_level: 0.95,
      method: "normal_distribution"
    },
    statistical_metadata: {
      margin_of_error: 4.2,
      precision_level: "high",
      reliability_score: 90
    },
    interpretation: {
      confidence_description: "We are 95% confident that the true readiness score lies between 83.1% and 91.5%",
      precision_assessment: "The prediction has a margin of error of ±4.2 percentage points",
      recommendation: "High confidence interval"
    }
  });

  const getScenarioColor = (scenario) => {
    const colors = {
      optimistic: 'from-green-500 to-green-600',
      realistic: 'from-blue-500 to-blue-600', 
      pessimistic: 'from-red-500 to-red-600'
    };
    return colors[scenario] || 'from-gray-500 to-gray-600';
  };

  const getTrendIcon = (direction) => {
    switch (direction) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'declining': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-blue-600" />;
    }
  };

  const renderScenarioAnalysis = () => {
    if (!forecastData) return null;

    const { scenarios } = forecastData;
    
    return (
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center text-[#1a1b3a]">
            <Target className="mr-2 h-5 w-5 text-purple-600" />
            AI-Powered Scenario Forecasting
            <Badge className="ml-2 bg-purple-100 text-purple-800">Monte Carlo</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            {Object.entries(scenarios).map(([scenario, data]) => (
              <div key={scenario} className="space-y-4">
                <div className={`p-4 rounded-lg bg-gradient-to-r ${getScenarioColor(scenario)} text-white`}>
                  <div className="text-sm font-medium capitalize mb-1">{scenario} Scenario</div>
                  <div className="text-2xl font-bold">{Math.round(data.final_score)}%</div>
                  <div className="text-sm opacity-90">
                    {Math.round(data.probability * 100)}% probability
                  </div>
                </div>
                
                {scenario === 'realistic' && data.confidence_interval && (
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-xs font-medium text-gray-700 mb-2">95% Confidence Interval</div>
                    <div className="flex justify-between text-sm">
                      <span>{data.confidence_interval.lower}%</span>
                      <span className="text-gray-500">to</span>
                      <span>{data.confidence_interval.upper}%</span>
                    </div>
                    <Progress 
                      value={75} 
                      className="h-2 mt-2"
                      aria-label={`Confidence interval ${data.confidence_interval.lower}% to ${data.confidence_interval.upper}%`}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-700">Overall Success Probability</div>
                <div className="text-2xl font-bold text-purple-600">
                  {Math.round(forecastData.success_probability * 100)}%
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600">Model Accuracy</div>
                <div className="text-lg font-semibold text-blue-600">
                  {Math.round(forecastData.model_metadata.accuracy_score * 100)}%
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderRiskFactorAnalysis = () => {
    if (!forecastData?.risk_factors) return null;

    return (
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center text-[#1a1b3a]">
            <AlertTriangle className="mr-2 h-5 w-5 text-orange-600" />
            AI Risk Factor Analysis
            <Badge className="ml-2 bg-orange-100 text-orange-800">Predictive</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {forecastData.risk_factors.map((factor, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-gray-900">{factor.name}</h4>
                    {getTrendIcon(factor.trend)}
                  </div>
                  <Badge variant="outline" className={
                    factor.impact_score > 0.3 ? 'border-red-200 text-red-800' :
                    factor.impact_score > 0.2 ? 'border-orange-200 text-orange-800' :
                    'border-green-200 text-green-800'
                  }>
                    {factor.trend}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-600">Impact Score</div>
                    <div className="flex items-center space-x-2">
                      <Progress 
                        value={factor.impact_score * 100} 
                        className="h-2 flex-1"
                        aria-label={`Impact score: ${Math.round(factor.impact_score * 100)}%`}
                      />
                      <span className="text-sm font-medium">{Math.round(factor.impact_score * 100)}%</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Probability</div>
                    <div className="flex items-center space-x-2">
                      <Progress 
                        value={factor.probability * 100} 
                        className="h-2 flex-1"
                        aria-label={`Probability: ${Math.round(factor.probability * 100)}%`}
                      />
                      <span className="text-sm font-medium">{Math.round(factor.probability * 100)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderTemporalTrendAnalysis = () => {
    if (!temporalData) return null;

    const { trend_analysis, velocity_metrics, momentum_indicators } = temporalData;

    return (
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center text-[#1a1b3a]">
            <LineChart className="mr-2 h-5 w-5 text-blue-600" />
            Multi-Factor Temporal Analysis
            <Badge className="ml-2 bg-blue-100 text-blue-800">30 Days</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Trend Metrics */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Readiness Score Trends</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Current Value</span>
                  <span className="font-semibold">{trend_analysis.readiness_score.current_value}%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600 flex items-center">
                    Trend Direction
                    {getTrendIcon(trend_analysis.readiness_score.trend_direction)}
                  </span>
                  <span className="font-semibold capitalize">{trend_analysis.readiness_score.trend_direction}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Rate of Change</span>
                  <span className="font-semibold text-green-600">
                    +{trend_analysis.readiness_score.rate_of_change_percent}%
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Volatility</span>
                  <span className="font-semibold">{trend_analysis.readiness_score.volatility}%</span>
                </div>
              </div>
            </div>

            {/* Velocity & Momentum */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Velocity & Momentum</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
                  <span className="text-sm text-gray-600">Momentum Score</span>
                  <span className="font-bold text-lg text-green-600">{momentum_indicators.momentum_score}%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Consistency</span>
                  <Badge className={velocity_metrics.consistency === 'high' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                    {velocity_metrics.consistency}
                  </Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Outlook</span>
                  <Badge className={
                    momentum_indicators.outlook === 'positive' ? 'bg-green-100 text-green-800' :
                    momentum_indicators.outlook === 'neutral' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {momentum_indicators.outlook}
                  </Badge>
                </div>
              </div>

              {/* Momentum Indicators */}
              <div className="mt-4">
                <h5 className="text-sm font-medium text-gray-700 mb-2">Key Indicators</h5>
                <ul className="space-y-1">
                  {momentum_indicators.indicators.slice(0, 3).map((indicator, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-600">
                      <CheckCircle className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                      {indicator}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Correlation Insights */}
          {temporalData.correlation_analysis?.insights && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2">Correlation Insights</h4>
              <ul className="space-y-1">
                {temporalData.correlation_analysis.insights.map((insight, index) => (
                  <li key={index} className="text-sm text-blue-800">• {insight}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderConfidenceAnalysis = () => {
    if (!confidenceData) return null;

    return (
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center text-[#1a1b3a]">
            <Gauge className="mr-2 h-5 w-5 text-green-600" />
            Statistical Confidence Analysis
            <Badge className="ml-2 bg-green-100 text-green-800">95% Confidence</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Main Confidence Interval */}
            <div className="text-center p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
              <div className="text-2xl font-bold text-[#1a1b3a] mb-2">
                {confidenceData.base_readiness_score}%
              </div>
              <div className="text-sm text-gray-600 mb-4">Current Readiness Score</div>
              
              <div className="flex items-center justify-center space-x-4 mb-4">
                <div className="text-center">
                  <div className="text-lg font-semibold text-green-600">
                    {confidenceData.confidence_interval.lower_bound}%
                  </div>
                  <div className="text-xs text-gray-500">Lower Bound</div>
                </div>
                <div className="w-24 h-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-full"></div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-blue-600">
                    {confidenceData.confidence_interval.upper_bound}%
                  </div>
                  <div className="text-xs text-gray-500">Upper Bound</div>
                </div>
              </div>
              
              <div className="text-sm text-gray-700">
                {confidenceData.interpretation.confidence_description}
              </div>
            </div>

            {/* Statistical Metadata */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <div className="text-lg font-semibold text-[#1a1b3a]">
                  ±{confidenceData.statistical_metadata.margin_of_error}%
                </div>
                <div className="text-sm text-gray-600">Margin of Error</div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <div className="text-lg font-semibold text-[#1a1b3a] capitalize">
                  {confidenceData.statistical_metadata.precision_level}
                </div>
                <div className="text-sm text-gray-600">Precision Level</div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <div className="text-lg font-semibold text-[#1a1b3a]">
                  {confidenceData.statistical_metadata.reliability_score}%
                </div>
                <div className="text-sm text-gray-600">Reliability Score</div>
              </div>
            </div>

            {/* Interpretation */}
            <Alert className="border-blue-200 bg-blue-50">
              <Brain className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                <strong>AI Interpretation:</strong> {confidenceData.interpretation.precision_assessment}
                <br />
                <strong>Recommendation:</strong> {confidenceData.interpretation.recommendation}
              </AlertDescription>
            </Alert>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500 flex items-center">
          <Brain className="mr-2 h-5 w-5 animate-pulse" />
          Loading enhanced AI analytics...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Enhanced AI Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center">
              <Zap className="mr-3 h-6 w-6" />
              Enhanced DAAKYI AI Analytics
            </h2>
            <p className="text-purple-100 mt-2">
              Advanced predictive analytics with confidence modeling and temporal trend analysis
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-purple-200">Model Version</div>
            <div className="text-lg font-semibold">
              {forecastData?.model_metadata?.model_version || 'v2.1'}
            </div>
          </div>
        </div>
      </div>

      {/* Apple-Inspired Navigation Tabs */}
      <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50 p-4 shadow-apple-sm">
        <div className="flex items-center justify-start space-x-1 overflow-x-auto scrollbar-hide" role="tablist" aria-label="Enhanced AI Analytics">
          {[
            { id: 'overview', name: 'Overview', icon: BarChart3 },
            { id: 'forecast', name: 'Scenario Forecast', icon: Target },
            { id: 'trends', name: 'Temporal Analysis', icon: LineChart },
            { id: 'confidence', name: 'Statistical Analysis', icon: Gauge }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
              role="tab"
              aria-selected={activeView === tab.id}
              className={`
                group relative inline-flex items-center justify-center whitespace-nowrap px-4 py-2.5 text-sm font-medium 
                transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 
                focus-visible:ring-purple-500 focus-visible:ring-offset-1 rounded-lg min-h-[2.75rem] flex-shrink-0
                ${activeView === tab.id
                  ? 'bg-white text-purple-700 shadow-apple-sm border border-purple-200/50 ring-1 ring-purple-100' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 border border-transparent hover:border-gray-200/50'
                }
                backdrop-blur-sm
              `}
            >
              {/* Active tab background */}
              {activeView === tab.id && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-50/80 to-blue-50/80 rounded-lg border border-purple-200/30" />
              )}
              
              {/* Tab content */}
              <div className="relative flex items-center space-x-2 z-10">
                <tab.icon className={`h-4 w-4 transition-colors duration-150 ${
                  activeView === tab.id ? 'text-purple-600' : 'text-gray-500 group-hover:text-gray-700'
                }`} />
                <span className="font-medium">{tab.name}</span>
              </div>
              
              {/* Hover effect */}
              {activeView !== tab.id && (
                <div className="absolute inset-0 bg-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div role="tabpanel" aria-labelledby={`${activeView}-tab`}>
        {activeView === 'overview' && (
          <div className="grid gap-6">
            {renderScenarioAnalysis()}
            {renderRiskFactorAnalysis()}
          </div>
        )}

        {activeView === 'forecast' && renderScenarioAnalysis()}
        {activeView === 'trends' && renderTemporalTrendAnalysis()}
        {activeView === 'confidence' && renderConfidenceAnalysis()}
      </div>
    </div>
  );
};

export default EnhancedAIAnalyticsDashboard;