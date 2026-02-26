/**
 * DAAKYI CompaaS - User Experience Analytics & Tracking System
 * Comprehensive tracking for workflow progress and contextual action engagement
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Analytics Context
const AnalyticsContext = createContext();

// Analytics Actions
const ANALYTICS_ACTIONS = {
  TRACK_PROGRESS_VIEW: 'TRACK_PROGRESS_VIEW',
  TRACK_CONTEXTUAL_ACTION: 'TRACK_CONTEXTUAL_ACTION',
  TRACK_PHASE_TRANSITION: 'TRACK_PHASE_TRANSITION',
  TRACK_TIME_SPENT: 'TRACK_TIME_SPENT',
  TRACK_TASK_COMPLETION: 'TRACK_TASK_COMPLETION',
  TRACK_USER_SATISFACTION: 'TRACK_USER_SATISFACTION',
  UPDATE_ENGAGEMENT_METRICS: 'UPDATE_ENGAGEMENT_METRICS'
};

// Initial Analytics State
const initialState = {
  userSessions: {},
  progressInteractions: {
    totalViews: 0,
    phaseTransitions: {
      assess_to_map: 0,
      map_to_analyze: 0,
      analyze_to_report: 0
    },
    timeSpentPerPhase: {
      assess: 0,
      map: 0,
      analyze: 0,
      report: 0
    }
  },
  contextualActions: {
    totalClicks: 0,
    actionsByType: {
      quick_actions: 0,
      ai_recommendations: 0,
      workflow_tips: 0,
      help_links: 0
    },
    mostUsedActions: {},
    completionRates: {}
  },
  userSatisfaction: {
    workflowClarity: 0,
    taskCompletionEase: 0,
    contextualHelpfulness: 0,
    overallSatisfaction: 0
  },
  performanceMetrics: {
    taskCompletionTime: {
      average: 0,
      improvement: 0
    },
    userRetention: {
      daily: 0,
      weekly: 0,
      monthly: 0
    },
    featureAdoption: {
      workflow_progress: 0,
      contextual_panels: 0,
      smart_recommendations: 0
    }
  },
  realTimeMetrics: {
    activeUsers: 0,
    currentPhaseDistribution: {
      assess: 0,
      map: 0,
      analyze: 0,
      report: 0
    },
    liveEngagement: 0
  }
};

// Analytics Reducer
const analyticsReducer = (state, action) => {
  switch (action.type) {
    case ANALYTICS_ACTIONS.TRACK_PROGRESS_VIEW:
      return {
        ...state,
        progressInteractions: {
          ...state.progressInteractions,
          totalViews: state.progressInteractions.totalViews + 1
        }
      };

    case ANALYTICS_ACTIONS.TRACK_CONTEXTUAL_ACTION:
      const { actionType, actionId } = action.payload;
      return {
        ...state,
        contextualActions: {
          ...state.contextualActions,
          totalClicks: state.contextualActions.totalClicks + 1,
          actionsByType: {
            ...state.contextualActions.actionsByType,
            [actionType]: (state.contextualActions.actionsByType[actionType] || 0) + 1
          },
          mostUsedActions: {
            ...state.contextualActions.mostUsedActions,
            [actionId]: (state.contextualActions.mostUsedActions[actionId] || 0) + 1
          }
        }
      };

    case ANALYTICS_ACTIONS.TRACK_PHASE_TRANSITION:
      const { fromPhase, toPhase, timeSpent } = action.payload;
      const transitionKey = `${fromPhase}_to_${toPhase}`;
      return {
        ...state,
        progressInteractions: {
          ...state.progressInteractions,
          phaseTransitions: {
            ...state.progressInteractions.phaseTransitions,
            [transitionKey]: (state.progressInteractions.phaseTransitions[transitionKey] || 0) + 1
          },
          timeSpentPerPhase: {
            ...state.progressInteractions.timeSpentPerPhase,
            [fromPhase]: state.progressInteractions.timeSpentPerPhase[fromPhase] + timeSpent
          }
        }
      };

    case ANALYTICS_ACTIONS.TRACK_TASK_COMPLETION:
      const { taskType, completionTime, success } = action.payload;
      return {
        ...state,
        contextualActions: {
          ...state.contextualActions,
          completionRates: {
            ...state.contextualActions.completionRates,
            [taskType]: {
              attempts: (state.contextualActions.completionRates[taskType]?.attempts || 0) + 1,
              successes: (state.contextualActions.completionRates[taskType]?.successes || 0) + (success ? 1 : 0),
              averageTime: completionTime
            }
          }
        }
      };

    case ANALYTICS_ACTIONS.UPDATE_ENGAGEMENT_METRICS:
      return {
        ...state,
        realTimeMetrics: {
          ...state.realTimeMetrics,
          ...action.payload
        }
      };

    default:
      return state;
  }
};

// Analytics Provider Component
export const AnalyticsProvider = ({ children }) => {
  const [state, dispatch] = useReducer(analyticsReducer, initialState);

  // Analytics tracking functions
  const trackProgressView = (phase, module) => {
    dispatch({
      type: ANALYTICS_ACTIONS.TRACK_PROGRESS_VIEW,
      payload: { phase, module, timestamp: Date.now() }
    });
  };

  const trackContextualAction = (actionType, actionId, module) => {
    dispatch({
      type: ANALYTICS_ACTIONS.TRACK_CONTEXTUAL_ACTION,
      payload: { actionType, actionId, module, timestamp: Date.now() }
    });
  };

  const trackPhaseTransition = (fromPhase, toPhase, timeSpent) => {
    dispatch({
      type: ANALYTICS_ACTIONS.TRACK_PHASE_TRANSITION,
      payload: { fromPhase, toPhase, timeSpent, timestamp: Date.now() }
    });
  };

  const trackTaskCompletion = (taskType, completionTime, success = true) => {
    dispatch({
      type: ANALYTICS_ACTIONS.TRACK_TASK_COMPLETION,
      payload: { taskType, completionTime, success, timestamp: Date.now() }
    });
  };

  // Real-time metrics calculation
  useEffect(() => {
    const calculateEngagementMetrics = () => {
      const totalActions = state.contextualActions.totalClicks;
      const totalViews = state.progressInteractions.totalViews;
      
      // Calculate engagement rate
      const engagementRate = totalViews > 0 ? (totalActions / totalViews) * 100 : 0;
      
      // Calculate adoption rates
      const workflowAdoption = totalViews > 0 ? 100 : 0;
      const contextualAdoption = totalActions > 0 ? 100 : 0;
      
      dispatch({
        type: ANALYTICS_ACTIONS.UPDATE_ENGAGEMENT_METRICS,
        payload: {
          liveEngagement: Math.round(engagementRate),
          featureAdoption: {
            workflow_progress: Math.round(workflowAdoption),
            contextual_panels: Math.round(contextualAdoption),
            smart_recommendations: Math.round((state.contextualActions.actionsByType.ai_recommendations || 0) / Math.max(totalActions, 1) * 100)
          }
        }
      });
    };

    const interval = setInterval(calculateEngagementMetrics, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, [state.contextualActions, state.progressInteractions]);

  // Analytics API
  const analyticsAPI = {
    trackProgressView,
    trackContextualAction,
    trackPhaseTransition,
    trackTaskCompletion,
    getMetrics: () => state,
    exportAnalytics: () => ({
      ...state,
      exportedAt: new Date().toISOString(),
      summary: {
        totalEngagementEvents: state.contextualActions.totalClicks + state.progressInteractions.totalViews,
        averageEngagementRate: state.realTimeMetrics.liveEngagement,
        topFeatures: [
          { name: 'Workflow Progress', adoption: state.realTimeMetrics.featureAdoption.workflow_progress },
          { name: 'Contextual Panels', adoption: state.realTimeMetrics.featureAdoption.contextual_panels },
          { name: 'Smart Recommendations', adoption: state.realTimeMetrics.featureAdoption.smart_recommendations }
        ]
      }
    })
  };

  return (
    <AnalyticsContext.Provider value={{ state, ...analyticsAPI }}>
      {children}
    </AnalyticsContext.Provider>
  );
};

// Custom Hook for Analytics
export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
};

// Analytics Dashboard Component for Real-time Monitoring
export const AnalyticsDashboard = () => {
  const { state } = useAnalytics();

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">UX Analytics Dashboard</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{state.progressInteractions.totalViews}</div>
          <div className="text-sm text-blue-700">Progress Views</div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">{state.contextualActions.totalClicks}</div>
          <div className="text-sm text-purple-700">Contextual Actions</div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{state.realTimeMetrics.liveEngagement}%</div>
          <div className="text-sm text-green-700">Engagement Rate</div>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-orange-600">
            {Math.round((state.realTimeMetrics.featureAdoption.workflow_progress + state.realTimeMetrics.featureAdoption.contextual_panels) / 2)}%
          </div>
          <div className="text-sm text-orange-700">Feature Adoption</div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Phase Transitions</h4>
          <div className="space-y-2">
            {Object.entries(state.progressInteractions.phaseTransitions).map(([transition, count]) => (
              <div key={transition} className="flex justify-between text-sm">
                <span className="text-gray-600 capitalize">{transition.replace(/_/g, ' ')}</span>
                <span className="font-medium">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-medium text-gray-900 mb-2">Top Actions</h4>
          <div className="space-y-2">
            {Object.entries(state.contextualActions.mostUsedActions)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 5)
              .map(([action, count]) => (
                <div key={action} className="flex justify-between text-sm">
                  <span className="text-gray-600">{action}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsProvider;