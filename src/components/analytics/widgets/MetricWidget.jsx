import React from 'react';
import { TrendingUp, TrendingDown, Minus, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import DaakyiTooltip from '../../ui/DaakyiTooltip';
import { DaakyiProgressBar } from '../../ui/DaakyiLoader';

/**
 * Metric Widget Component
 * Enhanced metric display with trends, tooltips, and interactive features
 * 
 * Features:
 * - Trend indicators
 * - Progress visualization
 * - Tooltips with detailed information
 * - Click to drill down
 * - Multiple display formats
 */

const MetricWidget = ({
  title = "",
  value = 0,
  previousValue = 0,
  unit = "",
  format = "number", // 'number', 'percentage', 'currency', 'duration'
  icon: Icon = null,
  trend = null, // 'up', 'down', 'stable', 'auto'
  trendValue = null,
  subtitle = "",
  tooltip = "",
  onClick = null,
  progress = null, // { current, total, label }
  status = "default", // 'default', 'success', 'warning', 'error', 'info'
  loading = false,
  className = ""
}) => {
  // Auto-calculate trend if not provided
  const calculateTrend = () => {
    if (trend && trend !== 'auto') return trend;
    if (previousValue === 0) return 'stable';
    if (value > previousValue) return 'up';
    if (value < previousValue) return 'down';
    return 'stable';
  };

  const calculatedTrend = calculateTrend();

  // Calculate trend percentage
  const getTrendPercentage = () => {
    if (trendValue) return trendValue;
    if (previousValue === 0) return 0;
    return ((value - previousValue) / previousValue * 100).toFixed(1);
  };

  // Format value based on format type
  const formatValue = (val) => {
    switch (format) {
      case 'percentage':
        return `${val}%`;
      case 'currency':
        return `$${val.toLocaleString()}`;
      case 'duration':
        return `${val} days`;
      default:
        return val.toLocaleString();
    }
  };

  // Get status colors
  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'var(--daakyi-success)';
      case 'warning':
        return 'var(--daakyi-accent)';
      case 'error':
        return 'var(--daakyi-error)';
      case 'info':
        return 'var(--daakyi-primary)';
      default:
        return 'var(--daakyi-text)';
    }
  };

  // Get trend color and icon
  const getTrendDisplay = () => {
    const percentage = getTrendPercentage();
    
    switch (calculatedTrend) {
      case 'up':
        return {
          icon: TrendingUp,
          color: 'var(--daakyi-success)',
          text: `+${percentage}%`
        };
      case 'down':
        return {
          icon: TrendingDown,
          color: 'var(--daakyi-error)',
          text: `${percentage}%`
        };
      default:
        return {
          icon: Minus,
          color: 'var(--daakyi-text-muted)',
          text: 'No change'
        };
    }
  };

  const trendDisplay = getTrendDisplay();

  // Loading state
  if (loading) {
    return (
      <Card className={`daakyi-card ${className}`}>
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const widgetContent = (
    <Card className={`daakyi-card ${onClick ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''} ${className}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            {/* Title and Subtitle */}
            <div className="mb-4">
              <p 
                className="text-sm font-medium"
                style={{ color: 'var(--daakyi-text-secondary)' }}
              >
                {title}
              </p>
              {subtitle && (
                <p 
                  className="text-xs mt-1"
                  style={{ color: 'var(--daakyi-text-muted)' }}
                >
                  {subtitle}
                </p>
              )}
            </div>

            {/* Main Value */}
            <div className="flex items-baseline space-x-2 mb-2">
              <p 
                className="text-3xl font-bold"
                style={{ color: getStatusColor() }}
              >
                {formatValue(value)}
                {unit && <span className="text-sm font-normal ml-1">{unit}</span>}
              </p>
            </div>

            {/* Trend Indicator */}
            <div className="flex items-center space-x-1">
              <trendDisplay.icon 
                className="w-3 h-3"
                style={{ color: trendDisplay.color }}
              />
              <span 
                className="text-xs font-medium"
                style={{ color: trendDisplay.color }}
              >
                {trendDisplay.text}
              </span>
              <span 
                className="text-xs"
                style={{ color: 'var(--daakyi-text-muted)' }}
              >
                from last period
              </span>
            </div>

            {/* Progress Bar */}
            {progress && (
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: 'var(--daakyi-text-secondary)' }}>
                    {progress.label || 'Progress'}
                  </span>
                  <span style={{ color: 'var(--daakyi-text)' }}>
                    {progress.current}/{progress.total}
                  </span>
                </div>
                <DaakyiProgressBar 
                  progress={(progress.current / progress.total) * 100}
                  variant={status === 'error' ? 'error' : status === 'warning' ? 'warning' : 'success'}
                />
              </div>
            )}
          </div>

          {/* Icon */}
          {Icon && (
            <div 
              className="p-3 rounded-xl ml-4"
              style={{ 
                backgroundColor: `${getStatusColor()}20`
              }}
            >
              <Icon 
                className="w-6 h-6"
                style={{ color: getStatusColor() }}
              />
            </div>
          )}
        </div>

        {/* Click indicator */}
        {onClick && (
          <div className="flex justify-end mt-2">
            <Eye 
              className="w-4 h-4 opacity-50 hover:opacity-75 transition-opacity"
              style={{ color: 'var(--daakyi-text-muted)' }}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );

  // Wrap with tooltip if provided
  if (tooltip) {
    return (
      <DaakyiTooltip content={tooltip}>
        <div onClick={onClick}>
          {widgetContent}
        </div>
      </DaakyiTooltip>
    );
  }

  return (
    <div onClick={onClick}>
      {widgetContent}
    </div>
  );
};

export default MetricWidget;