import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, TrendingUp, Users, AlertTriangle, CheckCircle } from 'lucide-react';
import ExecutiveDrillDown from './ExecutiveDrillDown';

const DrillDownDemo = () => {
  const [drillDownOpen, setDrillDownOpen] = useState(false);
  const [drillDownType, setDrillDownType] = useState(null);
  const [drillDownContext, setDrillDownContext] = useState(null);

  // Mock dashboard data for demonstration
  const mockDashboardData = {
    compliance_health_score: {
      overall_health_score: 89.2,
      target_health_score: 92,
      health_trend: 'improving',
      industry_benchmark_score: 84,
      peer_percentile_ranking: 78
    },
    predictive_analytics: [
      {
        predicted_values: {
          day_30: { compliance_health_score: 90.1 },
          day_60: { compliance_health_score: 91.3 },
          day_90: { compliance_health_score: 92.5 }
        },
        confidence_intervals: {
          day_30: { lower_bound: 88.2, upper_bound: 92.0 },
          day_60: { lower_bound: 89.1, upper_bound: 93.5 },
          day_90: { lower_bound: 90.0, upper_bound: 95.0 }
        },
        prediction_confidence: 0.88
      }
    ],
    industry_benchmarks: {
      technology_sector: {
        average_health_score: 84.2,
        our_ranking: 'Top 22%'
      }
    },
    investment_roi_analysis: {
      current_program_performance: {
        roi_ratio: 3.2,
        quantified_benefits: '$3.84M',
        total_investment_ytd: '$1.2M'
      }
    },
    strategic_insights: [
      'Compliance health score has improved by 3.2% over the past 30 days',
      'Risk intelligence automation has reduced manual review time by 34 hours/week',
      'Maturity level progression is ahead of schedule by 8 weeks'
    ],
    board_ready_summary: {
      investment_recommendations: {
        priority_investments: [
          {
            area: 'Risk Intelligence Automation',
            amount: '$250K',
            roi_timeline: '6 months'
          },
          {
            area: 'Evidence Quality Enhancement',
            amount: '$180K',
            roi_timeline: '4 months'
          }
        ]
      }
    }
  };

  const handleDrillDown = (type, context = null) => {
    setDrillDownType(type);
    setDrillDownContext(context);
    setDrillDownOpen(true);
  };

  const closeDrillDown = () => {
    setDrillDownOpen(false);
    setDrillDownType(null);
    setDrillDownContext(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent mb-2">
          Executive Dashboard Drill-Down Demo
        </h1>
        <p className="text-slate-600">
          Interactive demonstration of drill-down functionality for Phase 2C-C Week 2 Day 2
        </p>
      </motion.div>

      {/* Demo Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Compliance Health Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 
                     hover:shadow-2xl transition-all duration-300 cursor-pointer group"
          onClick={() => handleDrillDown('compliance_health')}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Target className="text-purple-600" size={24} />
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 text-sm font-medium text-green-600">
                <TrendingUp size={16} />
                <span>IMPROVING</span>
              </div>
            </div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">
            89.2%
          </h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Compliance Health Score</p>
          <p className="text-xs text-green-600">
            +5.2 pts vs industry (84%)
          </p>
          <div className="mt-2 text-xs text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
            Click to drill down by framework & business unit
          </div>
        </motion.div>

        {/* Risk Trajectory */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 
                     hover:shadow-2xl transition-all duration-300 cursor-pointer group"
          onClick={() => handleDrillDown('risk_trajectory')}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-100 rounded-xl">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 text-sm font-medium text-green-600">
                <TrendingUp size={16} />
                <span>DECREASING</span>
              </div>
            </div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">
            34.2
          </h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Risk Score</p>
          <p className="text-xs text-green-600">
            -2.3 pts this month
          </p>
          <div className="mt-2 text-xs text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
            Click for risk trajectory analysis
          </div>
        </motion.div>

        {/* Maturity Progression */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 
                     hover:shadow-2xl transition-all duration-300 cursor-pointer group"
          onClick={() => handleDrillDown('maturity_progression')}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <CheckCircle className="text-blue-600" size={24} />
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 text-sm font-medium text-blue-600">
                <Users size={16} />
                <span>LEVEL 3.2</span>
              </div>
            </div>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-800 mb-2">
            3.2
          </h3>
          <p className="text-slate-600 text-sm font-medium mb-1">Maturity Level</p>
          <p className="text-xs text-blue-600">
            Managed Level - Target 4.0
          </p>
          <div className="mt-2 text-xs text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
            Click for maturity progression analysis
          </div>
        </motion.div>
      </div>

      {/* Usage Instructions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 mb-8"
      >
        <h3 className="text-xl font-bold text-slate-800 mb-4">Drill-Down Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-semibold text-purple-800 mb-2">Compliance Health</h4>
            <p className="text-sm text-slate-600">
              Breakdown by framework, business unit, and control category with trend analysis
            </p>
          </div>
          <div className="p-4 bg-red-50 rounded-lg">
            <h4 className="font-semibold text-red-800 mb-2">Risk Trajectory</h4>
            <p className="text-sm text-slate-600">
              Risk score evolution with contributing controls and mitigation strategies
            </p>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">Maturity Progression</h4>
            <p className="text-sm text-slate-600">
              5-level maturity framework with dimension analysis and improvement roadmap
            </p>
          </div>
        </div>
      </motion.div>

      {/* Executive Drill-Down Modal */}
      <ExecutiveDrillDown
        isOpen={drillDownOpen}
        onClose={closeDrillDown}
        drillDownType={drillDownType}
        contextData={drillDownContext}
        dashboardData={mockDashboardData}
      />
    </div>
  );
};

export default DrillDownDemo;