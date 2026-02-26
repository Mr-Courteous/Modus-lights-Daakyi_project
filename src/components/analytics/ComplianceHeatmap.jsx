import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Grid3X3, 
  Eye, 
  EyeOff, 
  Filter,
  Target,
  TrendingUp,
  TrendingDown,
  Minus,
  Info,
  CheckCircle,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';

const ComplianceHeatmap = ({ 
  data, 
  selectedFrameworks = ['all'], 
  onFrameworkChange = () => {}, 
  onToggleVisibility = () => {} 
}) => {
  const [selectedView, setSelectedView] = useState('maturity'); // 'maturity', 'score', 'gaps'
  const [hoveredCell, setHoveredCell] = useState(null);
  const [showFrameworkFilter, setShowFrameworkFilter] = useState(false);

  if (!data) {
    return (
      <Card className="bg-white border border-gray-200">
        <CardContent className="p-6 text-center">
          <Grid3X3 className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <div className="text-sm text-gray-600">Loading compliance heatmap...</div>
        </CardContent>
      </Card>
    );
  }

  const getMaturityColor = (maturity) => {
    if (maturity >= 4.0) return 'bg-green-600 text-white';
    if (maturity >= 3.5) return 'bg-green-500 text-white';
    if (maturity >= 3.0) return 'bg-yellow-500 text-white';
    if (maturity >= 2.5) return 'bg-orange-500 text-white';
    if (maturity >= 2.0) return 'bg-red-500 text-white';
    return 'bg-red-600 text-white';
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'bg-green-600 text-white';
    if (score >= 80) return 'bg-green-500 text-white';
    if (score >= 70) return 'bg-yellow-500 text-white';
    if (score >= 60) return 'bg-orange-500 text-white';
    if (score >= 50) return 'bg-red-500 text-white';
    return 'bg-red-600 text-white';
  };

  const getGapColor = (gaps, total) => {
    const gapPercentage = (gaps / total) * 100;
    if (gapPercentage === 0) return 'bg-green-600 text-white';
    if (gapPercentage <= 10) return 'bg-green-500 text-white';
    if (gapPercentage <= 20) return 'bg-yellow-500 text-white';
    if (gapPercentage <= 30) return 'bg-orange-500 text-white';
    if (gapPercentage <= 40) return 'bg-red-500 text-white';
    return 'bg-red-600 text-white';
  };

  const getCellColor = (domain) => {
    switch (selectedView) {
      case 'maturity':
        return getMaturityColor(domain.maturity);
      case 'score':
        return getScoreColor(domain.score);
      case 'gaps':
        return getGapColor(domain.gaps, domain.controls);
      default:
        return 'bg-gray-300 text-gray-700';
    }
  };

  const getCellValue = (domain) => {
    switch (selectedView) {
      case 'maturity':
        return domain.maturity.toFixed(1);
      case 'score':
        return `${domain.score}%`;
      case 'gaps':
        return domain.gaps.toString();
      default:
        return '';
    }
  };

  const getViewDescription = () => {
    switch (selectedView) {
      case 'maturity':
        return 'Maturity levels across frameworks and domains (1.0 - 5.0 scale)';
      case 'score':
        return 'Compliance scores as percentage of total possible points';
      case 'gaps':
        return 'Number of compliance gaps identified per domain';
      default:
        return '';
    }
  };

  const getLegendItems = () => {
    switch (selectedView) {
      case 'maturity':
        return [
          { color: 'bg-green-600', label: '4.0+ Optimized', range: 'Continuously improving' },
          { color: 'bg-green-500', label: '3.5-4.0 Managed', range: 'Quantitatively managed' },
          { color: 'bg-yellow-500', label: '3.0-3.5 Defined', range: 'Well-characterized' },
          { color: 'bg-orange-500', label: '2.5-3.0 Repeatable', range: 'Planned and tracked' },
          { color: 'bg-red-500', label: '2.0-2.5 Initial', range: 'Ad hoc processes' },
          { color: 'bg-red-600', label: '<2.0 Incomplete', range: 'Unpredictable results' }
        ];
      case 'score':
        return [
          { color: 'bg-green-600', label: '90-100%', range: 'Excellent compliance' },
          { color: 'bg-green-500', label: '80-89%', range: 'Good compliance' },
          { color: 'bg-yellow-500', label: '70-79%', range: 'Acceptable compliance' },
          { color: 'bg-orange-500', label: '60-69%', range: 'Needs improvement' },
          { color: 'bg-red-500', label: '50-59%', range: 'Poor compliance' },
          { color: 'bg-red-600', label: '<50%', range: 'Critical gaps' }
        ];
      case 'gaps':
        return [
          { color: 'bg-green-600', label: '0 gaps', range: 'Fully compliant' },
          { color: 'bg-green-500', label: '1-10%', range: 'Minor gaps' },
          { color: 'bg-yellow-500', label: '11-20%', range: 'Some gaps' },
          { color: 'bg-orange-500', label: '21-30%', range: 'Moderate gaps' },
          { color: 'bg-red-500', label: '31-40%', range: 'Significant gaps' },
          { color: 'bg-red-600', label: '>40%', range: 'Critical gaps' }
        ];
      default:
        return [];
    }
  };

  const filteredFrameworks = selectedFrameworks.includes('all') 
    ? data.frameworks 
    : data.frameworks.filter(framework => selectedFrameworks.includes(framework.name.toLowerCase().replace(/\s+/g, '')));

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-900 flex items-center space-x-2">
            <Grid3X3 className="h-6 w-6 text-blue-600" aria-hidden="true" />
            <span>Real-time Compliance Heatmap</span>
            <Badge variant="outline" className="text-xs">
              {filteredFrameworks.length} frameworks
            </Badge>
          </CardTitle>
          
          <div className="flex items-center space-x-2">
            <Select value={selectedView} onValueChange={setSelectedView}>
              <SelectTrigger className="w-32 h-8">
                <SelectValue placeholder="View" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="maturity">Maturity</SelectItem>
                <SelectItem value="score">Score</SelectItem>
                <SelectItem value="gaps">Gaps</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              onClick={onToggleVisibility}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Toggle heatmap visibility"
            >
              <EyeOff className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          {getViewDescription()}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Heatmap Grid */}
        <div className="space-y-6">
          {filteredFrameworks.map((framework, frameworkIndex) => (
            <div key={frameworkIndex} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">{framework.name}</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>{framework.domains.reduce((acc, d) => acc + d.compliant, 0)} compliant</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <span>{framework.domains.reduce((acc, d) => acc + d.gaps, 0)} gaps</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Target className="h-4 w-4 text-blue-600" />
                    <span>{framework.domains.reduce((acc, d) => acc + d.controls, 0)} total controls</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {framework.domains.map((domain, domainIndex) => {
                  const cellKey = `${frameworkIndex}-${domainIndex}`;
                  const isHovered = hoveredCell === cellKey;
                  
                  return (
                    <TooltipProvider key={domainIndex}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div
                            className={`p-4 rounded-lg cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg ${getCellColor(domain)} ${
                              isHovered ? 'ring-2 ring-blue-500 ring-offset-2' : ''
                            }`}
                            onMouseEnter={() => setHoveredCell(cellKey)}
                            onMouseLeave={() => setHoveredCell(null)}
                            role="button"
                            tabIndex={0}
                            aria-label={`${domain.name}: ${getCellValue(domain)} ${selectedView}`}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-sm truncate">{domain.name}</h4>
                                <div className="text-right">
                                  <div className="text-xl font-bold">{getCellValue(domain)}</div>
                                  {selectedView === 'gaps' && (
                                    <div className="text-xs opacity-80">of {domain.controls}</div>
                                  )}
                                </div>
                              </div>
                              
                              <div className="space-y-1">
                                <div className="flex justify-between items-center text-xs">
                                  <span>Progress</span>
                                  <span>{domain.score}%</span>
                                </div>
                                <Progress 
                                  value={domain.score} 
                                  className="h-1.5"
                                  aria-label={`${domain.name} progress: ${domain.score}%`}
                                />
                              </div>
                              
                              <div className="flex justify-between text-xs opacity-90">
                                <span>{domain.compliant}/{domain.controls}</span>
                                <span className="flex items-center space-x-1">
                                  {domain.gaps === 0 ? (
                                    <CheckCircle className="h-3 w-3" />
                                  ) : domain.gaps <= 3 ? (
                                    <TrendingUp className="h-3 w-3" />
                                  ) : (
                                    <AlertTriangle className="h-3 w-3" />
                                  )}
                                  <span>{domain.gaps} gaps</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs">
                          <div className="space-y-2 text-sm">
                            <div className="font-semibold">{framework.name} - {domain.name}</div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div>Maturity: {domain.maturity.toFixed(1)}</div>
                              <div>Score: {domain.score}%</div>
                              <div>Compliant: {domain.compliant}</div>
                              <div>Gaps: {domain.gaps}</div>
                            </div>
                            <div className="text-xs text-gray-600 border-t pt-2">
                              Click to view detailed control analysis
                            </div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
            <Info className="h-4 w-4" />
            <span>Legend - {selectedView.charAt(0).toUpperCase() + selectedView.slice(1)} Scale</span>
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            {getLegendItems().map((item, index) => (
              <div key={index} className="flex items-center space-x-2 text-xs">
                <div className={`w-4 h-4 rounded ${item.color}`} aria-hidden="true"></div>
                <div>
                  <div className="font-medium text-slate-900">{item.label}</div>
                  <div className="text-gray-600">{item.range}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary Statistics */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Heatmap Summary</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {filteredFrameworks.reduce((acc, f) => acc + f.domains.filter(d => d.maturity >= 4.0).length, 0)}
              </div>
              <div className="text-gray-600">Optimized Domains</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {filteredFrameworks.reduce((acc, f) => acc + f.domains.filter(d => d.maturity >= 3.0 && d.maturity < 4.0).length, 0)}
              </div>
              <div className="text-gray-600">Managed Domains</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {filteredFrameworks.reduce((acc, f) => acc + f.domains.filter(d => d.maturity >= 2.0 && d.maturity < 3.0).length, 0)}
              </div>
              <div className="text-gray-600">Developing Domains</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {filteredFrameworks.reduce((acc, f) => acc + f.domains.filter(d => d.maturity < 2.0).length, 0)}
              </div>
              <div className="text-gray-600">Critical Domains</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ComplianceHeatmap;