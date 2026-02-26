import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

/**
 * Universal Analytics Chart Component
 * Supports multiple chart types with DAAKYI design system integration
 * 
 * Props:
 * - type: 'area' | 'bar' | 'line' | 'pie' | 'radar'
 * - data: array of data objects
 * - config: configuration object for chart customization
 * - height: chart height (default: 300)
 * - loading: loading state
 */

const AnalyticsChart = ({ 
  type = 'bar', 
  data = [], 
  config = {}, 
  height = 300, 
  loading = false,
  className = ""
}) => {
  // DAAKYI color palette for charts
  const colors = {
    primary: 'var(--daakyi-primary)',
    secondary: 'var(--daakyi-secondary)',
    success: 'var(--daakyi-success)',
    warning: 'var(--daakyi-accent)',
    error: 'var(--daakyi-error)',
    info: '#3B82F6',
    muted: 'var(--daakyi-text-muted)'
  };

  const defaultColors = [
    colors.primary,
    colors.success,
    colors.warning,
    colors.info,
    colors.secondary,
    colors.error
  ];

  // Custom tooltip styling
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div 
          className="p-3 rounded-lg shadow-lg border"
          style={{ 
            backgroundColor: 'var(--daakyi-background-card)',
            borderColor: 'var(--daakyi-border)'
          }}
        >
          {label && (
            <p 
              className="text-sm font-medium mb-1"
              style={{ color: 'var(--daakyi-text)' }}
            >
              {label}
            </p>
          )}
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? 
                entry.value.toLocaleString() : entry.value}
              {config.unit && ` ${config.unit}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Loading state
  if (loading) {
    return (
      <div 
        className={`flex items-center justify-center ${className}`}
        style={{ height }}
      >
        <div className="animate-spin rounded-full h-8 w-8 border-b-2" 
             style={{ borderColor: 'var(--daakyi-primary)' }}>
        </div>
      </div>
    );
  }

  // Empty state
  if (!data || data.length === 0) {
    return (
      <div 
        className={`flex items-center justify-center ${className}`}
        style={{ height }}
      >
        <div className="text-center">
          <div 
            className="text-lg font-medium mb-2"
            style={{ color: 'var(--daakyi-text-muted)' }}
          >
            No data available
          </div>
          <div 
            className="text-sm"
            style={{ color: 'var(--daakyi-text-muted)' }}
          >
            Data will appear here once available
          </div>
        </div>
      </div>
    );
  }

  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 5, right: 30, left: 20, bottom: 5 },
    };

    switch (type) {
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--daakyi-border)" />
            <XAxis 
              dataKey={config.xKey || 'name'} 
              stroke="var(--daakyi-text-muted)"
              fontSize={12}
            />
            <YAxis 
              stroke="var(--daakyi-text-muted)"
              fontSize={12}
            />
            <Tooltip content={<CustomTooltip />} />
            {config.showLegend && <Legend />}
            {(config.areas || [{ key: 'value', color: colors.primary }]).map((area, index) => (
              <Area
                key={area.key}
                type="monotone"
                dataKey={area.key}
                stackId={area.stackId}
                stroke={area.color || defaultColors[index % defaultColors.length]}
                fill={area.color || defaultColors[index % defaultColors.length]}
                fillOpacity={0.3}
              />
            ))}
          </AreaChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--daakyi-border)" />
            <XAxis 
              dataKey={config.xKey || 'name'} 
              stroke="var(--daakyi-text-muted)"
              fontSize={12}
            />
            <YAxis 
              stroke="var(--daakyi-text-muted)"
              fontSize={12}
            />
            <Tooltip content={<CustomTooltip />} />
            {config.showLegend && <Legend />}
            {(config.bars || [{ key: 'value', color: colors.primary }]).map((bar, index) => (
              <Bar
                key={bar.key}
                dataKey={bar.key}
                fill={bar.color || defaultColors[index % defaultColors.length]}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--daakyi-border)" />
            <XAxis 
              dataKey={config.xKey || 'name'} 
              stroke="var(--daakyi-text-muted)"
              fontSize={12}
            />
            <YAxis 
              stroke="var(--daakyi-text-muted)"
              fontSize={12}
            />
            <Tooltip content={<CustomTooltip />} />
            {config.showLegend && <Legend />}
            {(config.lines || [{ key: 'value', color: colors.primary }]).map((line, index) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                stroke={line.color || defaultColors[index % defaultColors.length]}
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            ))}
          </LineChart>
        );

      case 'pie':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={config.showLabels ? ({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%` : false}
              outerRadius={Math.min(height * 0.35, 120)}
              fill={colors.primary}
              dataKey={config.valueKey || 'value'}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color || defaultColors[index % defaultColors.length]} 
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            {config.showLegend && <Legend />}
          </PieChart>
        );

      case 'radar':
        return (
          <RadarChart {...commonProps}>
            <PolarGrid stroke="var(--daakyi-border)" />
            <PolarAngleAxis 
              dataKey={config.angleKey || 'subject'} 
              tick={{ fontSize: 12, fill: 'var(--daakyi-text-muted)' }}
            />
            <PolarRadiusAxis
              tick={{ fontSize: 10, fill: 'var(--daakyi-text-muted)' }}
            />
            <Tooltip content={<CustomTooltip />} />
            {(config.radars || [{ key: 'value', color: colors.primary }]).map((radar, index) => (
              <Radar
                key={radar.key}
                name={radar.name || radar.key}
                dataKey={radar.key}
                stroke={radar.color || defaultColors[index % defaultColors.length]}
                fill={radar.color || defaultColors[index % defaultColors.length]}
                fillOpacity={0.3}
              />
            ))}
          </RadarChart>
        );

      default:
        return <div>Unsupported chart type: {type}</div>;
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <ResponsiveContainer width="100%" height={height}>
        {renderChart()}
      </ResponsiveContainer>
    </div>
  );
};

export default AnalyticsChart;