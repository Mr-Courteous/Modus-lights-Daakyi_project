import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Target, 
  EyeOff, 
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  Shield,
  Users,
  Settings,
  Briefcase,
  Filter
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';

const RiskMatrixChart = ({ 
  data, 
  onToggleVisibility = () => {} 
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all'); // 'all', 'Technical', 'Process', 'People', 'Vendor'
  const [selectedFramework, setSelectedFramework] = useState('all'); // 'all', 'NIST', 'ISO27001', 'SOC2', 'GDPR'
  const [hoveredRisk, setHoveredRisk] = useState(null);

  if (!data || !data.risks) {
    return (
      <Card className="bg-white border border-gray-200">
        <CardContent className="p-6 text-center">
          <Target className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <div className="text-sm text-gray-600">Loading risk matrix...</div>
        </CardContent>
      </Card>
    );
  }

  // Filter risks based on selected category and framework
  const filteredRisks = data.risks.filter(risk => {
    const categoryMatch = selectedCategory === 'all' || risk.category === selectedCategory;
    const frameworkMatch = selectedFramework === 'all' || risk.framework === selectedFramework;
    return categoryMatch && frameworkMatch;
  });

  // Risk matrix configuration (5x5 grid)
  const matrixSize = 5;
  const probabilityLabels = ['Very Low', 'Low', 'Medium', 'High', 'Very High'];
  const impactLabels = ['Minimal', 'Minor', 'Moderate', 'Major', 'Severe'];

  // Calculate risk score and color
  const getRiskScore = (probability, impact) => probability * impact;
  
  const getRiskColor = (probability, impact) => {
    const score = getRiskScore(probability, impact);
    if (score >= 20) return 'bg-red-600 text-white border-red-700'; // Critical
    if (score >= 15) return 'bg-red-500 text-white border-red-600'; // High
    if (score >= 10) return 'bg-orange-500 text-white border-orange-600'; // Medium-High
    if (score >= 6) return 'bg-yellow-500 text-white border-yellow-600'; // Medium
    if (score >= 3) return 'bg-green-500 text-white border-green-600'; // Low
    return 'bg-green-600 text-white border-green-700'; // Very Low
  };

  const getRiskLevel = (probability, impact) => {
    const score = getRiskScore(probability, impact);
    if (score >= 20) return 'Critical';
    if (score >= 15) return 'High';
    if (score >= 10) return 'Medium-High';
    if (score >= 6) return 'Medium';
    if (score >= 3) return 'Low';
    return 'Very Low';
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Technical': return <Settings className="h-3 w-3" />;
      case 'Process': return <Target className="h-3 w-3" />;
      case 'People': return <Users className="h-3 w-3" />;
      case 'Vendor': return <Briefcase className="h-3 w-3" />;
      default: return <Shield className="h-3 w-3" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Technical': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Process': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'People': return 'bg-green-100 text-green-800 border-green-200';
      case 'Vendor': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'increasing': return <TrendingUp className="h-3 w-3 text-red-600" />;
      case 'decreasing': return <TrendingDown className="h-3 w-3 text-green-600" />;
      default: return <Minus className="h-3 w-3 text-gray-600" />;
    }
  };

  // Group risks by their position on the matrix
  const risksByPosition = {};
  filteredRisks.forEach(risk => {
    const key = `${risk.probability}-${risk.impact}`;
    if (!risksByPosition[key]) {
      risksByPosition[key] = [];
    }
    risksByPosition[key].push(risk);
  });

  const riskCounts = {
    critical: filteredRisks.filter(r => getRiskScore(r.probability, r.impact) >= 20).length,
    high: filteredRisks.filter(r => getRiskScore(r.probability, r.impact) >= 15 && getRiskScore(r.probability, r.impact) < 20).length,
    medium: filteredRisks.filter(r => getRiskScore(r.probability, r.impact) >= 6 && getRiskScore(r.probability, r.impact) < 15).length,
    low: filteredRisks.filter(r => getRiskScore(r.probability, r.impact) < 6).length
  };

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-900 flex items-center space-x-2">
            <Target className="h-6 w-6 text-red-600" aria-hidden="true" />
            <span>Risk Matrix & Analysis</span>
            <Badge variant="outline" className="text-xs">
              {filteredRisks.length} risks
            </Badge>
          </CardTitle>
          
          <div className="flex items-center space-x-2">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-32 h-8">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Technical">Technical</SelectItem>
                <SelectItem value="Process">Process</SelectItem>
                <SelectItem value="People">People</SelectItem>
                <SelectItem value="Vendor">Vendor</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={selectedFramework} onValueChange={setSelectedFramework}>
              <SelectTrigger className="w-32 h-8">
                <SelectValue placeholder="Framework" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Frameworks</SelectItem>
                <SelectItem value="NIST">NIST</SelectItem>
                <SelectItem value="ISO27001">ISO 27001</SelectItem>
                <SelectItem value="SOC2">SOC 2</SelectItem>
                <SelectItem value="GDPR">GDPR</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              onClick={onToggleVisibility}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Toggle risk matrix visibility"
            >
              <EyeOff className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          Interactive risk assessment matrix showing probability vs. impact analysis
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Risk Matrix Grid */}
        <div className="space-y-4">
          {/* Matrix */}
          <div className="relative">
            {/* Impact Label (Vertical) */}
            <div className="absolute -left-16 top-1/2 transform -translate-y-1/2 -rotate-90">
              <div className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                Impact Level
              </div>
            </div>
            
            {/* Grid Container */}
            <div className="ml-4">
              {/* Column Headers (Probability) */}
              <div className="flex mb-2">
                <div className="w-16"></div> {/* Empty corner */}
                {probabilityLabels.map((label, index) => (
                  <div key={index} className="flex-1 text-center">
                    <div className="text-xs font-medium text-gray-700 mb-1">{index + 1}</div>
                    <div className="text-xs text-gray-600 truncate">{label}</div>
                  </div>
                ))}
              </div>
              
              {/* Matrix Rows */}
              <div className="space-y-1">
                {[...Array(matrixSize)].map((_, impactIndex) => {
                  const impact = matrixSize - impactIndex; // Reverse order (5 at top, 1 at bottom)
                  return (
                    <div key={impactIndex} className="flex items-center">
                      {/* Row Header (Impact) */}
                      <div className="w-16 text-right pr-2">
                        <div className="text-xs font-medium text-gray-700">{impact}</div>
                        <div className="text-xs text-gray-600 truncate">
                          {impactLabels[impact - 1]}
                        </div>
                      </div>
                      
                      {/* Matrix Cells */}
                      {[...Array(matrixSize)].map((_, probabilityIndex) => {
                        const probability = probabilityIndex + 1;
                        const cellKey = `${probability}-${impact}`;
                        const cellRisks = risksByPosition[cellKey] || [];
                        const cellColor = getRiskColor(probability, impact);
                        
                        return (
                          <div key={probabilityIndex} className="flex-1 p-1">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div
                                    className={`h-16 w-full rounded border-2 flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg ${cellColor}`}
                                    onMouseEnter={() => setHoveredRisk(cellKey)}
                                    onMouseLeave={() => setHoveredRisk(null)}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Risk cell: Probability ${probability}, Impact ${impact}. ${cellRisks.length} risks. Risk level: ${getRiskLevel(probability, impact)}`}
                                  >
                                    <div className="text-center">
                                      <div className="text-lg font-bold">
                                        {cellRisks.length > 0 ? cellRisks.length : ''}
                                      </div>
                                      {cellRisks.length > 0 && (
                                        <div className="text-xs opacity-80">
                                          {getRiskLevel(probability, impact)}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-sm">
                                  <div className="space-y-2 text-sm">
                                    <div className="font-semibold">
                                      Probability: {probability} | Impact: {impact}
                                    </div>
                                    <div className="text-xs">
                                      Risk Level: <span className="font-semibold">{getRiskLevel(probability, impact)}</span>
                                    </div>
                                    {cellRisks.length > 0 && (
                                      <div className="space-y-1 border-t pt-2">
                                        <div className="font-medium">Risks in this cell:</div>
                                        {cellRisks.slice(0, 3).map((risk, index) => (
                                          <div key={index} className="text-xs">
                                            • {risk.title}
                                          </div>
                                        ))}
                                        {cellRisks.length > 3 && (
                                          <div className="text-xs text-gray-600">
                                            +{cellRisks.length - 3} more risks
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
              
              {/* Probability Label (Horizontal) */}
              <div className="text-center mt-2">
                <div className="text-sm font-semibold text-gray-700">
                  Probability Level
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Risk Summary Statistics */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Risk Distribution</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{riskCounts.critical}</div>
              <div className="text-gray-600">Critical Risks</div>
              <div className="text-xs text-gray-500">Score ≥20</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{riskCounts.high}</div>
              <div className="text-gray-600">High Risks</div>
              <div className="text-xs text-gray-500">Score 15-19</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{riskCounts.medium}</div>
              <div className="text-gray-600">Medium Risks</div>
              <div className="text-xs text-gray-500">Score 6-14</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{riskCounts.low}</div>
              <div className="text-gray-600">Low Risks</div>
              <div className="text-xs text-gray-500">Score &lt;6</div>
            </div>
          </div>
        </div>

        {/* Risk Details List */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900">Risk Details</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {filteredRisks
              .sort((a, b) => getRiskScore(b.probability, b.impact) - getRiskScore(a.probability, a.impact))
              .map((risk, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-slate-900 text-sm">{risk.title}</span>
                      <Badge variant="outline" className="text-xs font-mono">
                        {risk.id}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-xs">
                      <Badge className={getCategoryColor(risk.category)}>
                        {getCategoryIcon(risk.category)}
                        <span className="ml-1">{risk.category}</span>
                      </Badge>
                      <span className="text-gray-600">{risk.framework}</span>
                      <div className="flex items-center space-x-1">
                        {getTrendIcon(risk.trend)}
                        <span className="text-gray-600 capitalize">{risk.trend}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right space-y-1">
                    <Badge className={getRiskColor(risk.probability, risk.impact)}>
                      {getRiskLevel(risk.probability, risk.impact)}
                    </Badge>
                      <div className="text-xs text-gray-600">
                        P:{risk.probability} × I:{risk.impact} = {getRiskScore(risk.probability, risk.impact)}
                      </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900">Risk Level Legend</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
            {[
              { level: 'Critical', color: 'bg-red-600 text-white', range: '20-25', description: 'Immediate action required' },
              { level: 'High', color: 'bg-red-500 text-white', range: '15-19', description: 'Priority attention needed' },
              { level: 'Medium-High', color: 'bg-orange-500 text-white', range: '10-14', description: 'Significant concern' },
              { level: 'Medium', color: 'bg-yellow-500 text-white', range: '6-9', description: 'Monitor closely' },
              { level: 'Low', color: 'bg-green-500 text-white', range: '1-5', description: 'Acceptable risk' }
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className={`px-2 py-1 rounded text-xs font-medium ${item.color}`}>
                  {item.level}
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  <div>Score: {item.range}</div>
                  <div>{item.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RiskMatrixChart;