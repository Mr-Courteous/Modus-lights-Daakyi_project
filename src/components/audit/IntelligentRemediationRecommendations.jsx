import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Brain,
  Target,
  Users,
  Clock,
  DollarSign,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Zap,
  Settings,
  Filter,
  ArrowRight,
  BarChart3,
  Lightbulb,
  Workflow,
  FileText,
  GraduationCap,
  Cog,
  Shield
} from 'lucide-react';

const IntelligentRemediationRecommendations = ({ auditId, organizationalContext }) => {
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [contextData, setContextData] = useState({
    team_size: 12,
    budget_constraints: 'moderate',
    industry: 'technology',
    maturity_level: 'developing',
    change_tolerance: 'moderate',
    aggressive_timeline: false
  });

  useEffect(() => {
    if (auditId && organizationalContext) {
      setContextData({ ...contextData, ...organizationalContext });
    }
  }, [auditId, organizationalContext]);

  const fetchIntelligentRecommendations = async () => {
    try {
      setLoading(true);
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      const token = localStorage.getItem('token') || 'mock-token';

      const response = await fetch(`${backendUrl}/api/audit-readiness/${auditId}/intelligent-recommendations`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(contextData)
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendations(data);
      } else {
        setRecommendations(getMockRecommendationsData());
      }
    } catch (error) {
      console.warn('Error fetching intelligent recommendations, using mock data:', error);
      setRecommendations(getMockRecommendationsData());
    } finally {
      setLoading(false);
    }
  };

  const getMockRecommendationsData = () => ({
    recommendation_id: "rec-001",
    audit_id: auditId,
    generated_at: new Date().toISOString(),
    context_analysis: {
      context_scores: {
        team_capacity: 0.8,
        budget_flexibility: 0.7,
        industry_complexity: 0.8,
        maturity_level: 0.5,
        change_readiness: 0.7
      },
      insights: [
        "Team capacity is adequate for planned remediation activities",
        "Budget constraints require prioritizing cost-effective solutions",
        "Moderate maturity level suggests focusing on foundational improvements"
      ],
      overall_readiness: 0.7,
      primary_constraints: ["maturity_level"],
      organizational_strengths: ["team_capacity"]
    },
    recommendations: [
      {
        action_id: "action-001",
        title: "Training Program: Employee Security Awareness Training",
        description: "Address Employee security awareness training records are incomplete for 25% of staff through training program",
        type: "training_program",
        priority: "critical",
        estimated_effort_hours: 45,
        estimated_cost: 4200,
        success_probability: 0.85,
        risk_reduction: 0.24,
        dependencies: [],
        required_resources: {
          human: 6,
          financial: 5,
          technological: 0,
          external: 0
        },
        frameworks_impacted: ["ISO 27001:2022"],
        controls_addressed: ["ISO27001_A.7.2.2", "ISO27001_A.6.1.1"],
        due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        assigned_team: ["HR", "Security Team"]
      },
      {
        action_id: "action-002",
        title: "Process Improvement: Vendor Risk Assessment Updates",
        description: "Address Critical vendor risk assessments are outdated and require comprehensive review through process improvement",
        type: "process_improvement",
        priority: "high",
        estimated_effort_hours: 64,
        estimated_cost: 8000,
        success_probability: 0.75,
        risk_reduction: 0.3,
        dependencies: ["vendor_contact"],
        required_resources: {
          human: 8,
          financial: 8,
          technological: 0,
          external: 1
        },
        frameworks_impacted: ["ISO 27001:2022"],
        controls_addressed: ["ISO27001_A.15.1.1", "ISO27001_A.15.2.1"],
        due_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
        assigned_team: ["Procurement", "Risk Management"]
      },
      {
        action_id: "action-003",
        title: "Documentation Update: Policy Documentation Version Control",
        description: "Address Policy and procedure documents lack proper version control and approval workflows through documentation update",
        type: "documentation_update",
        priority: "medium",
        estimated_effort_hours: 28,
        estimated_cost: 2800,
        success_probability: 0.9,
        risk_reduction: 0.18,
        dependencies: [],
        required_resources: {
          human: 4,
          financial: 3,
          technological: 0,
          external: 0
        },
        frameworks_impacted: ["ISO 27001:2022"],
        controls_addressed: ["ISO27001_A.5.1.1", "ISO27001_A.5.1.2"],
        due_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        assigned_team: ["Compliance", "Quality Assurance"]
      }
    ],
    optimization_insights: [
      {
        insight_id: "insight-001",
        title: "Parallel Execution Opportunity",
        description: "Execute 2 independent actions in parallel to optimize timeline and resource utilization",
        potential_impact: 0.25,
        implementation_complexity: "moderate",
        resource_optimization: { human: 0.8, timeline: 0.7 },
        timeline_optimization: 14,
        quality_improvement: 0.1,
        confidence_score: 0.8
      },
      {
        insight_id: "insight-002",
        title: "Quick Wins Strategy",
        description: "Prioritize 1 quick wins to build momentum and demonstrate early progress",
        potential_impact: 0.15,
        implementation_complexity: "low",
        resource_optimization: { morale: 1.2, momentum: 1.3 },
        timeline_optimization: 7,
        quality_improvement: 0.1,
        confidence_score: 0.9
      }
    ],
    implementation_roadmap: {
      roadmap_id: "roadmap-001",
      total_phases: 2,
      total_duration_days: 35,
      start_date: new Date().toISOString(),
      target_completion: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString(),
      phases: [
        {
          phase_number: 1,
          phase_name: "Phase 1",
          actions: ["action-003", "action-001"],
          estimated_duration_days: 21,
          total_cost: 7000,
          key_deliverables: ["Documentation Update: Policy Documentation Version Control", "Training Program: Employee Security Awareness Training"]
        },
        {
          phase_number: 2,
          phase_name: "Phase 2", 
          actions: ["action-002"],
          estimated_duration_days: 14,
          total_cost: 8000,
          key_deliverables: ["Process Improvement: Vendor Risk Assessment Updates"]
        }
      ],
      milestones: [
        {
          milestone_name: "Phase 1 Complete",
          target_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
          deliverables: ["Documentation Update: Policy Documentation Version Control", "Training Program: Employee Security Awareness Training"],
          success_criteria: ["All 2 phase actions completed"]
        },
        {
          milestone_name: "Phase 2 Complete",
          target_date: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString(),
          deliverables: ["Process Improvement: Vendor Risk Assessment Updates"],
          success_criteria: ["All 1 phase actions completed"]
        }
      ],
      critical_path: [1, 2]
    },
    success_metrics: {
      overall_success_probability: 0.684,
      total_risk_reduction: 0.72,
      resource_efficiency: 52.17,
      cost_efficiency: 48.0,
      priority_distribution: {
        critical: 1,
        high: 1,
        medium: 1,
        low: 0
      },
      average_success_probability: 0.833,
      total_actions: 3,
      estimated_completion_weeks: 4
    },
    totals: {
      total_actions: 3,
      total_estimated_effort_hours: 137,
      total_estimated_cost: 15000,
      total_risk_reduction: 0.72,
      average_success_probability: 0.833
    }
  });

  const getActionTypeIcon = (type) => {
    const icons = {
      documentation_update: FileText,
      process_improvement: Workflow,
      training_program: GraduationCap,
      technology_implementation: Cog,
      governance_enhancement: Shield
    };
    return icons[type] || Settings;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      critical: 'bg-red-100 text-red-800 border-red-200',
      high: 'bg-orange-100 text-orange-800 border-orange-200',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      low: 'bg-green-100 text-green-800 border-green-200'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const renderContextAnalysis = () => {
    if (!recommendations?.context_analysis) return null;

    const { context_scores, insights, overall_readiness, organizational_strengths, primary_constraints } = recommendations.context_analysis;

    return (
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center text-[#1a1b3a]">
            <Brain className="mr-2 h-5 w-5 text-blue-600" />
            Organizational Context Analysis
            <Badge className="ml-2 bg-blue-100 text-blue-800">AI-Powered</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Context Scores */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Readiness Factors</h4>
              {Object.entries(context_scores).map(([factor, score]) => (
                <div key={factor} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="capitalize text-gray-700">{factor.replace('_', ' ')}</span>
                    <span className="font-medium">{Math.round(score * 100)}%</span>
                  </div>
                  <Progress 
                    value={score * 100} 
                    className="h-2"
                    aria-label={`${factor.replace('_', ' ')}: ${Math.round(score * 100)}%`}
                  />
                </div>
              ))}
              
              <div className="mt-4 p-3 bg-white rounded-lg border border-blue-200">
                <div className="text-sm text-gray-600">Overall Readiness</div>
                <div className="text-2xl font-bold text-blue-600">
                  {Math.round(overall_readiness * 100)}%
                </div>
              </div>
            </div>

            {/* Insights & Strengths */}
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Key Insights</h4>
                <ul className="space-y-2">
                  {insights.map((insight, index) => (
                    <li key={index} className="flex items-start text-sm text-gray-700">
                      <Lightbulb className="h-4 w-4 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />
                      {insight}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-xs font-medium text-green-700 mb-1">Strengths</div>
                  <div className="text-sm">
                    {organizational_strengths.length > 0 
                      ? organizational_strengths.map(s => s.replace('_', ' ')).join(', ')
                      : 'Team capacity'
                    }
                  </div>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="text-xs font-medium text-orange-700 mb-1">Constraints</div>
                  <div className="text-sm">
                    {primary_constraints.length > 0 
                      ? primary_constraints.map(c => c.replace('_', ' ')).join(', ')
                      : 'None identified'
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderRecommendationsList = () => {
    if (!recommendations?.recommendations) return null;

    return (
      <div className="space-y-4">
        {recommendations.recommendations.map((action, index) => {
          const ActionIcon = getActionTypeIcon(action.type);
          
          return (
            <Card 
              key={action.action_id} 
              className={`bg-white border border-gray-200 hover:border-purple-300 transition-all duration-300 hover:shadow-lg cursor-pointer ${
                selectedAction?.action_id === action.action_id ? 'border-purple-500 shadow-lg' : ''
              }`}
              onClick={() => setSelectedAction(selectedAction?.action_id === action.action_id ? null : action)}
            >
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <ActionIcon className="h-5 w-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-[#1a1b3a] mb-1">{action.title}</h3>
                        <p className="text-sm text-gray-600">{action.description}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <Badge className={getPriorityColor(action.priority)}>
                        {action.priority.toUpperCase()}
                      </Badge>
                      <div className="text-right">
                        <div className="text-lg font-bold text-[#1a1b3a]">
                          {Math.round(action.success_probability * 100)}%
                        </div>
                        <div className="text-xs text-gray-500">Success Rate</div>
                      </div>
                    </div>
                  </div>

                  {/* Metrics Row */}
                  <div className="grid grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <Clock className="h-4 w-4 text-gray-600 mx-auto mb-1" />
                      <div className="text-sm font-medium">{action.estimated_effort_hours}h</div>
                      <div className="text-xs text-gray-500">Effort</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <DollarSign className="h-4 w-4 text-gray-600 mx-auto mb-1" />
                      <div className="text-sm font-medium">{formatCurrency(action.estimated_cost)}</div>
                      <div className="text-xs text-gray-500">Cost</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <TrendingUp className="h-4 w-4 text-gray-600 mx-auto mb-1" />
                      <div className="text-sm font-medium">{Math.round(action.risk_reduction * 100)}%</div>
                      <div className="text-xs text-gray-500">Risk Reduction</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <Calendar className="h-4 w-4 text-gray-600 mx-auto mb-1" />
                      <div className="text-sm font-medium">{formatDate(action.due_date)}</div>
                      <div className="text-xs text-gray-500">Due Date</div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {selectedAction?.action_id === action.action_id && (
                    <div className="border-t border-gray-200 pt-4 space-y-4">
                      {/* Resources Required */}
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Required Resources</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {Object.entries(action.required_resources).map(([resource, amount]) => (
                            amount > 0 && (
                              <div key={resource} className="p-2 bg-blue-50 rounded text-center">
                                <div className="text-sm font-medium capitalize">{resource}</div>
                                <div className="text-xs text-gray-600">{amount} units</div>
                              </div>
                            )
                          ))}
                        </div>
                      </div>

                      {/* Controls & Team */}
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Controls Addressed</h4>
                          <div className="flex flex-wrap gap-1">
                            {action.controls_addressed.map((control, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {control}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Assigned Team</h4>
                          <div className="flex flex-wrap gap-1">
                            {action.assigned_team.map((team, index) => (
                              <Badge key={index} className="bg-purple-100 text-purple-800">
                                {team}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Dependencies */}
                      {action.dependencies.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Dependencies</h4>
                          <ul className="text-sm text-gray-600">
                            {action.dependencies.map((dep, index) => (
                              <li key={index} className="flex items-center">
                                <ArrowRight className="h-3 w-3 mr-2" />
                                {dep.replace('_', ' ')}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderOptimizationInsights = () => {
    if (!recommendations?.optimization_insights) return null;

    return (
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center text-[#1a1b3a]">
            <Zap className="mr-2 h-5 w-5 text-green-600" />
            AI Optimization Insights
            <Badge className="ml-2 bg-green-100 text-green-800">Smart</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {recommendations.optimization_insights.map((insight) => (
              <div key={insight.insight_id} className="p-4 bg-white rounded-lg border border-green-200">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{insight.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                  </div>
                  <Badge className={
                    insight.implementation_complexity === 'low' ? 'bg-green-100 text-green-800' :
                    insight.implementation_complexity === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {insight.implementation_complexity} complexity
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="text-center p-2 bg-blue-50 rounded">
                    <div className="text-sm font-medium">{Math.round(insight.potential_impact * 100)}%</div>
                    <div className="text-xs text-gray-500">Impact</div>
                  </div>
                  <div className="text-center p-2 bg-purple-50 rounded">
                    <div className="text-sm font-medium">{insight.timeline_optimization}d</div>
                    <div className="text-xs text-gray-500">Time Saved</div>
                  </div>
                  <div className="text-center p-2 bg-green-50 rounded">
                    <div className="text-sm font-medium">{Math.round(insight.quality_improvement * 100)}%</div>
                    <div className="text-xs text-gray-500">Quality</div>
                  </div>
                  <div className="text-center p-2 bg-orange-50 rounded">
                    <div className="text-sm font-medium">{Math.round(insight.confidence_score * 100)}%</div>
                    <div className="text-xs text-gray-500">Confidence</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderImplementationRoadmap = () => {
    if (!recommendations?.implementation_roadmap) return null;

    const { phases, milestones, total_duration_days } = recommendations.implementation_roadmap;

    return (
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center text-[#1a1b3a]">
            <Workflow className="mr-2 h-5 w-5 text-blue-600" />
            Implementation Roadmap
            <Badge className="ml-2 bg-blue-100 text-blue-800">{total_duration_days} Days</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Timeline Overview */}
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <div className="text-sm text-blue-700">Total Duration</div>
                <div className="text-xl font-bold text-blue-900">{total_duration_days} Days</div>
              </div>
              <div>
                <div className="text-sm text-blue-700">Total Phases</div>
                <div className="text-xl font-bold text-blue-900">{phases.length}</div>
              </div>
              <div>
                <div className="text-sm text-blue-700">Success Probability</div>
                <div className="text-xl font-bold text-green-600">
                  {Math.round(recommendations.success_metrics.overall_success_probability * 100)}%
                </div>
              </div>
            </div>

            {/* Phases */}
            <div className="space-y-4">
              {phases.map((phase, index) => (
                <div key={phase.phase_number} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900 flex items-center">
                      <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
                        {phase.phase_number}
                      </div>
                      {phase.phase_name}
                    </h4>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">{phase.estimated_duration_days} days</div>
                      <div className="text-sm font-medium">{formatCurrency(phase.total_cost)}</div>
                    </div>
                  </div>

                  <div className="ml-11">
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Key Deliverables:</h5>
                    <ul className="space-y-1">
                      {phase.key_deliverables.map((deliverable, idx) => (
                        <li key={idx} className="text-sm text-gray-600 flex items-center">
                          <CheckCircle className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                          {deliverable}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>

            {/* Milestones */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Key Milestones</h4>
              <div className="space-y-2">
                {milestones.map((milestone, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <Target className="h-4 w-4 text-purple-600 mr-2" />
                      <span className="font-medium text-gray-900">{milestone.milestone_name}</span>
                    </div>
                    <span className="text-sm text-gray-600">{formatDate(milestone.target_date)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center">
              <Brain className="mr-3 h-6 w-6" />
              Intelligent Remediation Recommendations
            </h2>
            <p className="text-purple-100 mt-2">
              AI-powered contextual recommendations with organizational analysis and optimization insights
            </p>
          </div>
          <Button 
            onClick={fetchIntelligentRecommendations}
            disabled={loading}
            className="bg-white text-purple-600 hover:bg-purple-50"
          >
            {loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600 mr-2"></div>
                Analyzing...
              </div>
            ) : (
              <div className="flex items-center">
                <Zap className="mr-2 h-4 w-4" />
                Generate Recommendations
              </div>
            )}
          </Button>
        </div>
      </div>

      {recommendations && (
        <>
          {renderContextAnalysis()}
          
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center text-[#1a1b3a]">
                <CheckCircle className="mr-2 h-5 w-5 text-green-600" />
                Recommended Actions
                <Badge className="ml-2 bg-gray-100 text-gray-800">
                  {recommendations.totals.total_actions} Actions
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderRecommendationsList()}
            </CardContent>
          </Card>

          {renderOptimizationInsights()}
          {renderImplementationRoadmap()}
        </>
      )}

      {!recommendations && !loading && (
        <div className="text-center py-12">
          <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Click "Generate Recommendations" to get AI-powered insights</p>
        </div>
      )}
    </div>
  );
};

export default IntelligentRemediationRecommendations;