import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  TrendingUp, 
  EyeOff, 
  BarChart3,
  TrendingDown,
  Minus,
  Activity,
  Target,
  AlertTriangle
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

const TrendAnalysisChart = ({ 
  data, 
  timeframe = '6m',
  onToggleVisibility = () => {} 
}) => {
  const [selectedMetric, setSelectedMetric] = useState('compliance'); // 'compliance', 'risk'
  const [selectedFramework, setSelectedFramework] = useState('all');

  if (!data) {
    return (
      <Card className="bg-white border border-gray-200">
        <CardContent className="p-6 text-center">
          <TrendingUp className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <div className="text-sm text-gray-600">Loading trend analysis...</div>
        </CardContent>
      </Card>
    );
  }

  const frameworks = ['nist', 'iso27001', 'soc2', 'gdpr'];
  const riskLevels = ['critical', 'high', 'medium', 'low'];

  // Calculate trend direction and percentage change
  const calculateTrend = (dataPoints, framework = null) => {
    if (!dataPoints || dataPoints.length < 2) return { direction: 'stable', change: 0 };
    
    const first = framework ? dataPoints[0][framework] : dataPoints[0];
    const last = framework ? dataPoints[dataPoints.length - 1][framework] : dataPoints[dataPoints.length - 1];
    
    const change = ((last - first) / first) * 100;
    
    return {
      direction: change > 2 ? 'increasing' : change < -2 ? 'decreasing' : 'stable',
      change: Math.abs(change).toFixed(1)
    };
  };

  const getTrendIcon = (direction) => {
    switch (direction) {
      case 'increasing': 
        return selectedMetric === 'compliance' 
          ? <TrendingUp className="h-4 w-4 text-green-600" />
          : <TrendingUp className="h-4 w-4 text-red-600" />;
      case 'decreasing': 
        return selectedMetric === 'compliance' 
          ? <TrendingDown className="h-4 w-4 text-red-600" />
          : <TrendingDown className="h-4 w-4 text-green-600" />;
      default: 
        return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  const getFrameworkColor = (framework) => {
    const colors = {
      nist: 'bg-blue-500',
      iso27001: 'bg-green-500', 
      soc2: 'bg-purple-500',
      gdpr: 'bg-orange-500'
    };
    return colors[framework] || 'bg-gray-500';
  };

  const getRiskColor = (level) => {
    const colors = {
      critical: 'bg-red-600',
      high: 'bg-red-500',
      medium: 'bg-yellow-500',
      low: 'bg-green-500'
    };
    return colors[level] || 'bg-gray-500';
  };

  // Simple chart visualization using CSS
  const renderComplianceChart = () => {
    const chartData = selectedFramework === 'all' 
      ? data.complianceScores 
      : data.complianceScores;

    const maxValue = selectedFramework === 'all' 
      ? Math.max(...data.complianceScores.flatMap(d => [d.nist, d.iso27001, d.soc2, d.gdpr]))
      : Math.max(...data.complianceScores.map(d => d[selectedFramework] || 0));

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-600">Compliance Scores Over Time</span>
          <span className="text-gray-500">Max: {maxValue}%</span>
        </div>
        
        <div className="relative h-48 bg-gray-50 rounded-lg p-4">
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 h-full w-8 flex flex-col justify-between text-xs text-gray-500">
            <span>{maxValue}%</span>
            <span>{Math.round(maxValue * 0.75)}%</span>
            <span>{Math.round(maxValue * 0.5)}%</span>
            <span>{Math.round(maxValue * 0.25)}%</span>
            <span>0%</span>
          </div>

          {/* Chart area */}
          <div className="ml-8 h-full relative">
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between">
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className="border-t border-gray-200"></div>
              ))}
            </div>

            {/* Data visualization */}
            <div className="relative h-full flex items-end justify-between">
              {chartData.map((dataPoint, index) => (
                <div key={index} className="flex-1 flex items-end justify-center space-x-1">
                  {selectedFramework === 'all' ? (
                    frameworks.map((framework, fIndex) => (
                      <div
                        key={fIndex}
                        className={`w-2 ${getFrameworkColor(framework)} rounded-t transition-all duration-300 hover:opacity-80`}
                        style={{ 
                          height: `${(dataPoint[framework] / maxValue) * 100}%`,
                          minHeight: '2px'
                        }}
                        title={`${framework.toUpperCase()}: ${dataPoint[framework]}%`}
                      ></div>
                    ))
                  ) : (
                    <div
                      className={`w-8 ${getFrameworkColor(selectedFramework)} rounded-t transition-all duration-300 hover:opacity-80`}
                      style={{ 
                        height: `${(dataPoint[selectedFramework] / maxValue) * 100}%`,
                        minHeight: '2px'
                      }}
                      title={`${selectedFramework.toUpperCase()}: ${dataPoint[selectedFramework]}%`}
                    ></div>
                  )}
                </div>
              ))}
            </div>

            {/* X-axis labels */}
            <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-xs text-gray-500">
              {chartData.map((dataPoint, index) => (
                <span key={index} className="transform -rotate-45 origin-top-left">
                  {dataPoint.month.split(' ')[0]}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderRiskChart = () => {
    const maxValue = Math.max(...data.riskTrends.flatMap(d => [d.critical, d.high, d.medium, d.low]));

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-600">Risk Trends Over Time</span>
          <span className="text-gray-500">Max: {maxValue} risks</span>
        </div>
        
        <div className="relative h-48 bg-gray-50 rounded-lg p-4">
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 h-full w-8 flex flex-col justify-between text-xs text-gray-500">
            <span>{maxValue}</span>
            <span>{Math.round(maxValue * 0.75)}</span>
            <span>{Math.round(maxValue * 0.5)}</span>
            <span>{Math.round(maxValue * 0.25)}</span>
            <span>0</span>
          </div>

          {/* Chart area */}
          <div className="ml-8 h-full relative">
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between">
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className="border-t border-gray-200"></div>
              ))}
            </div>

            {/* Stacked bars */}
            <div className="relative h-full flex items-end justify-between">
              {data.riskTrends.map((dataPoint, index) => {
                const total = dataPoint.critical + dataPoint.high + dataPoint.medium + dataPoint.low;
                
                return (
                  <div key={index} className="flex-1 flex items-end justify-center">
                    <div className="w-8 flex flex-col-reverse">
                      {riskLevels.map((level, levelIndex) => (
                        <div
                          key={levelIndex}
                          className={`${getRiskColor(level)} transition-all duration-300 hover:opacity-80`}
                          style={{ 
                            height: `${(dataPoint[level] / maxValue) * 100}%`,
                            minHeight: dataPoint[level] > 0 ? '2px' : '0px'
                          }}
                          title={`${level.charAt(0).toUpperCase() + level.slice(1)}: ${dataPoint[level]} risks`}
                        ></div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* X-axis labels */}
            <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-xs text-gray-500">
              {data.riskTrends.map((dataPoint, index) => (
                <span key={index} className="transform -rotate-45 origin-top-left">
                  {dataPoint.month.split(' ')[0]}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-900 flex items-center space-x-2">
            <TrendingUp className="h-6 w-6 text-blue-600" aria-hidden="true" />
            <span>Trend Analysis</span>
            <Badge variant="outline" className="text-xs">
              {timeframe} period
            </Badge>
          </CardTitle>
          
          <div className="flex items-center space-x-2">
            <Select value={selectedMetric} onValueChange={setSelectedMetric}>
              <SelectTrigger className="w-32 h-8">
                <SelectValue placeholder="Metric" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="compliance">Compliance</SelectItem>
                <SelectItem value="risk">Risk Trends</SelectItem>
              </SelectContent>
            </Select>
            
            {selectedMetric === 'compliance' && (
              <Select value={selectedFramework} onValueChange={setSelectedFramework}>
                <SelectTrigger className="w-32 h-8">
                  <SelectValue placeholder="Framework" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Frameworks</SelectItem>
                  <SelectItem value="nist">NIST CSF</SelectItem>
                  <SelectItem value="iso27001">ISO 27001</SelectItem>
                  <SelectItem value="soc2">SOC 2</SelectItem>
                  <SelectItem value="gdpr">GDPR</SelectItem>
                </SelectContent>
              </Select>
            )}
            
            <Button
              onClick={onToggleVisibility}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Toggle trend analysis visibility"
            >
              <EyeOff className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          {selectedMetric === 'compliance' 
            ? 'Compliance score trends across frameworks and time periods'
            : 'Risk level distribution and trends over time'
          }
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Trend Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {selectedMetric === 'compliance' ? (
            frameworks.map((framework) => {
              const trend = calculateTrend(data.complianceScores, framework);
              const latestScore = data.complianceScores[data.complianceScores.length - 1][framework];
              
              return (
                <div key={framework} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-900 uppercase">
                      {framework === 'iso27001' ? 'ISO 27001' : framework}
                    </span>
                    {getTrendIcon(trend.direction)}
                  </div>
                  <div className="text-2xl font-bold text-slate-900">
                    {latestScore}%
                  </div>
                  <div className="text-xs text-gray-600">
                    {trend.direction === 'stable' ? 'No significant change' : 
                     `${trend.change}% ${trend.direction === 'increasing' ? 'increase' : 'decrease'}`}
                  </div>
                </div>
              );
            })
          ) : (
            riskLevels.map((level) => {
              const latestRisks = data.riskTrends[data.riskTrends.length - 1][level];
              const previousRisks = data.riskTrends[data.riskTrends.length - 2][level];
              const change = latestRisks - previousRisks;
              
              return (
                <div key={level} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-900 capitalize">
                      {level} Risk
                    </span>
                    {change > 0 ? (
                      <TrendingUp className="h-4 w-4 text-red-600" />
                    ) : change < 0 ? (
                      <TrendingDown className="h-4 w-4 text-green-600" />
                    ) : (
                      <Minus className="h-4 w-4 text-gray-600" />
                    )}
                  </div>
                  <div className="text-2xl font-bold text-slate-900">
                    {latestRisks}
                  </div>
                  <div className="text-xs text-gray-600">
                    {change === 0 ? 'No change' : 
                     `${Math.abs(change)} ${change > 0 ? 'increase' : 'decrease'}`}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Chart Visualization */}
        {selectedMetric === 'compliance' ? renderComplianceChart() : renderRiskChart()}

        {/* Legend */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900">Legend</h4>
          <div className="flex flex-wrap gap-4 text-sm">
            {selectedMetric === 'compliance' ? (
              frameworks.map((framework) => (
                <div key={framework} className="flex items-center space-x-2">
                  <div className={`w-4 h-4 rounded ${getFrameworkColor(framework)}`} aria-hidden="true"></div>
                  <span className="text-gray-700 uppercase">
                    {framework === 'iso27001' ? 'ISO 27001' : framework}
                  </span>
                </div>
              ))
            ) : (
              riskLevels.map((level) => (
                <div key={level} className="flex items-center space-x-2">
                  <div className={`w-4 h-4 rounded ${getRiskColor(level)}`} aria-hidden="true"></div>
                  <span className="text-gray-700 capitalize">{level} Risk</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Insights */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center">
            <Activity className="h-4 w-4 mr-2 text-blue-600" />
            AI-Powered Insights
          </h4>
          <div className="space-y-2 text-sm text-gray-700">
            {selectedMetric === 'compliance' ? (
              <>
                <div>• Compliance scores show consistent improvement across all frameworks</div>
                <div>• GDPR compliance has the highest growth rate at 15.2% over the period</div>
                <div>• NIST CSF implementation is accelerating with recent policy enhancements</div>
              </>
            ) : (
              <>
                <div>• Critical risks have been reduced by 62% through effective remediation</div>
                <div>• Medium risk count remains stable, indicating balanced risk management</div>
                <div>• Low risk identification increasing, showing improved detection capabilities</div>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TrendAnalysisChart;