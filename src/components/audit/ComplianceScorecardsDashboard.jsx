import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  BarChart3,
  Target,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Users,
  Shield,
  Eye,
  Filter,
  Download,
  Zap,
  Brain,
  Settings,
  Building,
  User
} from 'lucide-react';

const ComplianceScorecardsDashboard = ({ auditId }) => {
  const [scorecardData, setScorecardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFramework, setSelectedFramework] = useState('NIST CSF 2.0');
  const [groupingView, setGroupingView] = useState('category');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (auditId) {
      fetchScorecardData();
    }
  }, [auditId, selectedFramework, groupingView]);

  const fetchScorecardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const queryParams = new URLSearchParams({
        framework: selectedFramework,
        grouping: groupingView,
        include_departments: 'true',
        include_owners: 'true'
      });
      
      const response = await fetch(`${backendUrl}/compliance-reporting/${auditId}/scorecard?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setScorecardData(data);
    } catch (error) {
      console.error('Error fetching scorecard data:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      setScorecardData(getMockScorecardData());
    } finally {
      setLoading(false);
    }
  };

  const getMockScorecardData = () => ({
    audit_id: auditId,
    scorecard_generated_at: new Date().toISOString(),
    scorecard_data: {
      id: "scorecard-001",
      audit_id: auditId,
      framework: selectedFramework,
      category_scores: {
        "Identify": {
          score: 85.2,
          status: "compliant",
          total_controls: 12,
          implemented: 10,
          partial: 2,
          not_implemented: 0,
          risk_level: "low"
        },
        "Protect": {
          score: 78.9,
          status: "partial",
          total_controls: 15,
          implemented: 11,
          partial: 3,
          not_implemented: 1,
          risk_level: "medium"
        },
        "Detect": {
          score: 82.4,
          status: "compliant",
          total_controls: 8,
          implemented: 6,
          partial: 2,
          not_implemented: 0,
          risk_level: "low"
        },
        "Respond": {
          score: 74.1,
          status: "partial",
          total_controls: 10,
          implemented: 7,
          partial: 2,
          not_implemented: 1,
          risk_level: "medium"
        },
        "Recover": {
          score: 71.6,
          status: "partial",
          total_controls: 6,
          implemented: 4,
          partial: 1,
          not_implemented: 1,
          risk_level: "medium"
        },
        "Govern": {
          score: 89.3,
          status: "compliant",
          total_controls: 9,
          implemented: 8,
          partial: 1,
          not_implemented: 0,
          risk_level: "low"
        }
      },
      control_scores: {
        "ID.AM-1": { score: 95.0, status: "pass", evidence_count: 3 },
        "ID.AM-2": { score: 87.5, status: "pass", evidence_count: 2 },
        "ID.AM-3": { score: 78.0, status: "partial", evidence_count: 1 },
        "PR.AC-1": { score: 92.0, status: "pass", evidence_count: 4 },
        "PR.AC-2": { score: 65.0, status: "fail", evidence_count: 0 },
        "PR.DS-1": { score: 88.5, status: "pass", evidence_count: 3 },
        "DE.AE-1": { score: 91.0, status: "pass", evidence_count: 2 },
        "DE.CM-1": { score: 84.5, status: "pass", evidence_count: 3 },
        "RS.RP-1": { score: 79.0, status: "partial", evidence_count: 1 },
        "RC.RP-1": { score: 73.5, status: "partial", evidence_count: 1 },
        "GV.OC-1": { score: 96.0, status: "pass", evidence_count: 4 },
        "GV.RM-1": { score: 85.5, status: "pass", evidence_count: 3 }
      },
      overall_metrics: {
        total_controls_assessed: 60,
        controls_passed: 38,
        controls_partial: 15,
        controls_failed: 7,
        evidence_artifacts: 127,
        gaps_identified: 23,
        gaps_remediated: 15,
        assessment_coverage: 0.95,
        data_quality_score: 0.91
      },
      compliance_percentage: 78.5,
      risk_score: 35.2,
      maturity_level: "defined",
      pass_fail_summary: {
        pass: 38,
        fail: 7,
        in_progress: 12,
        not_applicable: 3
      },
      department_breakdown: {
        "IT Operations": {
          score: 82.3,
          controls: 25,
          status: "compliant",
          gaps: 8
        },
        "Information Security": {
          score: 89.1,
          controls: 20,
          status: "compliant",
          gaps: 3
        },
        "Risk Management": {
          score: 75.8,
          controls: 10,
          status: "partial",
          gaps: 7
        },
        "Human Resources": {
          score: 68.2,
          controls: 5,
          status: "partial",
          gaps: 5
        }
      },
      owner_breakdown: {
        "Sarah Chen (CISO)": {
          score: 91.5,
          controls: 15,
          status: "compliant",
          gaps: 2
        },
        "Michael Rodriguez (Security Engineer)": {
          score: 78.9,
          controls: 20,
          status: "partial",
          gaps: 8
        },
        "Jennifer Park (Compliance Manager)": {
          score: 85.4,
          controls: 12,
          status: "compliant",
          gaps: 4
        },
        "David Kim (IT Auditor)": {
          score: 72.1,
          controls: 8,
          status: "partial",
          gaps: 6
        },
        "Lisa Thompson (Technical Writer)": {
          score: 95.0,
          controls: 5,
          status: "compliant",
          gaps: 3
        }
      }
    },
    visual_indicators: {
      overall_status: "partial_compliance",
      trending: "improving",
      priority_areas: ["Protect", "Respond", "Recover"],
      strengths: ["Govern", "Identify", "Detect"],
      recommendations: [
        "Focus remediation efforts on PR.AC-2 control implementation",
        "Enhance incident response procedures for RS.RP-1",
        "Strengthen business continuity planning for RC.RP-1",
        "Improve HR department compliance training and documentation"
      ]
    },
    export_options: {
      available_formats: ["pdf", "xlsx", "pptx"],
      grouping_options: ["category", "department", "owner", "control"],
      filter_options: ["status", "risk_level", "department", "owner"]
    }
  });

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'compliant':
      case 'pass':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'partial':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'fail':
      case 'non_compliant':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'not_applicable':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading compliance scorecards...</div>
      </div>
    );
  }

  if (error || !scorecardData) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load compliance scorecard data'}
        </AlertDescription>
      </Alert>
    );
  }

  const { scorecard_data, visual_indicators } = scorecardData;

  return (
    <div className="space-y-6" role="main" aria-labelledby="scorecards-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <BarChart3 className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="scorecards-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  Compliance Scorecards Dashboard
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className={getStatusColor(visual_indicators.overall_status)}>
                    {visual_indicators.overall_status.replace('_', ' ').toUpperCase()}
                  </Badge>
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {scorecard_data.framework}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-4xl font-bold ${getScoreColor(scorecard_data.compliance_percentage)}`}>
              {scorecard_data.compliance_percentage}%
            </div>
            <div className="text-sm text-gray-600">Overall Compliance</div>
            <div className="flex items-center text-xs text-gray-500 mt-1">
              {visual_indicators.trending === 'improving' ? (
                <>
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  <span>Improving</span>
                </>
              ) : (
                <>
                  <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                  <span>Declining</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Controls and Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div className="flex items-center space-x-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Framework</label>
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={selectedFramework}
              onChange={(e) => setSelectedFramework(e.target.value)}
              aria-label="Select compliance framework"
            >
              <option value="NIST CSF 2.0">NIST CSF 2.0</option>
              <option value="ISO 27001:2022">ISO 27001:2022</option>
              <option value="SOC 2">SOC 2</option>
              <option value="GDPR">GDPR</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Group By</label>
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={groupingView}
              onChange={(e) => setGroupingView(e.target.value)}
              aria-label="Select grouping view"
            >
              <option value="category">Category</option>
              <option value="department">Department</option>
              <option value="owner">Owner</option>
              <option value="control">Control</option>
            </select>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button size="sm" variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
          <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
            <Download className="h-4 w-4 mr-2" />
            Export Scorecard
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50 p-4 shadow-apple-sm">
        <div className="flex items-center justify-start space-x-1 overflow-x-auto scrollbar-hide" role="tablist" aria-label="Scorecard sections">
          {[
            { id: 'overview', name: 'Overview', icon: Target },
            { id: 'categories', name: 'Categories', icon: BarChart3 },
            { id: 'departments', name: 'Departments', icon: Building },
            { id: 'owners', name: 'Owners', icon: Users },
            { id: 'controls', name: 'Controls', icon: Shield }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`
                group relative inline-flex items-center justify-center whitespace-nowrap px-4 py-2.5 text-sm font-medium 
                transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 
                focus-visible:ring-purple-500 focus-visible:ring-offset-1 rounded-lg min-h-[2.75rem]
                ${activeTab === tab.id
                  ? 'bg-white text-purple-700 shadow-apple-sm border border-purple-200/50 ring-1 ring-purple-100' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 border border-transparent hover:border-gray-200/50'
                }
                backdrop-blur-sm
              `}
            >
              {activeTab === tab.id && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-50/80 to-blue-50/80 rounded-lg border border-purple-200/30" />
              )}
              
              <div className="relative flex items-center space-x-2 z-10">
                <tab.icon className={`h-4 w-4 transition-colors duration-150 ${
                  activeTab === tab.id ? 'text-purple-600' : 'text-gray-500 group-hover:text-gray-700'
                }`} aria-hidden="true" />
                <span className="font-medium">{tab.name}</span>
              </div>
              
              {activeTab !== tab.id && (
                <div className="absolute inset-0 bg-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div role="tabpanel" aria-labelledby={`${activeTab}-tab`}>
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        {scorecard_data.pass_fail_summary.pass}
                      </div>
                      <div className="text-sm font-medium text-gray-700">Controls Passed</div>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-red-600">
                        {scorecard_data.pass_fail_summary.fail}
                      </div>
                      <div className="text-sm font-medium text-gray-700">Controls Failed</div>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">
                        {scorecard_data.pass_fail_summary.in_progress}
                      </div>
                      <div className="text-sm font-medium text-gray-700">In Progress</div>
                    </div>
                    <Settings className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-purple-600">
                        {scorecard_data.overall_metrics.evidence_artifacts}
                      </div>
                      <div className="text-sm font-medium text-gray-700">Evidence Items</div>
                    </div>
                    <Eye className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Visual Indicators */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    <span>Strengths</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {visual_indicators.strengths.map((strength, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span className="font-medium text-gray-900">{strength}</span>
                        </div>
                        <div className={`text-lg font-bold ${getScoreColor(scorecard_data.category_scores[strength]?.score || 0)}`}>
                          {scorecard_data.category_scores[strength]?.score?.toFixed(1) || 'N/A'}%
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                    <span>Priority Areas</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {visual_indicators.priority_areas.map((area, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <AlertTriangle className="h-5 w-5 text-orange-600" />
                          <span className="font-medium text-gray-900">{area}</span>
                        </div>
                        <div className={`text-lg font-bold ${getScoreColor(scorecard_data.category_scores[area]?.score || 0)}`}>
                          {scorecard_data.category_scores[area]?.score?.toFixed(1) || 'N/A'}%
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* AI Recommendations */}
            <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-purple-600" />
                  <span>DAAKYI AI Recommendations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {visual_indicators.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex items-start space-x-3 p-4 bg-white rounded-lg border">
                      <div className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium flex-shrink-0">
                        {index + 1}
                      </div>
                      <span className="text-gray-800 leading-relaxed">{recommendation}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="grid gap-6">
            {Object.entries(scorecard_data.category_scores).map(([category, data]) => (
              <Card key={category} className="bg-white border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-[#1a1b3a]">{category}</h3>
                        <Badge className={getStatusColor(data.status)}>
                          {data.status.toUpperCase()}
                        </Badge>
                        <Badge className={getRiskColor(data.risk_level)}>
                          {data.risk_level.toUpperCase()} RISK
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        {data.total_controls} controls • {data.implemented} implemented • {data.partial} partial • {data.not_implemented} not implemented
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-3xl font-bold ${getScoreColor(data.score)}`}>
                        {data.score.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-500">Score</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Implementation Progress</span>
                      <span className="font-medium">
                        {Math.round((data.implemented + data.partial * 0.5) / data.total_controls * 100)}%
                      </span>
                    </div>
                    <Progress 
                      value={(data.implemented + data.partial * 0.5) / data.total_controls * 100} 
                      className="h-2 bg-gray-200"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div className="text-center p-3 bg-green-50 rounded border">
                      <div className="text-lg font-bold text-green-600">{data.implemented}</div>
                      <div className="text-xs text-gray-600">Implemented</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded border">
                      <div className="text-lg font-bold text-yellow-600">{data.partial}</div>
                      <div className="text-xs text-gray-600">Partial</div>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded border">
                      <div className="text-lg font-bold text-red-600">{data.not_implemented}</div>
                      <div className="text-xs text-gray-600">Not Implemented</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {activeTab === 'departments' && (
          <div className="grid gap-6">
            {Object.entries(scorecard_data.department_breakdown).map(([department, data]) => (
              <Card key={department} className="bg-white border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <Building className="h-5 w-5 text-purple-600" />
                        <h3 className="text-lg font-semibold text-[#1a1b3a]">{department}</h3>
                        <Badge className={getStatusColor(data.status)}>
                          {data.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        {data.controls} controls • {data.gaps} gaps identified
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${getScoreColor(data.score)}`}>
                        {data.score.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-500">Department Score</div>
                    </div>
                  </div>
                  <Progress value={data.score} className="mt-4 h-2 bg-gray-200" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {activeTab === 'owners' && (
          <div className="grid gap-6">
            {Object.entries(scorecard_data.owner_breakdown).map(([owner, data]) => (
              <Card key={owner} className="bg-white border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <User className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-[#1a1b3a]">{owner}</h3>
                        <Badge className={getStatusColor(data.status)}>
                          {data.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        {data.controls} controls owned • {data.gaps} gaps to address
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${getScoreColor(data.score)}`}>
                        {data.score.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-500">Performance Score</div>
                    </div>
                  </div>
                  <Progress value={data.score} className="mt-4 h-2 bg-gray-200" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {activeTab === 'controls' && (
          <div className="grid gap-4">
            {Object.entries(scorecard_data.control_scores).map(([controlId, data]) => (
              <Card key={controlId} className="bg-white border border-gray-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Shield className="h-5 w-5 text-gray-500" />
                      <div>
                        <h4 className="font-medium text-gray-900">{controlId}</h4>
                        <div className="text-sm text-gray-500">
                          {data.evidence_count} evidence artifacts
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge className={getStatusColor(data.status)}>
                        {data.status.toUpperCase()}
                      </Badge>
                      <div className={`text-lg font-bold ${getScoreColor(data.score)}`}>
                        {data.score.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ComplianceScorecardsDashboard;