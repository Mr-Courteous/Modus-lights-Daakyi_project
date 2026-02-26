import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Eye,
  Edit,
  Filter,
  Download,
  Search,
  MapPin,
  Target,
  Users,
  Calendar,
  FileText,
  Zap,
  BarChart3
} from 'lucide-react';

const EvidenceGapAnalysis = ({ auditId }) => {
  const [gapData, setGapData] = useState(null);
  const [mappingData, setMappingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('overview'); // overview, gaps, mapping, insights
  const [severityFilter, setSeverityFilter] = useState('all');
  const [frameworkFilter, setFrameworkFilter] = useState('all');
  const [selectedGap, setSelectedGap] = useState(null);

  useEffect(() => {
    fetchGapAnalysisData();
  }, [auditId, severityFilter, frameworkFilter]);

  const fetchGapAnalysisData = async () => {
    try {
      setLoading(true);
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      const token = localStorage.getItem('daakyi_token');

      if (!token || !backendUrl) {
        console.warn('Missing token or backend URL for gap analysis');
        setLoading(false);
        return;
      }

      // Build query params for optional framework filter
      const params = new URLSearchParams();
      if (frameworkFilter !== 'all') params.append('frameworks', frameworkFilter);

      const gapResponse = await fetch(`${backendUrl}/api/ai-gap-analysis/detect?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (gapResponse.ok) {
        const apiData = await gapResponse.json();

        // Transform the API response to match the component's expected format
        const transformedGapData = {
          audit_id: auditId || apiData.analysis_id,
          analysis_timestamp: apiData.generated_at || new Date().toISOString(),
          summary: {
            total_gaps: apiData.total_gaps_identified || 0,
            critical_gaps: apiData.gaps_by_severity?.critical || 0,
            high_priority_gaps: apiData.gaps_by_severity?.high || 0,
            medium_priority_gaps: apiData.gaps_by_severity?.medium || 0,
            low_priority_gaps: (apiData.gaps_by_severity?.low || 0) + (apiData.gaps_by_severity?.info || 0),
            overall_coverage_score: apiData.overall_risk_score ? (10 - apiData.overall_risk_score) / 10 : 0.5,
            evidence_completion_rate: apiData.gaps?.length > 0
              ? apiData.gaps.reduce((sum, g) => sum + (g.ai_confidence || 0), 0) / apiData.gaps.length
              : 0,
            estimated_remediation_days: apiData.gaps?.reduce((sum, g) => sum + (g.estimated_effort_days || 0), 0) || 0,
            framework_distribution: apiData.frameworks_analyzed?.reduce((acc, fw) => {
              acc[fw] = apiData.gaps?.filter(g => g.affected_frameworks?.includes(fw)).length || 0;
              return acc;
            }, {}) || {},
            maturity_assessment: {
              average_current_maturity: apiData.overall_risk_score ? Math.max(1, 5 - apiData.overall_risk_score / 2) : 3.0,
              average_target_maturity: 4.5,
              maturity_gap: apiData.overall_risk_score ? apiData.overall_risk_score / 2 : 1.0
            }
          },
          gaps: (apiData.gaps || []).map(gap => ({
            gap_id: gap.id,
            control_id: gap.missing_controls?.[0] || 'N/A',
            control_title: gap.title,
            framework: gap.affected_frameworks?.[0] || 'Unknown',
            severity: gap.severity,
            gap_description: gap.description,
            evidence_required: gap.success_criteria || [],
            evidence_provided: gap.remediation_steps?.slice(0, 2) || [],
            evidence_sufficiency_score: gap.ai_confidence || 0,
            remediation_timeline: gap.estimated_effort_days || 0,
            remediation_effort: gap.severity === 'critical' ? 'high' : gap.severity === 'high' ? 'medium' : 'low',
            business_impact: gap.severity === 'critical' ? 'critical' : gap.risk_category || 'compliance',
            current_maturity_level: gap.risk_score > 7 ? 2 : gap.risk_score > 4 ? 3 : 4,
            target_maturity_level: 4,
            assigned_to: [],
            engagement_id: gap.engagement_id || null,
            engagement_name: gap.engagement_name || null
          })),
          ai_insights: {
            priority_recommendation: apiData.ai_insights?.[0] || 'No insights available',
            efficiency_tip: apiData.ai_insights?.[2] || 'Complete gap analysis to see efficiency recommendations',
            risk_assessment: apiData.ai_insights?.[4] || `${apiData.total_gaps_identified || 0} gaps identified`
          }
        };

        setGapData(transformedGapData);

        // Build mapping data from the gap response
        const transformedMappingData = {
          audit_id: auditId || apiData.analysis_id,
          mapping_timestamp: new Date().toISOString(),
          statistics: {
            total_controls_analyzed: apiData.gaps?.length || 0,
            average_coverage_percentage: apiData.overall_risk_score ? (10 - apiData.overall_risk_score) * 10 : 50,
            gap_distribution: {
              no_gap: 0,
              minor_gap: apiData.gaps_by_severity?.low || 0,
              major_gap: (apiData.gaps_by_severity?.medium || 0) + (apiData.gaps_by_severity?.high || 0),
              critical_gap: apiData.gaps_by_severity?.critical || 0
            },
            evidence_artifacts_total: apiData.gaps?.reduce((sum, g) => sum + (g.missing_controls?.length || 0), 0) || 0
          },
          control_mappings: (apiData.gaps || []).map(gap => ({
            control_id: gap.missing_controls?.[0] || gap.id,
            control_title: gap.title,
            framework: gap.affected_frameworks?.[0] || 'Unknown',
            evidence_requirements: gap.success_criteria || [],
            evidence_artifacts: gap.remediation_steps?.map((step, idx) => ({
              id: `evidence-${gap.id}-${idx}`,
              name: step.substring(0, 60),
              status: 'pending_review',
              upload_date: new Date().toISOString().split('T')[0]
            })) || [],
            coverage_percentage: (gap.ai_confidence || 0) * 100,
            gap_status: gap.severity === 'critical' ? 'critical_gap' : gap.severity === 'high' ? 'major_gap' : 'minor_gap',
            last_reviewed: new Date().toISOString(),
            reviewer_notes: gap.description
          })),
          ai_insights: {
            coverage_trend: apiData.overall_risk_score > 6 ? 'needs_attention' : 'on_track',
            priority_controls: apiData.gaps?.slice(0, 3).map(g => g.missing_controls?.[0] || g.id) || [],
            recommendation: apiData.ai_insights?.[3] || 'Review identified gaps'
          }
        };

        setMappingData(transformedMappingData);
      } else {
        console.error('Gap analysis API returned error:', gapResponse.status);
      }
    } catch (error) {
      console.error('Error fetching gap analysis data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: 'from-red-600 to-red-700',
      high: 'from-orange-500 to-orange-600',
      medium: 'from-yellow-500 to-yellow-600',
      low: 'from-blue-500 to-blue-600'
    };
    return colors[severity] || colors.medium;
  };

  const getSeverityTextColor = (severity) => {
    const colors = {
      critical: 'text-red-700',
      high: 'text-orange-700',
      medium: 'text-yellow-700',
      low: 'text-blue-700'
    };
    return colors[severity] || colors.medium;
  };

  const getGapStatusColor = (status) => {
    const colors = {
      no_gap: 'bg-green-100 text-green-800',
      minor_gap: 'bg-yellow-100 text-yellow-800',
      major_gap: 'bg-orange-100 text-orange-800',
      critical_gap: 'bg-red-100 text-red-800'
    };
    return colors[status] || colors.minor_gap;
  };

  const GapOverviewSection = () => (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Gaps</p>
                <p className="text-3xl font-bold text-gray-900">{gapData?.summary?.total_gaps || 0}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingDown className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600">2 resolved this week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Critical Gaps</p>
                <p className="text-3xl font-bold text-red-700">{gapData?.summary?.critical_gaps || 0}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
            <div className="mt-4 flex items-center text-sm">
              <Clock className="h-4 w-4 text-red-500 mr-1" />
              <span className="text-red-600">Immediate attention required</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Coverage Score</p>
                <p className="text-3xl font-bold text-purple-700">{Math.round((gapData?.summary?.overall_coverage_score || 0.74) * 100)}%</p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-4">
              <Progress value={(gapData?.summary?.overall_coverage_score || 0.74) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Est. Remediation</p>
                <p className="text-3xl font-bold text-blue-700">{gapData?.summary?.estimated_remediation_days || 45}</p>
                <p className="text-sm text-gray-500">days</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-blue-500 mr-1" />
              <span className="text-blue-600">On track for target date</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights Alert */}
      <Alert className="border-purple-200 bg-purple-50">
        <Zap className="h-4 w-4 text-purple-600" />
        <AlertDescription className="text-purple-800">
          <strong>DAAKYI AI Insight:</strong> {gapData?.ai_insights?.priority_recommendation}
        </AlertDescription>
      </Alert>

      {/* Severity Distribution Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="mr-2 h-5 w-5 text-purple-600" />
            Gap Severity Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { severity: 'critical', count: gapData?.summary?.critical_gaps || 0, color: 'bg-red-500' },
              { severity: 'high', count: gapData?.summary?.high_priority_gaps || 0, color: 'bg-orange-500' },
              { severity: 'medium', count: gapData?.summary?.medium_priority_gaps || 0, color: 'bg-yellow-500' },
              { severity: 'low', count: gapData?.summary?.low_priority_gaps || 0, color: 'bg-blue-500' }
            ].map(({ severity, count, color }) => (
              <div key={severity} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-4 h-4 rounded ${color}`}></div>
                  <span className="capitalize font-medium text-gray-700">{severity}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-gray-900 font-semibold">{count}</span>
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${color}`}
                      style={{ width: `${(count / (gapData?.summary?.total_gaps || 1)) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const GapDetailsSection = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filters:</span>
        </div>
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          value={frameworkFilter}
          onChange={(e) => setFrameworkFilter(e.target.value)}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="all">All Frameworks</option>
          <option value="NIST CSF 2.0">NIST CSF 2.0</option>
          <option value="ISO 27001:2022">ISO 27001:2022</option>
          <option value="SOC 2">SOC 2</option>
          <option value="GDPR">GDPR</option>
        </select>
      </div>

      {/* Gap Cards */}
      <div className="space-y-4">
        {gapData?.gaps?.map((gap) => (
          <Card key={gap.gap_id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <Badge variant="outline" className="font-mono text-sm">
                      {gap.gap_id}
                    </Badge>
                    <Badge className={`${getSeverityColor(gap.severity)} text-white`}>
                      {gap.severity.toUpperCase()}
                    </Badge>
                    <Badge variant="outline">
                      {gap.framework}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {gap.control_id}: {gap.control_title}
                  </h3>
                  <p className="text-gray-600 mb-3">{gap.gap_description}</p>
                </div>
                <div className="flex space-x-2 ml-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedGap(gap)}
                    className="text-purple-600 hover:text-purple-700"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-gray-700"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Evidence Sufficiency</p>
                  <div className="flex items-center space-x-2">
                    <Progress value={gap.evidence_sufficiency_score * 100} className="h-2 flex-1" />
                    <span className="text-sm font-semibold text-gray-700">
                      {Math.round(gap.evidence_sufficiency_score * 100)}%
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Remediation Timeline</p>
                  <p className="text-lg font-semibold text-gray-900">{gap.remediation_timeline} days</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Current Maturity</p>
                  <p className="text-lg font-semibold text-gray-900">{gap.current_maturity_level}/5</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Target Maturity</p>
                  <p className="text-lg font-semibold text-gray-900">{gap.target_maturity_level}/5</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    Evidence: {gap.evidence_provided?.length || 0}/{gap.evidence_required?.length || 0}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    Assigned: {gap.assigned_to?.length || 0} team members
                  </span>
                </div>
                {gap.milestone_dependency && (
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      Milestone: {gap.milestone_dependency}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  {gap.evidence_required?.slice(0, 3).map((evidence, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {evidence}
                    </Badge>
                  ))}
                  {gap.evidence_required?.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{gap.evidence_required.length - 3} more
                    </Badge>
                  )}
                </div>
                <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
                  Update Gap
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const ControlMappingSection = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPin className="mr-2 h-5 w-5 text-purple-600" />
            Control-to-Evidence Mapping
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mappingData?.control_mappings?.map((mapping) => (
              <Card key={mapping.control_id} className="border border-gray-200">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-semibold text-gray-900">
                          {mapping.control_id}: {mapping.control_title}
                        </h4>
                        <Badge className={getGapStatusColor(mapping.gap_status)}>
                          {mapping.gap_status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{mapping.framework}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-purple-700">
                        {Math.round(mapping.coverage_percentage)}%
                      </p>
                      <p className="text-sm text-gray-500">Coverage</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <Progress value={mapping.coverage_percentage} className="h-3" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Evidence Required:</p>
                      <div className="space-y-1">
                        {mapping.evidence_requirements?.map((req, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <CheckCircle className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{req}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Evidence Artifacts:</p>
                      <div className="space-y-1">
                        {mapping.evidence_artifacts?.map((artifact) => (
                          <div key={artifact.id} className="flex items-center space-x-2">
                            <FileText className="h-4 w-4 text-blue-500" />
                            <span className="text-sm text-gray-600">{artifact.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {artifact.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {mapping.reviewer_notes && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                      <p className="text-sm text-yellow-800">
                        <strong>Reviewer Notes:</strong> {mapping.reviewer_notes}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const AIInsightsSection = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Zap className="mr-2 h-5 w-5 text-purple-600" />
            DAAKYI AI-Powered Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert className="border-purple-200 bg-purple-50">
            <Zap className="h-4 w-4 text-purple-600" />
            <AlertDescription className="text-purple-800">
              <strong>Priority Recommendation:</strong> {gapData?.ai_insights?.priority_recommendation}
            </AlertDescription>
          </Alert>

          <Alert className="border-blue-200 bg-blue-50">
            <TrendingUp className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              <strong>Efficiency Tip:</strong> {gapData?.ai_insights?.efficiency_tip}
            </AlertDescription>
          </Alert>

          <Alert className="border-orange-200 bg-orange-50">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              <strong>Risk Assessment:</strong> {gapData?.ai_insights?.risk_assessment}
            </AlertDescription>
          </Alert>

          <Card className="border-gray-200 bg-gray-50">
            <CardHeader>
              <CardTitle className="text-lg">Maturity Assessment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-700">
                    {gapData?.summary?.maturity_assessment?.average_current_maturity?.toFixed(1) || '2.8'}
                  </p>
                  <p className="text-sm text-gray-600">Current Maturity</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-700">
                    {gapData?.summary?.maturity_assessment?.average_target_maturity?.toFixed(1) || '4.0'}
                  </p>
                  <p className="text-sm text-gray-600">Target Maturity</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-700">
                    {gapData?.summary?.maturity_assessment?.maturity_gap?.toFixed(1) || '1.2'}
                  </p>
                  <p className="text-sm text-gray-600">Maturity Gap</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <AlertTriangle className="mr-2 h-6 w-6 text-purple-600" />
            Evidence Gap Analysis
          </h1>
          <p className="text-gray-600 mt-1">
            Comprehensive gap identification and remediation tracking with AI-powered insights
          </p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <Button variant="outline" className="flex items-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Export Report</span>
          </Button>
          <Button className="bg-purple-600 hover:bg-purple-700 text-white flex items-center space-x-2">
            <Zap className="h-4 w-4" />
            <span>Generate AI Insights</span>
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50 p-4 shadow-apple-sm">
        <div className="flex items-center justify-start space-x-1 overflow-x-auto scrollbar-hide" role="tablist" aria-label="Gap analysis navigation">
          {[
            { id: 'overview', name: 'Overview', icon: Target },
            { id: 'gaps', name: 'Gap Details', icon: AlertTriangle },
            { id: 'mapping', name: 'Control Mapping', icon: MapPin },
            { id: 'insights', name: 'AI Insights', icon: Zap }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
              role="tab"
              aria-selected={activeView === tab.id}
              className={`
                group relative inline-flex items-center justify-center whitespace-nowrap px-4 py-2.5 text-sm font-medium 
                transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 
                focus-visible:ring-purple-500 focus-visible:ring-offset-1 rounded-lg min-h-[2.75rem]
                ${activeView === tab.id
                  ? 'bg-white text-purple-700 shadow-apple-sm border border-purple-200/50 ring-1 ring-purple-100'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 border border-transparent hover:border-gray-200/50'
                }
                backdrop-blur-sm
              `}
            >
              {activeView === tab.id && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-50/80 to-blue-50/80 rounded-lg border border-purple-200/30" />
              )}

              <div className="relative flex items-center space-x-2 z-10">
                <tab.icon className={`h-4 w-4 transition-colors duration-150 ${activeView === tab.id ? 'text-purple-600' : 'text-gray-500 group-hover:text-gray-700'
                  }`} aria-hidden="true" />
                <span className="font-medium">{tab.name}</span>
                {tab.id === 'insights' && (
                  <div className="px-1.5 py-0.5 text-xs font-medium rounded-full bg-gradient-to-r from-purple-500 to-blue-500 text-white">AI</div>
                )}
              </div>

              {activeView !== tab.id && (
                <div className="absolute inset-0 bg-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div role="tabpanel" aria-labelledby={`${activeView}-tab`}>
        {activeView === 'overview' && <GapOverviewSection />}
        {activeView === 'gaps' && <GapDetailsSection />}
        {activeView === 'mapping' && <ControlMappingSection />}
        {activeView === 'insights' && <AIInsightsSection />}
      </div>

      {/* Gap Detail Modal (if selectedGap is set) */}
      {selectedGap && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Gap Details</h2>
                <Button
                  variant="ghost"
                  onClick={() => setSelectedGap(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </Button>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="font-semibold text-gray-700">Gap ID:</p>
                  <p className="font-mono text-sm bg-gray-100 p-2 rounded">{selectedGap.gap_id}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-700">Control:</p>
                  <p>{selectedGap.control_id}: {selectedGap.control_title}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-700">Evidence Required:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {selectedGap.evidence_required?.map((evidence, index) => (
                      <li key={index} className="text-sm text-gray-600">{evidence}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-gray-700">Evidence Provided:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {selectedGap.evidence_provided?.map((evidence, index) => (
                      <li key={index} className="text-sm text-gray-600">{evidence}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EvidenceGapAnalysis;