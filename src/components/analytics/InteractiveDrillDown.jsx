import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight, ChevronDown, ArrowLeft, Maximize2, Minimize2,
  BarChart3, PieChart, TrendingUp, Shield, Building, Users,
  Target, AlertTriangle, CheckCircle, Clock, FileText, Eye
} from 'lucide-react';

const InteractiveDrillDown = ({ 
  data, 
  config = {}, 
  onDataPointClick,
  onBreadcrumbClick,
  className = ""
}) => {
  const [drillStack, setDrillStack] = useState([]);
  const [currentLevel, setCurrentLevel] = useState(data);
  const [isExpanded, setIsExpanded] = useState(false);
  const [viewMode, setViewMode] = useState('card'); // 'card', 'table', 'chart'

  // Drill down hierarchy configuration
  const drillHierarchy = {
    organization: {
      icon: Building,
      color: '#8B5CF6',
      children: 'frameworks',
      label: 'Organization Overview'
    },
    frameworks: {
      icon: Shield,
      color: '#10B981',
      children: 'categories',
      label: 'Framework Analysis'
    },
    categories: {
      icon: Target,
      color: '#F59E0B',
      children: 'controls',
      label: 'Category Breakdown'
    },
    controls: {
      icon: CheckCircle,
      color: '#EF4444',
      children: 'assessments',
      label: 'Control Details'
    },
    assessments: {
      icon: FileText,
      color: '#6366F1',
      children: 'evidence',
      label: 'Assessment Analysis'
    },
    evidence: {
      icon: Eye,
      color: '#EC4899',
      children: null,
      label: 'Evidence Items'
    }
  };

  // Handle drill down
  const handleDrillDown = (item, level) => {
    const newStack = [...drillStack, { level: currentLevel, levelName: level, item: null }];
    setDrillStack(newStack);
    
    // Simulate API call for drill down data
    const drillDownData = generateDrillDownData(item, level);
    setCurrentLevel(drillDownData);
    
    if (onDataPointClick) {
      onDataPointClick(item, level, newStack);
    }
  };

  // Handle breadcrumb navigation
  const handleBreadcrumbClick = (index) => {
    if (index === -1) {
      // Back to root
      setDrillStack([]);
      setCurrentLevel(data);
    } else {
      // Navigate to specific level
      const newStack = drillStack.slice(0, index + 1);
      setDrillStack(newStack);
      setCurrentLevel(newStack[index].level);
    }
    
    if (onBreadcrumbClick) {
      onBreadcrumbClick(index);
    }
  };

  // Generate drill down data based on level
  const generateDrillDownData = (item, currentLevelName) => {
    const hierarchy = drillHierarchy[currentLevelName];
    if (!hierarchy || !hierarchy.children) return { items: [], metadata: {} };

    // Sample data generation based on drill down level
    switch (hierarchy.children) {
      case 'frameworks':
        return {
          items: [
            {
              id: 'nist-csf-v2',
              name: 'NIST Cybersecurity Framework v2.0',
              value: 87.5,
              trend: 'improving',
              status: 'active',
              details: { controls: 106, assessed: 98, coverage: '92.5%' },
              riskLevel: 'medium'
            },
            {
              id: 'iso-27001-2022',
              name: 'ISO 27001:2022',
              value: 91.2,
              trend: 'stable',
              status: 'active',
              details: { controls: 93, assessed: 87, coverage: '93.5%' },
              riskLevel: 'low'
            },
            {
              id: 'soc2-tsc',
              name: 'SOC 2 TSC',
              value: 78.3,
              trend: 'improving',
              status: 'active',
              details: { controls: 64, assessed: 52, coverage: '81.3%' },
              riskLevel: 'medium'
            },
            {
              id: 'gdpr',
              name: 'GDPR',
              value: 72.8,
              trend: 'declining',
              status: 'attention-needed',
              details: { controls: 21, assessed: 14, coverage: '66.7%' },
              riskLevel: 'high'
            }
          ],
          metadata: {
            totalItems: 4,
            levelName: 'frameworks',
            parentItem: item
          }
        };
        
      case 'categories':
        return {
          items: [
            {
              id: 'access-control',
              name: 'Access Control',
              value: 89.4,
              trend: 'improving',
              status: 'good',
              details: { controls: 64, maturity: 3.4, risk: 'low' },
              riskLevel: 'low'
            },
            {
              id: 'data-protection',
              name: 'Data Protection',
              value: 82.6,
              trend: 'stable',
              status: 'good',
              details: { controls: 52, maturity: 3.1, risk: 'medium' },
              riskLevel: 'medium'
            },
            {
              id: 'incident-response',
              name: 'Incident Response',
              value: 75.9,
              trend: 'improving',
              status: 'needs-improvement',
              details: { controls: 38, maturity: 2.8, risk: 'medium' },
              riskLevel: 'medium'
            },
            {
              id: 'risk-management',
              name: 'Risk Management',
              value: 91.3,
              trend: 'stable',
              status: 'excellent',
              details: { controls: 45, maturity: 3.7, risk: 'low' },
              riskLevel: 'low'
            },
            {
              id: 'governance',
              name: 'Governance',
              value: 86.7,
              trend: 'improving',
              status: 'good',
              details: { controls: 41, maturity: 3.5, risk: 'low' },
              riskLevel: 'low'
            }
          ],
          metadata: {
            totalItems: 5,
            levelName: 'categories',
            parentItem: item
          }
        };
        
      case 'controls':
        return {
          items: Array.from({ length: 12 }, (_, i) => ({
            id: `control-${i + 1}`,
            name: `Control ${String.fromCharCode(65 + i)}.${i + 1} - Security Control`,
            value: 85 + (Math.random() * 15),
            trend: ['improving', 'stable', 'declining'][Math.floor(Math.random() * 3)],
            status: ['implemented', 'partial', 'not-implemented'][Math.floor(Math.random() * 3)],
            details: {
              lastAssessed: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
              assignee: ['Alice Johnson', 'Bob Smith', 'Carol Brown'][Math.floor(Math.random() * 3)],
              evidenceCount: Math.floor(Math.random() * 10) + 1
            },
            riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)]
          })),
          metadata: {
            totalItems: 12,
            levelName: 'controls',
            parentItem: item
          }
        };
        
      default:
        return { items: [], metadata: {} };
    }
  };

  // Get current level info
  const getCurrentLevelInfo = () => {
    const levelName = currentLevel.metadata?.levelName || 'organization';
    return drillHierarchy[levelName] || drillHierarchy.organization;
  };

  const levelInfo = getCurrentLevelInfo();
  const Icon = levelInfo.icon;

  // Render item based on view mode
  const renderItem = (item, index) => {
    const trendIcon = item.trend === 'improving' ? TrendingUp : 
                     item.trend === 'declining' ? AlertTriangle : 
                     CheckCircle;
    
    const trendColor = item.trend === 'improving' ? 'text-green-600' : 
                      item.trend === 'declining' ? 'text-red-600' : 
                      'text-blue-600';

    const riskColor = item.riskLevel === 'high' ? 'bg-red-100 text-red-800' :
                     item.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                     'bg-green-100 text-green-800';

    if (viewMode === 'card') {
      return (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          whileHover={{ scale: 1.02, y: -2 }}
          className="bg-white rounded-xl p-4 shadow-lg border border-slate-200/50 hover:shadow-xl 
                     transition-all cursor-pointer"
          onClick={() => handleDrillDown(item, currentLevel.metadata?.levelName)}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Icon size={20} style={{ color: levelInfo.color }} />
              <h4 className="font-semibold text-slate-800 truncate">{item.name}</h4>
            </div>
            <ChevronRight size={16} className="text-slate-400" />
          </div>
          
          <div className="flex items-center justify-between mb-3">
            <div className="text-2xl font-bold" style={{ color: levelInfo.color }}>
              {typeof item.value === 'number' ? item.value.toFixed(1) : item.value}
              {typeof item.value === 'number' && '%'}
            </div>
            <div className={`flex items-center space-x-1 ${trendColor}`}>
              {React.createElement(trendIcon, { size: 16 })}
              <span className="text-xs font-medium capitalize">{item.trend}</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${riskColor}`}>
              {item.riskLevel?.toUpperCase() || item.status?.toUpperCase()}
            </span>
            {item.details && (
              <div className="text-xs text-slate-500">
                {Object.entries(item.details).slice(0, 2).map(([key, value], i) => (
                  <div key={key}>
                    {key}: {value}
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      );
    }

    // Table view mode
    return (
      <motion.tr
        key={item.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.03 }}
        className="hover:bg-slate-50 cursor-pointer transition-colors"
        onClick={() => handleDrillDown(item, currentLevel.metadata?.levelName)}
      >
        <td className="px-4 py-3">
          <div className="flex items-center space-x-2">
            <Icon size={16} style={{ color: levelInfo.color }} />
            <span className="font-medium text-slate-800">{item.name}</span>
          </div>
        </td>
        <td className="px-4 py-3 text-right">
          <span className="font-bold" style={{ color: levelInfo.color }}>
            {typeof item.value === 'number' ? item.value.toFixed(1) : item.value}
            {typeof item.value === 'number' && '%'}
          </span>
        </td>
        <td className="px-4 py-3">
          <div className={`flex items-center space-x-1 ${trendColor}`}>
            {React.createElement(trendIcon, { size: 14 })}
            <span className="text-sm capitalize">{item.trend}</span>
          </div>
        </td>
        <td className="px-4 py-3">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${riskColor}`}>
            {item.riskLevel?.toUpperCase() || item.status?.toUpperCase()}
          </span>
        </td>
        <td className="px-4 py-3 text-right">
          <ChevronRight size={16} className="text-slate-400" />
        </td>
      </motion.tr>
    );
  };

  return (
    <div className={`bg-white rounded-2xl shadow-xl border border-slate-200/50 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Icon size={24} style={{ color: levelInfo.color }} />
            <div>
              <h3 className="text-xl font-bold text-slate-800">{levelInfo.label}</h3>
              <p className="text-slate-600 text-sm">
                {currentLevel.items?.length || 0} items • Interactive drill-down analysis
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* View Mode Buttons */}
            <div className="flex items-center bg-slate-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('card')}
                className={`p-2 rounded transition-colors ${
                  viewMode === 'card' ? 'bg-white shadow-sm text-purple-600' : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <BarChart3 size={16} />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 rounded transition-colors ${
                  viewMode === 'table' ? 'bg-white shadow-sm text-purple-600' : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <PieChart size={16} />
              </button>
            </div>
            
            {/* Expand Button */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 text-slate-600 hover:text-slate-800 transition-colors"
            >
              {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          </div>
        </div>
        
        {/* Breadcrumb Navigation */}
        {drillStack.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center space-x-2 mt-4 text-sm"
          >
            <button
              onClick={() => handleBreadcrumbClick(-1)}
              className="flex items-center space-x-1 text-purple-600 hover:text-purple-800 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Root</span>
            </button>
            
            <ChevronRight size={14} className="text-slate-400" />
            
            {drillStack.map((level, index) => (
              <React.Fragment key={index}>
                <button
                  onClick={() => handleBreadcrumbClick(index)}
                  className="text-slate-600 hover:text-slate-800 transition-colors"
                >
                  {drillHierarchy[level.levelName]?.label || level.levelName}
                </button>
                {index < drillStack.length - 1 && (
                  <ChevronRight size={14} className="text-slate-400" />
                )}
              </React.Fragment>
            ))}
          </motion.div>
        )}
      </div>

      {/* Content */}
      <div className={`${isExpanded ? 'h-96 overflow-y-auto' : ''}`}>
        {currentLevel.items && currentLevel.items.length > 0 ? (
          <>
            {viewMode === 'card' ? (
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {currentLevel.items.map((item, index) => renderItem(item, index))}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Name</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-slate-700">Value</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Trend</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Status</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-slate-700">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentLevel.items.map((item, index) => renderItem(item, index))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <div className="p-12 text-center">
            <Icon size={48} className="mx-auto mb-4 text-slate-400" />
            <h4 className="text-lg font-medium text-slate-600 mb-2">No Data Available</h4>
            <p className="text-slate-500">No items found at this level of analysis.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InteractiveDrillDown;