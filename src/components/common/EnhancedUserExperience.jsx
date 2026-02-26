import React, { useState, useEffect } from 'react';
import WorkflowProgressIndicator from './WorkflowProgressIndicator';
import ContextualActionPanel from './ContextualActionPanel';

const EnhancedUserExperience = ({ 
  children, 
  currentPhase = 'assess', 
  overallProgress = 65, 
  userRole = 'analyst', 
  currentModule = 'dashboard',
  showWorkflowProgress = true,
  showContextualPanel = true 
}) => {
  const [contextualPanelVisible, setContextualPanelVisible] = useState(showContextualPanel);
  const [workflowProgressVisible, setWorkflowProgressVisible] = useState(showWorkflowProgress);

  // Phase mapping based on current route
  const getPhaseFromModule = (module) => {
    const phaseMapping = {
      'dashboard': 'assess',
      'assessments': 'assess',
      'frameworks': 'assess',
      'evidence': 'assess',
      'control-health': 'assess',
      'framework-mapper': 'map',
      'visual-mapping': 'map',
      'evidence-linkage': 'map',
      'evidence-lifecycle': 'map',
      'ai-gap-analysis': 'analyze',
      'gap-severity-analytics': 'analyze',
      'control-inheritance': 'analyze',
      'milestone-tracker': 'analyze',
      'audit-preparation': 'report',
      'reports': 'report',
      'analytics': 'report',
      'task-workflow': 'report'
    };
    
    return phaseMapping[module] || currentPhase;
  };

  const detectedPhase = getPhaseFromModule(currentModule);

  return (
    <div className="relative">
      {/* Workflow Progress Indicator */}
      {workflowProgressVisible && (
        <WorkflowProgressIndicator 
          currentPhase={detectedPhase} 
          overallProgress={overallProgress} 
        />
      )}

      {/* Contextual Action Panel */}
      {contextualPanelVisible && (
        <ContextualActionPanel
          userRole={userRole}
          currentModule={currentModule}
          isVisible={contextualPanelVisible}
          onToggle={setContextualPanelVisible}
        />
      )}

      {/* Main Content */}
      <div className={contextualPanelVisible ? 'pr-84' : ''}>
        {children}
      </div>

      {/* Global UX Controls (Optional floating toggle) */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col space-y-2">
        <button
          onClick={() => setContextualPanelVisible(!contextualPanelVisible)}
          className={`p-3 rounded-full shadow-lg transition-all ${
            contextualPanelVisible 
              ? 'bg-purple-600 text-white' 
              : 'bg-white text-gray-600 hover:bg-purple-50 hover:text-purple-600'
          }`}
          title="Toggle Smart Assistant"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
        
        <button
          onClick={() => setWorkflowProgressVisible(!workflowProgressVisible)}
          className={`p-3 rounded-full shadow-lg transition-all ${
            workflowProgressVisible 
              ? 'bg-blue-600 text-white' 
              : 'bg-white text-gray-600 hover:bg-blue-50 hover:text-blue-600'
          }`}
          title="Toggle Progress Indicator"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default EnhancedUserExperience;