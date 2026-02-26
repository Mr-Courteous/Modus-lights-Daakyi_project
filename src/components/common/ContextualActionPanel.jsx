import React, { useState, useEffect } from 'react';
import WorkflowProgressIndicator from '../common/WorkflowProgressIndicator';
import { useAnalytics } from '../analytics/UXAnalytics';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight,
  Lightbulb,
  TrendingUp,
  AlertCircle,
  Users,
  BookOpen,
  Zap,
  Target,
  Clock,
  Star,
  ArrowRight,
  CheckCircle,
  Play,
  FileText,
  BarChart3,
  Shield,
  Brain,
  Workflow,
  X,
  Maximize2
} from 'lucide-react';
import { useLocation } from 'react-router-dom';

const ContextualActionPanel = ({ userRole = 'analyst', currentModule = 'dashboard', isVisible = true, onToggle }) => {
  const location = useLocation();
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeRecommendation, setActiveRecommendation] = useState(null);

  // Dynamic content based on current location and user role
  const getContextualContent = () => {
    const path = location.pathname;
    
    // Route-specific contextual actions
    const routeContexts = {
      '/dashboard': {
        title: 'Quick Actions',
        priority: 'high',
        actions: [
          {
            id: 'start_assessment',
            title: 'Start New Assessment',
            description: 'Initialize framework evaluation',
            icon: Play,
            color: 'purple',
            estimatedTime: '15 min',
            nextStep: '/assessments/new'
          },
          {
            id: 'review_gaps',
            title: 'Review Critical Gaps',
            description: '3 items need immediate attention',
            icon: AlertCircle,
            color: 'red',
            urgency: 'critical',
            nextStep: '/gap-severity-analytics'
          },
          {
            id: 'upload_evidence',
            title: 'Upload Evidence',
            description: 'Add supporting documentation',
            icon: FileText,
            color: 'blue',
            estimatedTime: '5 min',
            nextStep: '/evidence/upload'
          }
        ],
        recommendations: [
          {
            type: 'ai_insight',
            title: 'AI Recommendation',
            content: 'Consider prioritizing ISO 27001 controls for maximum impact',
            confidence: 87,
            action: 'View Details',
            actionUrl: '/framework-mapper'
          },
          {
            type: 'workflow_optimization',
            title: 'Workflow Tip',
            content: 'Complete evidence linking to improve your readiness score by 12%',
            action: 'Start Linking',
            actionUrl: '/evidence-linkage'
          }
        ]
      },
      '/gap-severity-analytics': {
        title: 'Analytics Actions',
        priority: 'high',
        actions: [
          {
            id: 'generate_heatmap',
            title: 'Generate New Heatmap',
            description: 'Create visual risk analysis',
            icon: BarChart3,
            color: 'orange',
            estimatedTime: '2 min',
            action: 'generate_heatmap'
          },
          {
            id: 'export_analysis',
            title: 'Export Analysis',
            description: 'Download executive summary',
            icon: FileText,
            color: 'green',
            formats: ['PDF', 'Excel', 'CSV']
          },
          {
            id: 'schedule_review',
            title: 'Schedule Review',
            description: 'Set up recurring analysis',
            icon: Clock,
            color: 'blue',
            nextStep: '/settings/scheduling'
          }
        ],
        recommendations: [
          {
            type: 'ai_insight',
            title: 'Predictive Alert',
            content: 'Risk levels trending upward - consider preventive action',
            confidence: 94,
            action: 'View Forecast',
            actionUrl: '/gap-severity-analytics?tab=forecast'
          },
          {
            type: 'best_practice',
            title: 'Best Practice',
            content: 'Similar organizations reduced risk by 40% using interdependency analysis',
            action: 'Learn More',
            actionUrl: '/gap-severity-analytics?tab=interdependency'
          }
        ]
      },
      '/framework-mapper': {
        title: 'Mapping Actions',
        priority: 'medium',
        actions: [
          {
            id: 'start_correlation',
            title: 'Start Framework Correlation',
            description: 'Map relationships between frameworks',
            icon: Workflow,
            color: 'purple',
            estimatedTime: '10 min'
          },
          {
            id: 'ai_mapping',
            title: 'AI-Powered Mapping',
            description: 'Let AI suggest correlations',
            icon: Brain,
            color: 'indigo',
            confidence: 94
          },
          {
            id: 'save_mapping',
            title: 'Save Current Mapping',
            description: 'Preserve your work',
            icon: CheckCircle,
            color: 'green'
          }
        ],
        recommendations: [
          {
            type: 'workflow_tip',
            title: 'Efficiency Tip',
            content: 'Use bulk mapping to handle similar controls faster',
            action: 'Try Bulk Mode'
          }
        ]
      },
      '/control-inheritance': {
        title: 'Inheritance Actions',
        priority: 'medium',
        actions: [
          {
            id: 'generate_hierarchy',
            title: 'Generate Control Hierarchy',
            description: 'Visualize parent-child relationships',
            icon: Target,
            color: 'blue',
            estimatedTime: '3 min'
          },
          {
            id: 'analyze_dependencies',
            title: 'Analyze Dependencies',
            description: 'Find cascading relationships',
            icon: TrendingUp,
            color: 'orange'
          }
        ]
      }
    };

    // Role-specific content modifications
    const roleModifications = {
      'executive': {
        prioritize: ['business_impact', 'roi_metrics', 'executive_summary'],
        hideActions: ['technical_details', 'configuration']
      },
      'analyst': {
        prioritize: ['gap_analysis', 'detailed_reporting', 'technical_actions'],
        showAdvanced: true
      },
      'auditor': {
        prioritize: ['evidence_review', 'audit_preparation', 'compliance_status'],
        focusAreas: ['audit_readiness', 'evidence_quality']
      }
    };

    const baseContent = routeContexts[path] || routeContexts['/dashboard'];
    const roleConfig = roleModifications[userRole] || {};

    return {
      ...baseContent,
      roleConfig
    };
  };

  const content = getContextualContent();

  const handleActionClick = (action) => {
    if (action.nextStep) {
      window.location.href = action.nextStep;
    } else if (action.action) {
      // Trigger action in parent component
      console.log('Triggering action:', action.action);
    }
  };

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 300, opacity: 0 }}
      className="fixed right-4 top-20 bottom-4 w-80 z-50"
    >
      <div className="bg-white rounded-xl shadow-xl border h-full flex flex-col">
        {/* Header */}
        <div className="p-4 border-b bg-gradient-to-r from-purple-50 to-blue-50 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{content.title}</h3>
              <p className="text-sm text-gray-600 capitalize">For {userRole} users</p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1 hover:bg-white/50 rounded-lg transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onToggle && onToggle(false)}
                className="p-1 hover:bg-white/50 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="p-4 space-y-6"
              >
                {/* Priority Actions */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Zap className="w-4 h-4 text-yellow-500 mr-2" />
                    Recommended Actions
                  </h4>
                  <div className="space-y-3">
                    {content.actions.map((action, index) => {
                      const IconComponent = action.icon;
                      return (
                        <motion.div
                          key={action.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => handleActionClick(action)}
                          className="p-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 cursor-pointer transition-all group"
                        >
                          <div className="flex items-start space-x-3">
                            <div className={`p-2 rounded-lg ${
                              action.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                              action.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                              action.color === 'green' ? 'bg-green-100 text-green-600' :
                              action.color === 'red' ? 'bg-red-100 text-red-600' :
                              action.color === 'orange' ? 'bg-orange-100 text-orange-600' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <div className="flex-1">
                              <h5 className="font-medium text-gray-900 group-hover:text-purple-600 transition-colors">
                                {action.title}
                              </h5>
                              <p className="text-sm text-gray-600 mt-1">{action.description}</p>
                              {action.estimatedTime && (
                                <div className="flex items-center mt-2 text-xs text-gray-500">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {action.estimatedTime}
                                </div>
                              )}
                              {action.urgency === 'critical' && (
                                <div className="flex items-center mt-2">
                                  <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">
                                    Critical
                                  </span>
                                </div>
                              )}
                            </div>
                            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* AI Recommendations */}
                {content.recommendations && content.recommendations.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                      <Brain className="w-4 h-4 text-purple-500 mr-2" />
                      Smart Insights
                    </h4>
                    <div className="space-y-3">
                      {content.recommendations.map((rec, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 + 0.3 }}
                          className="p-3 rounded-lg bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200"
                        >
                          <div className="flex items-start space-x-3">
                            <div className="p-1.5 rounded-full bg-purple-100">
                              <Lightbulb className="w-3 h-3 text-purple-600" />
                            </div>
                            <div className="flex-1">
                              <h5 className="font-medium text-gray-900 text-sm">{rec.title}</h5>
                              <p className="text-sm text-gray-600 mt-1">{rec.content}</p>
                              {rec.confidence && (
                                <div className="flex items-center mt-2">
                                  <div className="text-xs text-purple-600 mr-2">
                                    {rec.confidence}% confidence
                                  </div>
                                  <div className="flex-1 bg-purple-200 rounded-full h-1">
                                    <div 
                                      className="bg-purple-500 h-1 rounded-full"
                                      style={{ width: `${rec.confidence}%` }}
                                    />
                                  </div>
                                </div>
                              )}
                              {rec.action && (
                                <button 
                                  className="mt-2 text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center"
                                  onClick={() => rec.actionUrl && (window.location.href = rec.actionUrl)}
                                >
                                  {rec.action}
                                  <ArrowRight className="w-3 h-3 ml-1" />
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Progress Insights */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
                    Progress Insights
                  </h4>
                  <div className="p-3 rounded-lg bg-green-50 border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-green-900">This Week</span>
                      <span className="text-sm text-green-600">+12% improvement</span>
                    </div>
                    <div className="w-full bg-green-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '75%' }} />
                    </div>
                    <p className="text-xs text-green-600 mt-2">
                      You're on track to complete current phase by Friday
                    </p>
                  </div>
                </div>

                {/* Quick Links */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Star className="w-4 h-4 text-yellow-500 mr-2" />
                    Quick Access
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: 'Help Center', icon: BookOpen, url: '/help' },
                      { label: 'Support', icon: Users, url: '/support' },
                      { label: 'Training', icon: Target, url: '/training' },
                      { label: 'Updates', icon: Shield, url: '/updates' }
                    ].map((link, index) => {
                      const LinkIcon = link.icon;
                      return (
                        <button
                          key={index}
                          className="p-2 text-left rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all text-sm"
                          onClick={() => window.location.href = link.url}
                        >
                          <LinkIcon className="w-4 h-4 text-gray-500 mb-1" />
                          <div className="font-medium text-gray-700">{link.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-3 border-t bg-gray-50 rounded-b-xl">
          <div className="text-xs text-gray-500 text-center">
            Powered by DAAKYI AI • Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ContextualActionPanel;