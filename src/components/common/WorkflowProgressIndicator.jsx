import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  Circle, 
  ArrowRight, 
  Clock, 
  Target,
  ChevronRight,
  Lightbulb,
  TrendingUp,
  AlertCircle,
  Users,
  BookOpen,
  Zap
} from 'lucide-react';
import { useLocation } from 'react-router-dom';

const WorkflowProgressIndicator = ({ currentPhase = 'assess', overallProgress = 65 }) => {
  const phases = [
    {
      id: 'assess',
      label: 'Assess',
      description: 'Understanding Current State',
      icon: Circle,
      status: currentPhase === 'assess' ? 'active' : 'completed',
      progress: currentPhase === 'assess' ? 85 : 100
    },
    {
      id: 'map',
      label: 'Map',
      description: 'Visualizing Relationships',
      icon: Circle,
      status: currentPhase === 'map' ? 'active' : currentPhase === 'assess' ? 'pending' : 'completed',
      progress: currentPhase === 'map' ? 65 : currentPhase === 'assess' ? 0 : 100
    },
    {
      id: 'analyze',
      label: 'Analyze',
      description: 'AI-Powered Intelligence',
      icon: Circle,
      status: currentPhase === 'analyze' ? 'active' : ['assess', 'map'].includes(currentPhase) ? 'pending' : 'completed',
      progress: currentPhase === 'analyze' ? 45 : ['assess', 'map'].includes(currentPhase) ? 0 : 100
    },
    {
      id: 'report',
      label: 'Report',
      description: 'Executive Intelligence',
      icon: Circle,
      status: currentPhase === 'report' ? 'active' : currentPhase !== 'report' ? 'pending' : 'completed',
      progress: currentPhase === 'report' ? 30 : 0
    }
  ];

  const getPhaseStatus = (phase) => {
    const phaseOrder = ['assess', 'map', 'analyze', 'report'];
    const currentIndex = phaseOrder.indexOf(currentPhase);
    const phaseIndex = phaseOrder.indexOf(phase.id);
    
    if (phaseIndex < currentIndex) return 'completed';
    if (phaseIndex === currentIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Compliance Journey Progress</h3>
        <div className="flex items-center space-x-2">
          <div className="text-2xl font-bold text-purple-600">{overallProgress}%</div>
          <div className="text-sm text-gray-500">Complete</div>
        </div>
      </div>
      
      {/* Overall Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <motion.div 
          className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${overallProgress}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>

      {/* Phase Indicators */}
      <div className="flex items-center justify-between">
        {phases.map((phase, index) => {
          const status = getPhaseStatus(phase);
          const IconComponent = status === 'completed' ? CheckCircle : Circle;
          
          return (
            <div key={phase.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <motion.div 
                  className={`relative mb-2 ${
                    status === 'completed' ? 'text-green-500' : 
                    status === 'active' ? 'text-purple-600' : 
                    'text-gray-300'
                  }`}
                  whileHover={{ scale: 1.1 }}
                >
                  <IconComponent className="w-8 h-8" />
                  {status === 'active' && (
                    <motion.div 
                      className="absolute inset-0 rounded-full border-2 border-purple-600"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                </motion.div>
                
                <div className="text-center">
                  <div className={`font-medium text-sm ${
                    status === 'active' ? 'text-purple-600' : 
                    status === 'completed' ? 'text-green-600' : 
                    'text-gray-500'
                  }`}>
                    {phase.label}
                  </div>
                  <div className="text-xs text-gray-500 mt-1 max-w-20">
                    {phase.description}
                  </div>
                  {status === 'active' && (
                    <div className="mt-2">
                      <div className="w-16 bg-gray-200 rounded-full h-1">
                        <motion.div 
                          className="bg-purple-500 h-1 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${phase.progress}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                        />
                      </div>
                      <div className="text-xs text-purple-600 mt-1">{phase.progress}%</div>
                    </div>
                  )}
                </div>
              </div>
              
              {index < phases.length - 1 && (
                <div className={`flex-1 h-0.5 mx-4 ${
                  status === 'completed' ? 'bg-green-300' : 'bg-gray-200'
                }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WorkflowProgressIndicator;