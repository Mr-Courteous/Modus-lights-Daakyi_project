import React from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart3,
  LineChart,
  PieChart,
  Target
} from 'lucide-react';

const EnhancedVisualizationChart = ({ type, data, title, subtitle, className = "" }) => {
  const renderConfidenceIntervalChart = () => {
    if (!data.confidence_interval) return null;

    const { lower_bound, upper_bound, confidence_level } = data.confidence_interval;
    const current_score = data.base_readiness_score || 87.3;
    const range = upper_bound - lower_bound;
    const currentPosition = ((current_score - lower_bound) / range) * 100;

    return (
      <div className="space-y-4">
        <div className="relative h-16 bg-gradient-to-r from-red-100 via-yellow-100 via-green-100 to-blue-100 rounded-lg overflow-hidden">
          {/* Scale markers */}
          <div className="absolute inset-0 flex items-center justify-between px-2 text-xs text-gray-600">
            <span>{lower_bound}%</span>
            <span>{upper_bound}%</span>
          </div>
          
          {/* Current score indicator */}
          <div 
            className="absolute top-0 bottom-0 w-1 bg-purple-600 shadow-lg"
            style={{ left: `${currentPosition}%` }}
          >
            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-purple-600 text-white text-xs px-2 py-1 rounded">
              {current_score}%
            </div>
          </div>
          
          {/* Confidence interval overlay */}
          <div className="absolute inset-y-0 bg-purple-200/50 border-l-2 border-r-2 border-purple-400 border-dashed" 
               style={{ left: '0%', right: '0%' }}>
          </div>
        </div>
        
        <div className="text-center text-sm text-gray-600">
          {Math.round(confidence_level * 100)}% confidence that true readiness is between {lower_bound}% - {upper_bound}%
        </div>
      </div>
    );
  };

  const renderScenarioChart = () => {
    if (!data.scenarios) return null;

    const scenarios = Object.entries(data.scenarios);
    const maxScore = Math.max(...scenarios.map(([_, scenario]) => scenario.final_score));

    return (
      <div className="space-y-4">
        {scenarios.map(([name, scenario]) => {
          const barWidth = (scenario.final_score / maxScore) * 100;
          const color = {
            optimistic: 'bg-green-500',
            realistic: 'bg-blue-500',
            pessimistic: 'bg-red-500'
          }[name] || 'bg-gray-500';

          return (
            <div key={name} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="capitalize font-medium">{name}</span>
                <span className="font-semibold">{Math.round(scenario.final_score)}%</span>
              </div>
              <div className="relative h-6 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${color} transition-all duration-1000 ease-out rounded-full`}
                  style={{ width: `${barWidth}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">
                  {Math.round(scenario.probability * 100)}% probability
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderTrendChart = () => {
    if (!data.trend_analysis) return null;

    const { readiness_score } = data.trend_analysis;
    const getTrendIcon = (direction) => {
      switch (direction) {
        case 'improving': return <TrendingUp className="h-4 w-4 text-green-600" />;
        case 'declining': return <TrendingDown className="h-4 w-4 text-red-600" />;
        default: return <Activity className="h-4 w-4 text-blue-600" />;
      }
    };

    return (
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Current Value</span>
            <span className="font-semibold">{readiness_score.current_value}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 flex items-center">
              Trend
              {getTrendIcon(readiness_score.trend_direction)}
            </span>
            <span className="font-semibold capitalize">{readiness_score.trend_direction}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Rate of Change</span>
            <span className="font-semibold text-green-600">+{readiness_score.rate_of_change_percent}%</span>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Moving Average</span>
            <span className="font-semibold">{readiness_score.moving_average}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Volatility</span>
            <span className="font-semibold">{readiness_score.volatility}%</span>
          </div>
          <div>
            <span className="text-sm text-gray-600">Stability</span>
            <Progress 
              value={100 - (readiness_score.volatility * 10)} 
              className="h-2 mt-1"
              aria-label={`Stability: ${100 - (readiness_score.volatility * 10)}%`}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderRiskFactorChart = () => {
    if (!data.risk_factors) return null;

    return (
      <div className="space-y-3">
        {data.risk_factors.slice(0, 5).map((factor, index) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{factor.name}</span>
              <span className="text-gray-600">{Math.round(factor.impact_score * 100)}% impact</span>
            </div>
            <div className="flex items-center space-x-2">
              <Progress 
                value={factor.impact_score * 100} 
                className="flex-1 h-2"
                aria-label={`${factor.name}: ${Math.round(factor.impact_score * 100)}% impact`}
              />
              <Badge variant="outline" className="text-xs">
                {factor.trend}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderVelocityChart = () => {
    if (!data.velocity_metrics) return null;

    const { average_velocity, acceleration, consistency } = data.velocity_metrics;
    const velocityPercentage = Math.max(0, Math.min(100, (average_velocity + 1) * 50));
    const accelerationPercentage = Math.max(0, Math.min(100, (acceleration + 1) * 50));

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{average_velocity.toFixed(2)}</div>
            <div className="text-sm text-gray-600">Average Velocity</div>
            <Progress value={velocityPercentage} className="h-2 mt-2" />
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{acceleration.toFixed(3)}</div>
            <div className="text-sm text-gray-600">Acceleration</div>
            <Progress value={accelerationPercentage} className="h-2 mt-2" />
          </div>
        </div>
        
        <div className="text-center p-3 bg-purple-50 rounded-lg">
          <Badge className={
            consistency === 'high' ? 'bg-green-100 text-green-800' :
            consistency === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }>
            {consistency.toUpperCase()} CONSISTENCY
          </Badge>
        </div>
      </div>
    );
  };

  const renderMomentumChart = () => {
    if (!data.momentum_indicators) return null;

    const { momentum_score, outlook, indicators } = data.momentum_indicators;
    
    return (
      <div className="space-y-4">
        <div className="text-center">
          <div className="relative w-32 h-32 mx-auto">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="50"
                stroke="#e5e7eb"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                stroke={outlook === 'positive' ? '#10b981' : outlook === 'neutral' ? '#f59e0b' : '#ef4444'}
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${(momentum_score / 100) * 314} 314`}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{Math.round(momentum_score)}</div>
                <div className="text-xs text-gray-500">Momentum</div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="text-center">
          <Badge className={
            outlook === 'positive' ? 'bg-green-100 text-green-800' :
            outlook === 'neutral' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }>
            {outlook.toUpperCase()} OUTLOOK
          </Badge>
        </div>
        
        <div className="space-y-2">
          {indicators.slice(0, 3).map((indicator, index) => (
            <div key={index} className="flex items-center text-sm text-gray-600">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              {indicator}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const getChartIcon = () => {
    const icons = {
      confidence: Target,
      scenario: BarChart3,
      trend: LineChart,
      risk: PieChart,
      velocity: Activity,
      momentum: TrendingUp
    };
    return icons[type] || BarChart3;
  };

  const ChartIcon = getChartIcon();

  return (
    <Card className={`bg-white border border-gray-200 ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center text-[#1a1b3a]">
          <ChartIcon className="mr-2 h-5 w-5 text-purple-600" />
          {title}
          {subtitle && <Badge className="ml-2 bg-purple-100 text-purple-800">{subtitle}</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {type === 'confidence' && renderConfidenceIntervalChart()}
        {type === 'scenario' && renderScenarioChart()}
        {type === 'trend' && renderTrendChart()}
        {type === 'risk' && renderRiskFactorChart()}
        {type === 'velocity' && renderVelocityChart()}
        {type === 'momentum' && renderMomentumChart()}
      </CardContent>
    </Card>
  );
};

export default EnhancedVisualizationChart;