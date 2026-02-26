import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lightbulb, Brain, TrendingUp, AlertTriangle, CheckCircle, 
  Target, Zap, RefreshCw, Star, ArrowRight, Clock, Users,
  Activity, Shield, Award, Settings
} from 'lucide-react';

const AIRecommendations = ({ 
  drillDownType, 
  contextData, 
  dashboardData, 
  isVisible = true 
}) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedRecommendation, setExpandedRecommendation] = useState(null);

  // Generate AI-powered recommendations based on drill-down context
  const generateRecommendations = async () => {
    setLoading(true);
    try {
      // Simulate AI analysis - in production, this would call an AI service
      const aiRecommendations = generateContextualRecommendations(drillDownType, contextData, dashboardData);
      setRecommendations(aiRecommendations);
    } catch (error) {
      console.error('Failed to generate AI recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate contextual recommendations based on drill-down type
  const generateContextualRecommendations = (type, context, data) => {
    switch (type) {
      case 'framework_performance':
        return generateFrameworkRecommendations(context, data);
      case 'assessment_pipeline':
        return generatePipelineRecommendations(context, data);
      case 'team_performance':
        return generateTeamRecommendations(context, data);
      default:
        return [];
    }
  };

  // Framework performance recommendations
  const generateFrameworkRecommendations = (context, data) => {
    return [
      {
        id: 'framework_priority',
        type: 'priority',
        title: 'GDPR Framework Requires Immediate Attention',
        description: 'GDPR completion rate (72.8%) is significantly below target and declining. Risk level: HIGH.',
        impact: 'High',
        effort: 'Medium',
        timeline: '2-3 weeks',
        confidence: 0.92,
        icon: AlertTriangle,
        color: 'red',
        actions: [
          'Assign dedicated GDPR specialist to the Legal Team',
          'Implement automated data mapping tools',
          'Schedule weekly GDPR compliance reviews',
          'Provide additional training on data protection controls'
        ],
        insights: [
          'Legal Team performance (76.8%) is below benchmark',
          'Technical controls knowledge gap identified',
          'Assessment speed is primary bottleneck'
        ]
      },
      {
        id: 'framework_optimization',
        type: 'optimization',
        title: 'SOC 2 TSC Showing Strong Improvement Trajectory',
        description: 'Completion rate improved by 4.2% this month. Continue current strategies.',
        impact: 'Medium',
        effort: 'Low',
        timeline: '1 week',
        confidence: 0.85,
        icon: TrendingUp,
        color: 'green',
        actions: [
          'Replicate SOC 2 improvement strategies across other frameworks',
          'Recognize and reward team members driving improvements',
          'Document successful processes for scaling',
          'Increase resource allocation to maintain momentum'
        ],
        insights: [
          'Security Team leading with 82.4% completion rate',
          'Evidence quality improvement noted',
          'Team collaboration effectiveness increased'
        ]
      },
      {
        id: 'framework_benchmark',
        type: 'benchmark',
        title: 'ISO 27001 Exceeds Industry Benchmark',
        description: 'Performance at 91.2% places organization in top 15% of industry peers.',
        impact: 'Low',
        effort: 'Low',
        timeline: 'Ongoing',
        confidence: 0.88,
        icon: Award,
        color: 'blue',
        actions: [
          'Use ISO 27001 as best practice template',
          'Share knowledge with underperforming framework teams',
          'Consider ISO 27001 team as mentors for GDPR implementation',
          'Document and standardize successful processes'
        ],
        insights: [
          'Security Team achieving 95.2% completion rate',
          'Strong cross-team collaboration noted',
          'Excellent documentation quality'
        ]
      }
    ];
  };

  // Pipeline bottleneck recommendations
  const generatePipelineRecommendations = (context, data) => {
    return [
      {
        id: 'pipeline_bottleneck',
        type: 'critical',
        title: 'Evidence Collection Stage Critical Bottleneck',
        description: 'Average 8.4 days processing time with 45% improvement potential. Affecting 23 assessments.',
        impact: 'High',
        effort: 'Medium',
        timeline: '4-6 weeks',
        confidence: 0.94,
        icon: Clock,
        color: 'red',
        actions: [
          'Implement automated evidence collection workflows',
          'Deploy AI-powered documentation assistance',
          'Establish pre-approved evidence templates',
          'Create centralized evidence repository'
        ],
        insights: [
          'Complex documentation requirements causing delays',
          'Multiple stakeholder approval bottlenecks',
          'Technical evidence gaps in 60% of cases'
        ]
      },
      {
        id: 'pipeline_automation',
        type: 'automation',
        title: 'Technical Validation Automation Opportunity',
        description: 'Technical validation stage shows 40% improvement potential through automation.',
        impact: 'High',
        effort: 'High',
        timeline: '6-8 weeks',
        confidence: 0.87,
        icon: Zap,
        color: 'orange',
        actions: [
          'Deploy automated technical validation tools',
          'Integrate with existing security monitoring systems',
          'Implement rule-based validation engines',
          'Train subject matter experts on automation tools'
        ],
        insights: [
          'Technical complexity primary delay factor',
          'Subject matter expert availability constraints',
          'Repetitive validation tasks identified'
        ]
      },
      {
        id: 'pipeline_resource',
        type: 'resource',
        title: 'Resource Allocation Optimization',
        description: 'Current utilization at 78.9% with opportunity to improve through better allocation.',
        impact: 'Medium',
        effort: 'Low',
        timeline: '2-3 weeks',
        confidence: 0.79,
        icon: Users,
        color: 'blue',
        actions: [
          'Implement dynamic resource allocation system',
          'Cross-train team members on multiple frameworks',
          'Establish resource pool for peak demand periods',
          'Create workload balancing dashboards'
        ],
        insights: [
          'Resource conflicts during peak assessment periods',
          'Uneven workload distribution across teams',
          'Skill-specific bottlenecks in specialized areas'
        ]
      }
    ];
  };

  // Team performance recommendations
  const generateTeamRecommendations = (context, data) => {
    return [
      {
        id: 'team_training',
        type: 'development',
        title: 'Legal Team Requires Technical Skills Enhancement',
        description: 'Legal Team performance (76.8%) below benchmark. Technical controls knowledge gap identified.',
        impact: 'High',
        effort: 'Medium',
        timeline: '6-8 weeks',
        confidence: 0.91,
        icon: Brain,
        color: 'orange',
        actions: [
          'Provide technical assessment methodology training',
          'Pair Legal Team members with Security Team mentors',
          'Implement technical controls certification program',
          'Create technical assessment tools and guides'
        ],
        insights: [
          'Technical controls assessment challenges',
          'Assessment speed below team average',
          'Tool adoption needs improvement'
        ]
      },
      {
        id: 'team_recognition',
        type: 'recognition',
        title: 'Compliance Team Excellence Recognition',
        description: 'Compliance Team achieving 94.2% completion rate with excellent quality scores.',
        impact: 'Low',
        effort: 'Low',
        timeline: '1 week',
        confidence: 0.95,
        icon: Star,
        color: 'green',
        actions: [
          'Recognize Compliance Team achievements publicly',
          'Document and share best practices',
          'Assign Compliance Team as mentors',
          'Consider for performance bonus consideration'
        ],
        insights: [
          'Excellent regulatory knowledge application',
          'Strong documentation and process adherence',
          'Effective knowledge sharing within team'
        ]
      },
      {
        id: 'team_balance',
        type: 'workload',
        title: 'IT Operations Team Workload Optimization',
        description: 'IT Operations Team showing high utilization (93.2%) with potential burnout risk.',
        impact: 'Medium',
        effort: 'Medium',
        timeline: '3-4 weeks',
        confidence: 0.83,
        icon: Activity,
        color: 'yellow',
        actions: [
          'Redistribute assessments to balance workload',
          'Hire additional IT assessment specialists',
          'Implement automation for routine assessments',
          'Provide workload management training'
        ],
        insights: [
          'High workload affecting assessment quality',
          'Team member stress indicators noted',
          'Automation opportunities in routine tasks'
        ]
      }
    ];
  };

  useEffect(() => {
    if (isVisible && drillDownType) {
      generateRecommendations();
    }
  }, [drillDownType, contextData, isVisible]);

  // Get icon component for recommendation type
  const getRecommendationIcon = (recommendation) => {
    const IconComponent = recommendation.icon;
    const colorClass = {
      red: 'text-red-600',
      orange: 'text-orange-600',
      yellow: 'text-yellow-600',
      green: 'text-green-600',
      blue: 'text-blue-600',
      purple: 'text-purple-600'
    }[recommendation.color];
    
    return <IconComponent className={colorClass} size={20} />;
  };

  // Get priority badge styling
  const getPriorityBadge = (impact) => {
    const styles = {
      High: 'bg-red-100 text-red-800 border-red-200',
      Medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      Low: 'bg-green-100 text-green-800 border-green-200'
    };
    return styles[impact] || styles.Medium;
  };

  // Get confidence indicator
  const getConfidenceIndicator = (confidence) => {
    const percentage = Math.round(confidence * 100);
    const colorClass = confidence >= 0.9 ? 'text-green-600' : 
                      confidence >= 0.8 ? 'text-blue-600' : 
                      confidence >= 0.7 ? 'text-yellow-600' : 'text-red-600';
    
    return (
      <div className="flex items-center space-x-1">
        <Brain size={14} className={colorClass} />
        <span className={`text-xs font-medium ${colorClass}`}>{percentage}% confidence</span>
      </div>
    );
  };

  if (!isVisible) return null;

  return (
    <div className="mt-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Brain className="text-purple-600" size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">AI-Powered Recommendations</h3>
            <p className="text-sm text-slate-600">Contextual insights for tactical optimization</p>
          </div>
        </div>
        <button
          onClick={generateRecommendations}
          disabled={loading}
          className="flex items-center space-x-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`${loading ? 'animate-spin' : ''}`} size={16} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <Brain className="animate-pulse mx-auto mb-2 text-purple-600" size={32} />
            <p className="text-slate-600">AI analyzing tactical data...</p>
          </div>
        </div>
      )}

      {/* Recommendations List */}
      <AnimatePresence>
        {!loading && recommendations.length > 0 && (
          <div className="space-y-4">
            {recommendations.map((recommendation, index) => (
              <motion.div
                key={recommendation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      {getRecommendationIcon(recommendation)}
                      <div>
                        <h4 className="font-semibold text-slate-800">{recommendation.title}</h4>
                        <p className="text-sm text-slate-600 mt-1">{recommendation.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityBadge(recommendation.impact)}`}>
                        {recommendation.impact} Impact
                      </span>
                      <button
                        onClick={() => setExpandedRecommendation(
                          expandedRecommendation === recommendation.id ? null : recommendation.id
                        )}
                        className="text-purple-600 hover:text-purple-800 text-sm font-medium"
                      >
                        {expandedRecommendation === recommendation.id ? 'Less' : 'More'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-slate-500">
                      <div className="flex items-center space-x-1">
                        <Clock size={14} />
                        <span>{recommendation.timeline}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Settings size={14} />
                        <span>{recommendation.effort} effort</span>
                      </div>
                    </div>
                    {getConfidenceIndicator(recommendation.confidence)}
                  </div>

                  {/* Expanded Content */}
                  <AnimatePresence>
                    {expandedRecommendation === recommendation.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-slate-200"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h5 className="font-semibold text-slate-800 mb-2">Recommended Actions</h5>
                            <ul className="space-y-2">
                              {recommendation.actions.map((action, i) => (
                                <li key={i} className="flex items-start space-x-2 text-sm text-slate-700">
                                  <ArrowRight size={14} className="text-purple-600 mt-1 flex-shrink-0" />
                                  <span>{action}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h5 className="font-semibold text-slate-800 mb-2">Key Insights</h5>
                            <ul className="space-y-2">
                              {recommendation.insights.map((insight, i) => (
                                <li key={i} className="flex items-start space-x-2 text-sm text-slate-700">
                                  <Lightbulb size={14} className="text-yellow-600 mt-1 flex-shrink-0" />
                                  <span>{insight}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* No Recommendations */}
      {!loading && recommendations.length === 0 && (
        <div className="text-center py-8">
          <Lightbulb className="mx-auto mb-4 text-slate-400" size={48} />
          <p className="text-slate-600">No recommendations available for this view</p>
        </div>
      )}
    </div>
  );
};

export default AIRecommendations;