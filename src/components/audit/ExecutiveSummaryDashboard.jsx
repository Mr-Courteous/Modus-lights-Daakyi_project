import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  FileText,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Users,
  Target,
  Clock,
  Shield,
  Zap,
  Brain,
  Download,
  Share,
  Eye,
  BarChart3
} from 'lucide-react';

const ExecutiveSummaryDashboard = ({ auditId }) => {
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSection, setExpandedSection] = useState('overview');

  useEffect(() => {
    if (auditId) {
      fetchExecutiveSummary();
    }
  }, [auditId]);

  const fetchExecutiveSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const response = await fetch(`${backendUrl}/compliance-reporting/${auditId}/executive-summary?include_ai_insights=true`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setSummaryData(data);
    } catch (error) {
      console.error('Error fetching executive summary:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      setSummaryData(getMockExecutiveSummary());
    } finally {
      setLoading(false);
    }
  };

  const getMockExecutiveSummary = () => ({
    audit_id: auditId,
    report_generated_at: new Date().toISOString(),
    report_data: {
      id: "exec-summary-001",
      audit_id: auditId,
      report_title: "Executive Compliance Summary - January 2025",
      framework: "NIST CSF 2.0",
      compliance_status: "partial",
      overall_score: 78.5,
      executive_summary: `
        This executive summary provides a comprehensive overview of the organization's cybersecurity compliance 
        posture based on the NIST Cybersecurity Framework 2.0. The assessment reveals a strong foundation with 
        strategic opportunities for enhancement.
        
        **Current Status**: The organization demonstrates substantial progress in implementing cybersecurity controls, 
        achieving an overall compliance score of 78.5%. Key strengths include robust identity management protocols, 
        comprehensive incident response procedures, and effective governance structures.
        
        **Strategic Priorities**: Focus areas for the next quarter include enhancing supply chain security measures, 
        strengthening continuous monitoring capabilities, and expanding cybersecurity awareness training programs.
        
        **Risk Management**: Current risk exposure is well-managed with 23 identified gaps requiring attention. 
        Priority remediation efforts are recommended for 8 critical findings to maintain optimal security posture.
      `,
      key_findings: [
        "Strong identity and access management implementation (92% compliance)",
        "Effective incident response capabilities with documented procedures",
        "Well-established governance and risk management framework",
        "Comprehensive data protection controls in place",
        "Regular security awareness training programs active",
        "Robust network security monitoring and logging capabilities"
      ],
      critical_gaps: [
        "GAP-A1B2C3D4: Supply chain security assessment incomplete - requires vendor risk evaluation",
        "GAP-E5F6G7H8: Continuous monitoring automation needs enhancement - manual processes identified",
        "GAP-I9J0K1L2: Backup and recovery testing frequency below recommended standards",
        "GAP-M3N4O5P6: Third-party risk management documentation requires updates",
        "GAP-Q7R8S9T0: Security configuration management processes need standardization",
        "GAP-U1V2W3X4: Threat intelligence integration with security operations incomplete",
        "GAP-Y5Z6A7B8: Business continuity plan testing schedule requires optimization",
        "GAP-C9D0E1F2: Vulnerability management lifecycle documentation needs updating"
      ],
      remediation_priorities: [
        "Priority 1: Complete supply chain security assessment within 30 days",
        "Priority 2: Implement automated continuous monitoring tools within 45 days", 
        "Priority 3: Establish quarterly backup and recovery testing schedule",
        "Priority 4: Update third-party risk management framework by end of quarter",
        "Priority 5: Standardize security configuration management processes"
      ],
      timeline_forecast: {
        completion_probability: 0.87,
        estimated_completion: "2025-03-15",
        critical_path_risks: [
          "Board approval meeting scheduled during CEO travel period",
          "Key security engineer on planned vacation during critical phase"
        ],
        resource_requirements: {
          additional_fte: 1.5,
          budget_estimate: "$125,000",
          external_consultants: "2 specialists for 4 weeks"
        }
      },
      resource_requirements: {
        immediate_needs: [
          "Supply chain security specialist (6 weeks)",
          "Automation tools budget: $45,000",
          "Executive sponsor time commitment: 4 hours/week"
        ],
        long_term_investments: [
          "Security operations center enhancement: $200,000",
          "Additional security analyst position",
          "Advanced threat detection platform licensing"
        ]
      },
      ai_insights: {
        compliance_trajectory: "positive",
        risk_appetite_alignment: "well_aligned", 
        maturity_assessment: "developing_to_defined",
        benchmark_comparison: "above_industry_average",
        key_recommendations: [
          "Prioritize automation investments to improve efficiency and reduce manual processes",
          "Strengthen vendor risk management program to address supply chain vulnerabilities",
          "Enhance threat intelligence capabilities to proactively address emerging risks",
          "Consider security operations center consolidation for improved incident response"
        ],
        success_indicators: [
          "Compliance score trending upward (6.2% improvement over last quarter)",
          "Mean time to resolve security incidents decreased by 35%",
          "Employee security awareness scores increased to 94%",
          "Zero critical vulnerabilities in production systems for 90+ days"
        ]
      }
    },
    metadata: {
      data_sources: [
        "Assessment results from NIST CSF 2.0 evaluation",
        "Gap analysis findings from audit readiness tracker",
        "Milestone performance metrics and KPIs",
        "Risk forecast and timeline analysis",
        "Resource utilization and team performance data"
      ],
      ai_confidence: 0.91,
      last_data_refresh: new Date().toISOString(),
      report_version: "1.0"
    }
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'compliant': return 'bg-green-100 text-green-800 border-green-200';
      case 'partial': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'non_compliant': return 'bg-red-100 text-red-800 border-red-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading executive summary...</div>
      </div>
    );
  }

  if (error || !summaryData) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load executive summary data'}
        </AlertDescription>
      </Alert>
    );
  }

  const { report_data, metadata } = summaryData;

  return (
    <div className="space-y-6" role="main" aria-labelledby="executive-summary-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <FileText className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="executive-summary-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  {report_data.report_title}
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className={getStatusColor(report_data.compliance_status)}>
                    {report_data.compliance_status.replace('_', ' ').toUpperCase()}
                  </Badge>
                  <Badge variant="outline" className="text-purple-700 border-purple-300">
                    {report_data.framework}
                  </Badge>
                  <Badge className="bg-green-100 text-green-800 border-green-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-4xl font-bold ${getScoreColor(report_data.overall_score)}`}>
              {report_data.overall_score}%
            </div>
            <div className="text-sm text-gray-600">Overall Compliance</div>
            <div className="text-xs text-gray-500 mt-1">
              AI Confidence: {Math.round(metadata.ai_confidence * 100)}%
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button 
            size="sm" 
            className="bg-purple-600 hover:bg-purple-700 text-white"
            aria-label="Export executive summary"
          >
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            className="border-purple-300 text-purple-700 hover:bg-purple-50"
          >
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
        </div>
        <div className="text-sm text-gray-500">
          Last updated: {formatDate(metadata.last_data_refresh)}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Executive summary sections">
          {[
            { id: 'overview', name: 'Overview', icon: Target },
            { id: 'findings', name: 'Key Findings', icon: CheckCircle },
            { id: 'gaps', name: 'Critical Gaps', icon: AlertTriangle },
            { id: 'priorities', name: 'Priorities', icon: TrendingUp },
            { id: 'forecast', name: 'Timeline Forecast', icon: Calendar },
            { id: 'resources', name: 'Resources', icon: Users },
            { id: 'ai-insights', name: 'AI Insights', icon: Brain }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setExpandedSection(tab.id)}
              className={`${
                expandedSection === tab.id
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500`}
              aria-selected={expandedSection === tab.id}
              role="tab"
            >
              <tab.icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div role="tabpanel" aria-labelledby={`${expandedSection}-tab`}>
        {expandedSection === 'overview' && (
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-purple-600" />
                <span>Executive Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="prose max-w-none">
                {report_data.executive_summary.split('\n\n').map((paragraph, index) => (
                  <p key={index} className="text-gray-700 leading-relaxed mb-4">
                    {paragraph.trim()}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {expandedSection === 'findings' && (
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span>Key Findings</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {report_data.key_findings.map((finding, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg border border-green-200">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-800 leading-relaxed">{finding}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {expandedSection === 'gaps' && (
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
                <span>Critical Gaps</span>
                <Badge className="bg-orange-100 text-orange-800">
                  {report_data.critical_gaps.length} Items
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {report_data.critical_gaps.map((gap, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-800 leading-relaxed">{gap}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {expandedSection === 'priorities' && (
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <span>Remediation Priorities</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {report_data.remediation_priorities.map((priority, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium flex-shrink-0">
                      {index + 1}
                    </div>
                    <span className="text-gray-800 leading-relaxed">{priority}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {expandedSection === 'forecast' && (
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-purple-600" />
                  <span>Timeline Forecast</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Completion Probability</span>
                    <span className="text-lg font-bold text-green-600">
                      {Math.round(report_data.timeline_forecast.completion_probability * 100)}%
                    </span>
                  </div>
                  <Progress 
                    value={report_data.timeline_forecast.completion_probability * 100} 
                    className="h-2 bg-gray-200"
                  />
                  <div className="text-sm text-gray-600">
                    Estimated Completion: <span className="font-medium">{formatDate(report_data.timeline_forecast.estimated_completion)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-red-600" />
                  <span>Critical Path Risks</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {report_data.timeline_forecast.critical_path_risks.map((risk, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{risk}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {expandedSection === 'resources' && (
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-orange-600" />
                  <span>Immediate Needs</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {report_data.resource_requirements.immediate_needs.map((need, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <Target className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{need}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  <span>Long-term Investments</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {report_data.resource_requirements.long_term_investments.map((investment, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <BarChart3 className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{investment}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {expandedSection === 'ai-insights' && (
          <div className="space-y-6">
            <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-purple-600" />
                  <span>DAAKYI AI Insights</span>
                  <Badge className="bg-purple-100 text-purple-800">
                    {Math.round(metadata.ai_confidence * 100)}% Confidence
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Key Recommendations</h4>
                    <div className="space-y-2">
                      {report_data.ai_insights.key_recommendations.map((recommendation, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <Brain className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-700">{recommendation}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Success Indicators</h4>
                    <div className="space-y-2">
                      {report_data.ai_insights.success_indicators.map((indicator, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-700">{indicator}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
                  <div className="text-center p-3 bg-white rounded-lg border">
                    <div className="text-sm font-medium text-gray-700">Trajectory</div>
                    <div className="text-lg font-bold text-green-600 capitalize">
                      {report_data.ai_insights.compliance_trajectory}
                    </div>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border">
                    <div className="text-sm font-medium text-gray-700">Risk Alignment</div>
                    <div className="text-lg font-bold text-blue-600 capitalize">
                      {report_data.ai_insights.risk_appetite_alignment.replace('_', ' ')}
                    </div>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border">
                    <div className="text-sm font-medium text-gray-700">Maturity</div>
                    <div className="text-lg font-bold text-purple-600 capitalize">
                      {report_data.ai_insights.maturity_assessment.replace('_', ' ')}
                    </div>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border">
                    <div className="text-sm font-medium text-gray-700">Benchmark</div>
                    <div className="text-lg font-bold text-orange-600 capitalize">
                      {report_data.ai_insights.benchmark_comparison.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExecutiveSummaryDashboard;