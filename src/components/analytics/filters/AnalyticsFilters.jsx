import React, { useState } from 'react';
import { Calendar, Filter, Download, RefreshCw, X } from 'lucide-react';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import DaakyiButton from '../../ui/DaakyiButton';

/**
 * Analytics Filters Component
 * Provides filtering controls for analytics dashboards
 * 
 * Features:
 * - Date range selection
 * - Framework filtering
 * - Role-based filtering
 * - Real-time refresh
 * - Export functionality
 * - Clear all filters
 */

const AnalyticsFilters = ({
  dateRange = { start: null, end: null },
  onDateRangeChange = () => {},
  frameworks = [],
  selectedFrameworks = [],
  onFrameworkChange = () => {},
  roles = [],
  selectedRoles = [],
  onRoleChange = () => {},
  onRefresh = () => {},
  onExport = () => {},
  onClearAll = () => {},
  loading = false,
  className = ""
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Predefined date ranges
  const dateRanges = [
    { label: 'Last 7 days', value: 7 },
    { label: 'Last 30 days', value: 30 },
    { label: 'Last 90 days', value: 90 },
    { label: 'Last 6 months', value: 180 },
    { label: 'Last year', value: 365 }
  ];

  const handleDateRangeSelect = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    onDateRangeChange({ start, end });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (dateRange.start && dateRange.end) count++;
    if (selectedFrameworks.length > 0) count++;
    if (selectedRoles.length > 0) count++;
    return count;
  };

  const formatDate = (date) => {
    if (!date) return '';
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Card className={`p-4 ${className}`} style={{ backgroundColor: 'var(--daakyi-background-card)' }}>
      {/* Filter Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5" style={{ color: 'var(--daakyi-primary)' }} />
          <h3 
            className="font-semibold"
            style={{ color: 'var(--daakyi-text)' }}
          >
            Analytics Filters
          </h3>
          {getActiveFiltersCount() > 0 && (
            <Badge 
              className="ml-2"
              style={{ backgroundColor: 'var(--daakyi-primary)', color: 'white' }}
            >
              {getActiveFiltersCount()} active
            </Badge>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <DaakyiButton
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </DaakyiButton>
          
          <DaakyiButton
            variant="secondary"
            size="sm"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </DaakyiButton>
          
          <DaakyiButton
            variant="primary"
            size="sm"
            onClick={onExport}
          >
            <Download className="w-4 h-4 mr-1" />
            Export
          </DaakyiButton>
        </div>
      </div>

      {/* Always Visible: Quick Date Range */}
      <div className="flex flex-wrap gap-2 mb-4">
        {dateRanges.slice(0, 3).map((range) => (
          <DaakyiButton
            key={range.value}
            variant="ghost"
            size="sm"
            onClick={() => handleDateRangeSelect(range.value)}
            className={dateRange.start && 
              Math.ceil((new Date() - dateRange.start) / (1000 * 60 * 60 * 24)) === range.value
              ? 'bg-blue-50 text-blue-600' : ''
            }
          >
            <Calendar className="w-3 h-3 mr-1" />
            {range.label}
          </DaakyiButton>
        ))}
        
        {dateRange.start && dateRange.end && (
          <Badge 
            variant="outline"
            className="flex items-center"
            style={{ borderColor: 'var(--daakyi-primary)', color: 'var(--daakyi-primary)' }}
          >
            {formatDate(dateRange.start)} - {formatDate(dateRange.end)}
            <X 
              className="w-3 h-3 ml-1 cursor-pointer hover:bg-gray-100 rounded"
              onClick={() => onDateRangeChange({ start: null, end: null })}
            />
          </Badge>
        )}
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="space-y-4 pt-4 border-t" style={{ borderColor: 'var(--daakyi-border)' }}>
          {/* Extended Date Ranges */}
          <div>
            <label 
              className="block text-sm font-medium mb-2"
              style={{ color: 'var(--daakyi-text-secondary)' }}
            >
              Extended Date Ranges
            </label>
            <div className="flex flex-wrap gap-2">
              {dateRanges.slice(3).map((range) => (
                <DaakyiButton
                  key={range.value}
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDateRangeSelect(range.value)}
                  className={dateRange.start && 
                    Math.ceil((new Date() - dateRange.start) / (1000 * 60 * 60 * 24)) === range.value
                    ? 'bg-blue-50 text-blue-600' : ''
                  }
                >
                  {range.label}
                </DaakyiButton>
              ))}
            </div>
          </div>

          {/* Framework Filter */}
          {frameworks.length > 0 && (
            <div>
              <label 
                className="block text-sm font-medium mb-2"
                style={{ color: 'var(--daakyi-text-secondary)' }}
              >
                Frameworks ({selectedFrameworks.length} selected)
              </label>
              <div className="flex flex-wrap gap-2">
                {frameworks.map((framework) => (
                  <DaakyiButton
                    key={framework}
                    variant={selectedFrameworks.includes(framework) ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => {
                      const updated = selectedFrameworks.includes(framework)
                        ? selectedFrameworks.filter(f => f !== framework)
                        : [...selectedFrameworks, framework];
                      onFrameworkChange(updated);
                    }}
                  >
                    {framework}
                  </DaakyiButton>
                ))}
              </div>
            </div>
          )}

          {/* Role Filter */}
          {roles.length > 0 && (
            <div>
              <label 
                className="block text-sm font-medium mb-2"
                style={{ color: 'var(--daakyi-text-secondary)' }}
              >
                Roles ({selectedRoles.length} selected)
              </label>
              <div className="flex flex-wrap gap-2">
                {roles.map((role) => (
                  <DaakyiButton
                    key={role}
                    variant={selectedRoles.includes(role) ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => {
                      const updated = selectedRoles.includes(role)
                        ? selectedRoles.filter(r => r !== role)
                        : [...selectedRoles, role];
                      onRoleChange(updated);
                    }}
                  >
                    {role}
                  </DaakyiButton>
                ))}
              </div>
            </div>
          )}

          {/* Clear All Button */}
          {getActiveFiltersCount() > 0 && (
            <div className="pt-2">
              <DaakyiButton
                variant="ghost"
                size="sm"
                onClick={onClearAll}
                className="text-red-600 hover:bg-red-50"
              >
                <X className="w-4 h-4 mr-1" />
                Clear All Filters
              </DaakyiButton>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};

export default AnalyticsFilters;