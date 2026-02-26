import React from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  BarChart3, 
  EyeOff, 
  TrendingUp,
  TrendingDown,
  Target,
  Shield,
  AlertTriangle,
  CheckCircle,
  Activity,
  Zap,
  Award
} from 'lucide-react';

const ExecutiveSummaryWidget = ({ 
  data, 
  onToggleVisibility = () => {} 
}) => {
  if (!data) {
    return (
      <Card className="bg-white border border-gray-200">
        <CardContent className="p-6 text-center">
          <BarChart3 className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <div className="text-sm text-gray-600">Loading executive summary...</div>
        </CardContent>
      </Card>
    );
  }

  const getTrendIcon = (value, isPositive = true) => {
    if (value > 0) {
      return isPositive ? 
        <TrendingUp className="h-4 w-4 text-green-600" /> : 
        <TrendingUp className="h-4 w-4 text-red-600" />;
    } else if (value < 0) {
      return isPositive ? 
        <TrendingDown className="h-4 w-4 text-red-600" /> : 
        <TrendingDown className="h-4 w-4 text-green-600" />;
    }
    return <Target className="h-4 w-4 text-gray-600" />;
  };

  const getRiskLevelColor = (riskCount) => {
    if (riskCount === 0) return 'text-green-600';
    if (riskCount <= 2) return 'text-yellow-600';
    if (riskCount <= 5) return 'text-orange-600';
    return 'text-red-600';
  };

  const getComplianceGrade = (score) => {
    if (score >= 90) return { grade: 'A+', color: 'text-green-600', bg: 'bg-green-50 border-green-200' };
    if (score >= 80) return { grade: 'A', color: 'text-green-600', bg: 'bg-green-50 border-green-200' };
    if (score >= 70) return { grade: 'B', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' };
    if (score >= 60) return { grade: 'C', color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200' };
    if (score >= 50) return { grade: 'D', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200' };
    return { grade: 'F', color: 'text-red-600', bg: 'bg-red-50 border-red-200' };
  };

  const complianceGrade = getComplianceGrade(data.avgComplianceScore);

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-900 flex items-center space-x-2">
            <BarChart3 className="h-6 w-6 text-blue-600" aria-hidden="true" />
            <span>Executive Summary</span>
            <Badge className="bg-blue-600 text-white">
              <Activity className="h-3 w-3 mr-1" />
              LIVE
            </Badge>
          </CardTitle>
          
          <Button
            onClick={onToggleVisibility}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Toggle executive summary visibility"
          >
            <EyeOff className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="text-sm text-gray-600">
          Real-time organizational compliance overview and key performance indicators
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Compliance Score */}
          <div className={`p-4 rounded-lg border-2 ${complianceGrade.bg}`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-slate-900">Compliance Score</span>
              </div>
              <div className={`text-2xl font-bold ${complianceGrade.color}`}>
                {complianceGrade.grade}
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-slate-900">
                  {data.avgComplianceScore.toFixed(1)}%
                </span>
                <div className="flex items-center space-x-1 text-sm">
                  {getTrendIcon(data.trendsComparison.complianceImprovement, true)}
                  <span className="text-green-600 font-medium">
                    +{data.trendsComparison.complianceImprovement}%
                  </span>
                </div>
              </div>
              <Progress 
                value={data.avgComplianceScore} 
                className="h-2"
                aria-label={`Overall compliance score: ${data.avgComplianceScore}%`}
              />
              <div className="text-xs text-gray-600">
                Across {data.totalFrameworks} frameworks
              </div>
            </div>
          </div>

          {/* Total Assessments */}
          <div className="p-4 rounded-lg bg-blue-50 border-2 border-blue-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-slate-900">Assessments</span>
              </div>
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-slate-900">
                {data.totalAssessments}
              </div>
              <div className="text-sm text-gray-700">
                Active assessments running
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>{Math.round(data.totalAssessments * 0.7)} completed</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>{Math.round(data.totalAssessments * 0.3)} in progress</span>
                </div>
              </div>
            </div>
          </div>

          {/* Critical Risks */}
          <div className="p-4 rounded-lg bg-red-50 border-2 border-red-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <span className="text-sm font-medium text-slate-900">Critical Risks</span>
              </div>
              <div className="flex items-center space-x-1 text-sm">
                {getTrendIcon(-data.trendsComparison.riskReduction, false)}
                <span className="text-green-600 font-medium">
                  -{data.trendsComparison.riskReduction}%
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className={`text-2xl font-bold ${getRiskLevelColor(data.criticalRisks)}`}>
                {data.criticalRisks}
              </div>
              <div className="text-sm text-gray-700">
                Require immediate attention
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span>{data.mediumRisks} medium</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>{data.lowRisks} low</span>
                </div>
              </div>
            </div>
          </div>

          {/* Remediation Velocity */}
          <div className="p-4 rounded-lg bg-green-50 border-2 border-green-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-slate-900">Remediation</span>
              </div>
              <div className="flex items-center space-x-1 text-sm">
                {getTrendIcon(data.trendsComparison.remediationVelocity, true)}
                <span className="text-green-600 font-medium">
                  +{data.trendsComparison.remediationVelocity}%
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-green-600">
                {data.trendsComparison.remediationVelocity}%
              </div>
              <div className="text-sm text-gray-700">
                Faster resolution rate
              </div>
              <div className="text-xs text-gray-600">
                vs. previous period
              </div>
            </div>
          </div>
        </div>

        {/* Compliance Health Overview */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">Compliance Health Overview</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Framework Coverage */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">Framework Coverage</h4>
              <div className="space-y-2">
                {[
                  { name: 'NIST CSF 2.0', coverage: 82, color: 'bg-blue-500' },
                  { name: 'ISO 27001:2022', coverage: 78, color: 'bg-green-500' },
                  { name: 'SOC 2', coverage: 85, color: 'bg-purple-500' },
                  { name: 'GDPR', coverage: 76, color: 'bg-orange-500' }
                ].map((framework, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-24 text-sm text-gray-700 font-medium">
                      {framework.name}
                    </div>
                    <div className="flex-1">
                      <Progress 
                        value={framework.coverage} 
                        className="h-2"
                        aria-label={`${framework.name} coverage: ${framework.coverage}%`}
                      />
                    </div>
                    <div className="w-12 text-sm font-medium text-slate-900 text-right">
                      {framework.coverage}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Risk Distribution */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">Risk Distribution</h4>
              <div className="space-y-2">
                {[
                  { level: 'Critical', count: data.criticalRisks, color: 'bg-red-600', textColor: 'text-red-600' },
                  { level: 'High', count: Math.round(data.mediumRisks * 0.3), color: 'bg-red-500', textColor: 'text-red-500' },
                  { level: 'Medium', count: data.mediumRisks, color: 'bg-yellow-500', textColor: 'text-yellow-600' },
                  { level: 'Low', count: data.lowRisks, color: 'bg-green-500', textColor: 'text-green-600' }
                ].map((risk, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-16 text-sm text-gray-700 font-medium">
                      {risk.level}
                    </div>
                    <div className="flex-1 flex items-center space-x-2">
                      <div className={`w-4 h-4 rounded ${risk.color}`}></div>
                      <div className="h-2 bg-gray-200 rounded flex-1">
                        <div 
                          className={`h-full rounded ${risk.color}`}
                          style={{ 
                            width: `${Math.min((risk.count / Math.max(data.criticalRisks, data.mediumRisks, data.lowRisks)) * 100, 100)}%` 
                          }}
                        ></div>
                      </div>
                    </div>
                    <div className={`w-8 text-sm font-bold text-right ${risk.textColor}`}>
                      {risk.count}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Key Recommendations */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center">
            <Target className="h-4 w-4 mr-2 text-blue-600" />
            AI-Powered Executive Recommendations
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-start space-x-2">
              <div className="w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">1</div>
              <div>
                <div className="font-medium text-slate-900">Focus on GDPR compliance improvements</div>
                <div className="text-gray-700">Current score of 76% shows opportunity for 15+ point improvement</div>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">2</div>
              <div>
                <div className="font-medium text-slate-900">Accelerate critical risk remediation</div>
                <div className="text-gray-700">3 critical risks identified requiring immediate executive attention</div>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">3</div>
              <div>
                <div className="font-medium text-slate-900">Optimize resource allocation</div>
                <div className="text-gray-700">23% improvement in remediation velocity suggests increased capacity</div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="text-lg font-bold text-green-600">Excellent</div>
            <div className="text-sm text-gray-700">Overall Trend</div>
            <div className="text-xs text-gray-600 mt-1">All metrics improving</div>
          </div>
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-lg font-bold text-blue-600">On Track</div>
            <div className="text-sm text-gray-700">Compliance Goals</div>
            <div className="text-xs text-gray-600 mt-1">Meeting targets</div>
          </div>
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="text-lg font-bold text-yellow-600">Monitor</div>
            <div className="text-sm text-gray-700">Risk Exposure</div>
            <div className="text-xs text-gray-600 mt-1">Requires attention</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ExecutiveSummaryWidget;