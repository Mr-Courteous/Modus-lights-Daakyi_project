import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Filter, X, ChevronDown, Calendar, Building, Shield, 
  Target, Users, TrendingUp, Search, RefreshCw, Download
} from 'lucide-react';

const AdvancedFiltering = ({ onFiltersChange, initialFilters = {}, dashboardType = 'executive' }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState({
    timeRange: initialFilters.timeRange || '30d',
    frameworks: initialFilters.frameworks || [],
    businessUnits: initialFilters.businessUnits || [],
    riskLevels: initialFilters.riskLevels || [],
    maturityLevels: initialFilters.maturityLevels || [],
    assessmentStatus: initialFilters.assessmentStatus || [],
    evidenceTypes: initialFilters.evidenceTypes || [],
    userRoles: initialFilters.userRoles || [],
    searchQuery: initialFilters.searchQuery || ''
  });

  const [activeFiltersCount, setActiveFiltersCount] = useState(0);

  // Filter options based on dashboard type
  const filterOptions = {
    timeRange: [
      { value: '7d', label: '7 Days', icon: Calendar },
      { value: '30d', label: '30 Days', icon: Calendar },
      { value: '90d', label: '90 Days', icon: Calendar },
      { value: '6m', label: '6 Months', icon: Calendar },
      { value: '1y', label: '1 Year', icon: Calendar },
      { value: 'custom', label: 'Custom Range', icon: Calendar }
    ],
    frameworks: [
      { value: 'nist-csf-v2', label: 'NIST CSF v2.0', color: '#8B5CF6', icon: Shield },
      { value: 'iso-27001-2022', label: 'ISO 27001:2022', color: '#10B981', icon: Shield },
      { value: 'soc2-tsc', label: 'SOC 2 TSC', color: '#F59E0B', icon: Shield },
      { value: 'gdpr', label: 'GDPR', color: '#EF4444', icon: Shield },
      { value: 'hipaa', label: 'HIPAA', color: '#6366F1', icon: Shield },
      { value: 'pci-dss', label: 'PCI DSS', color: '#EC4899', icon: Shield }
    ],
    businessUnits: [
      { value: 'information-technology', label: 'Information Technology', icon: Building },
      { value: 'security', label: 'Security', icon: Building },
      { value: 'compliance', label: 'Compliance', icon: Building },
      { value: 'operations', label: 'Operations', icon: Building },
      { value: 'human-resources', label: 'Human Resources', icon: Building },
      { value: 'finance', label: 'Finance & Accounting', icon: Building },
      { value: 'legal', label: 'Legal', icon: Building },
      { value: 'executive', label: 'Executive', icon: Building }
    ],
    riskLevels: [
      { value: 'critical', label: 'Critical', color: '#EF4444', icon: TrendingUp },
      { value: 'high', label: 'High', color: '#F59E0B', icon: TrendingUp },
      { value: 'medium', label: 'Medium', color: '#8B5CF6', icon: TrendingUp },
      { value: 'low', label: 'Low', color: '#10B981', icon: TrendingUp }
    ],
    maturityLevels: [
      { value: '1', label: 'Level 1 - Initial', color: '#EF4444', icon: Target },
      { value: '2', label: 'Level 2 - Managed', color: '#F59E0B', icon: Target },
      { value: '3', label: 'Level 3 - Defined', color: '#8B5CF6', icon: Target },
      { value: '4', label: 'Level 4 - Quantitatively Managed', color: '#10B981', icon: Target },
      { value: '5', label: 'Level 5 - Optimized', color: '#059669', icon: Target }
    ],
    assessmentStatus: [
      { value: 'completed', label: 'Completed', color: '#10B981', icon: Target },
      { value: 'in-progress', label: 'In Progress', color: '#F59E0B', icon: Target },
      { value: 'draft', label: 'Draft', color: '#6B7280', icon: Target },
      { value: 'overdue', label: 'Overdue', color: '#EF4444', icon: Target },
      { value: 'pending-review', label: 'Pending Review', color: '#8B5CF6', icon: Target }
    ],
    evidenceTypes: [
      { value: 'policies', label: 'Policies', icon: Shield },
      { value: 'procedures', label: 'Procedures', icon: Shield },
      { value: 'screenshots', label: 'Screenshots', icon: Shield },
      { value: 'logs', label: 'System Logs', icon: Shield },
      { value: 'certificates', label: 'Certificates', icon: Shield },
      { value: 'reports', label: 'Reports', icon: Shield }
    ],
    userRoles: [
      { value: 'assessor', label: 'Assessors', icon: Users },
      { value: 'reviewer', label: 'Reviewers', icon: Users },
      { value: 'validator', label: 'Validators', icon: Users },
      { value: 'manager', label: 'Managers', icon: Users },
      { value: 'auditor', label: 'Auditors', icon: Users }
    ]
  };

  // Dashboard-specific filter visibility
  const getVisibleFilters = () => {
    switch (dashboardType) {
      case 'executive':
        return ['timeRange', 'frameworks', 'businessUnits', 'riskLevels', 'maturityLevels'];
      case 'tactical':
        return ['timeRange', 'frameworks', 'businessUnits', 'assessmentStatus', 'evidenceTypes', 'userRoles'];
      case 'operational':
        return ['timeRange', 'assessmentStatus', 'evidenceTypes', 'riskLevels'];
      default:
        return Object.keys(filterOptions);
    }
  };

  // Count active filters
  useEffect(() => {
    let count = 0;
    
    if (filters.timeRange !== '30d') count++;
    if (filters.frameworks.length > 0) count++;
    if (filters.businessUnits.length > 0) count++;
    if (filters.riskLevels.length > 0) count++;
    if (filters.maturityLevels.length > 0) count++;
    if (filters.assessmentStatus.length > 0) count++;
    if (filters.evidenceTypes.length > 0) count++;
    if (filters.userRoles.length > 0) count++;
    if (filters.searchQuery.length > 0) count++;
    
    setActiveFiltersCount(count);
  }, [filters]);

  // Handle filter changes
  const handleFilterChange = (filterType, value, isMultiSelect = true) => {
    let newFilters;
    
    if (isMultiSelect) {
      const currentValues = filters[filterType] || [];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];
      
      newFilters = { ...filters, [filterType]: newValues };
    } else {
      newFilters = { ...filters, [filterType]: value };
    }
    
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  // Clear all filters
  const clearAllFilters = () => {
    const clearedFilters = {
      timeRange: '30d',
      frameworks: [],
      businessUnits: [],
      riskLevels: [],
      maturityLevels: [],
      assessmentStatus: [],
      evidenceTypes: [],
      userRoles: [],
      searchQuery: ''
    };
    
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  // Remove specific filter
  const removeFilter = (filterType, value = null) => {
    if (filterType === 'timeRange') {
      handleFilterChange('timeRange', '30d', false);
    } else if (filterType === 'searchQuery') {
      handleFilterChange('searchQuery', '', false);
    } else if (value) {
      handleFilterChange(filterType, value, true);
    } else {
      handleFilterChange(filterType, [], false);
    }
  };

  const visibleFilters = getVisibleFilters();

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200/50 mb-6">
      {/* Filter Header */}
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <motion.button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-100 hover:bg-purple-200 
                         rounded-lg transition-colors font-medium text-purple-700"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Filter size={20} />
              <span>Advanced Filters</span>
              {activeFiltersCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="px-2 py-1 bg-purple-600 text-white text-xs rounded-full font-bold"
                >
                  {activeFiltersCount}
                </motion.div>
              )}
              <ChevronDown 
                size={16} 
                className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              />
            </motion.button>
            
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search controls, assessments, evidence..."
                value={filters.searchQuery}
                onChange={(e) => handleFilterChange('searchQuery', e.target.value, false)}
                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 
                         focus:border-transparent w-64"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {activeFiltersCount > 0 && (
              <motion.button
                onClick={clearAllFilters}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="px-3 py-1 text-sm text-slate-600 hover:text-red-600 transition-colors"
              >
                Clear All
              </motion.button>
            )}
          </div>
        </div>
        
        {/* Active Filters Tags */}
        <AnimatePresence>
          {activeFiltersCount > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap gap-2 mt-3"
            >
              {/* Time Range Tag */}
              {filters.timeRange !== '30d' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2 px-3 py-1 bg-blue-100 text-blue-800 
                           rounded-full text-sm"
                >
                  <Calendar size={12} />
                  <span>{filterOptions.timeRange.find(t => t.value === filters.timeRange)?.label}</span>
                  <button
                    onClick={() => removeFilter('timeRange')}
                    className="hover:text-blue-900"
                  >
                    <X size={12} />
                  </button>
                </motion.div>
              )}
              
              {/* Search Query Tag */}
              {filters.searchQuery && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2 px-3 py-1 bg-green-100 text-green-800 
                           rounded-full text-sm"
                >
                  <Search size={12} />
                  <span>"{filters.searchQuery}"</span>
                  <button
                    onClick={() => removeFilter('searchQuery')}
                    className="hover:text-green-900"
                  >
                    <X size={12} />
                  </button>
                </motion.div>
              )}
              
              {/* Multi-select Filter Tags */}
              {Object.entries(filters).map(([key, values]) => {
                if (!Array.isArray(values) || values.length === 0 || !filterOptions[key]) return null;
                
                return values.map(value => {
                  const option = filterOptions[key].find(o => o.value === value);
                  if (!option) return null;
                  
                  return (
                    <motion.div
                      key={`${key}-${value}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center space-x-2 px-3 py-1 bg-purple-100 text-purple-800 
                               rounded-full text-sm"
                    >
                      {option.icon && <option.icon size={12} />}
                      <span>{option.label}</span>
                      <button
                        onClick={() => removeFilter(key, value)}
                        className="hover:text-purple-900"
                      >
                        <X size={12} />
                      </button>
                    </motion.div>
                  );
                });
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Expanded Filter Options */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Time Range */}
              {visibleFilters.includes('timeRange') && (
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3 flex items-center">
                    <Calendar size={16} className="mr-2 text-blue-600" />
                    Time Range
                  </h4>
                  <div className="space-y-2">
                    {filterOptions.timeRange.map(option => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="radio"
                          name="timeRange"
                          value={option.value}
                          checked={filters.timeRange === option.value}
                          onChange={(e) => handleFilterChange('timeRange', e.target.value, false)}
                          className="mr-2"
                        />
                        <span className="text-sm text-slate-700">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Frameworks */}
              {visibleFilters.includes('frameworks') && (
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3 flex items-center">
                    <Shield size={16} className="mr-2 text-purple-600" />
                    Frameworks
                  </h4>
                  <div className="space-y-2">
                    {filterOptions.frameworks.map(option => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.frameworks.includes(option.value)}
                          onChange={() => handleFilterChange('frameworks', option.value)}
                          className="mr-2"
                        />
                        <div className="flex items-center">
                          <div
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: option.color }}
                          />
                          <span className="text-sm text-slate-700">{option.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Business Units */}
              {visibleFilters.includes('businessUnits') && (
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3 flex items-center">
                    <Building size={16} className="mr-2 text-green-600" />
                    Business Units
                  </h4>
                  <div className="space-y-2">
                    {filterOptions.businessUnits.map(option => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.businessUnits.includes(option.value)}
                          onChange={() => handleFilterChange('businessUnits', option.value)}
                          className="mr-2"
                        />
                        <span className="text-sm text-slate-700">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Risk Levels */}
              {visibleFilters.includes('riskLevels') && (
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3 flex items-center">
                    <TrendingUp size={16} className="mr-2 text-red-600" />
                    Risk Levels
                  </h4>
                  <div className="space-y-2">
                    {filterOptions.riskLevels.map(option => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.riskLevels.includes(option.value)}
                          onChange={() => handleFilterChange('riskLevels', option.value)}
                          className="mr-2"
                        />
                        <div className="flex items-center">
                          <div
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: option.color }}
                          />
                          <span className="text-sm text-slate-700">{option.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Maturity Levels */}
              {visibleFilters.includes('maturityLevels') && (
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3 flex items-center">
                    <Target size={16} className="mr-2 text-orange-600" />
                    Maturity Levels
                  </h4>
                  <div className="space-y-2">
                    {filterOptions.maturityLevels.map(option => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.maturityLevels.includes(option.value)}
                          onChange={() => handleFilterChange('maturityLevels', option.value)}
                          className="mr-2"
                        />
                        <div className="flex items-center">
                          <div
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: option.color }}
                          />
                          <span className="text-sm text-slate-700">{option.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Assessment Status */}
              {visibleFilters.includes('assessmentStatus') && (
                <div>
                  <h4 className="font-semibold text-slate-800 mb-3 flex items-center">
                    <Target size={16} className="mr-2 text-indigo-600" />
                    Assessment Status
                  </h4>
                  <div className="space-y-2">
                    {filterOptions.assessmentStatus.map(option => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.assessmentStatus.includes(option.value)}
                          onChange={() => handleFilterChange('assessmentStatus', option.value)}
                          className="mr-2"
                        />
                        <div className="flex items-center">
                          <div
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: option.color }}
                          />
                          <span className="text-sm text-slate-700">{option.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdvancedFiltering;