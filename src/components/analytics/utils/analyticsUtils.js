/**
 * Analytics Utilities
 * Helper functions for data processing, formatting, and calculations
 */

// Date formatting utilities
export const formatDate = (date, format = 'short') => {
  if (!date) return '';
  
  const options = {
    short: { month: 'short', day: 'numeric' },
    medium: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
  };
  
  return date.toLocaleDateString('en-US', options[format] || options.short);
};

export const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return '';
  
  const start = formatDate(startDate, 'short');
  const end = formatDate(endDate, 'short');
  
  return `${start} - ${end}`;
};

// Data transformation utilities
export const transformDataForChart = (data, config = {}) => {
  if (!data || !Array.isArray(data)) return [];
  
  const {
    xKey = 'date',
    yKey = 'value',
    groupBy = null,
    aggregateBy = 'sum'
  } = config;
  
  if (!groupBy) {
    return data.map(item => ({
      name: item[xKey],
      value: item[yKey],
      ...item
    }));
  }
  
  // Group data by specified key
  const grouped = data.reduce((acc, item) => {
    const key = item[groupBy];
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
  
  // Aggregate grouped data
  return Object.entries(grouped).map(([key, items]) => {
    let value = 0;
    switch (aggregateBy) {
      case 'sum':
        value = items.reduce((sum, item) => sum + (item[yKey] || 0), 0);
        break;
      case 'average':
        value = items.reduce((sum, item) => sum + (item[yKey] || 0), 0) / items.length;
        break;
      case 'count':
        value = items.length;
        break;
      default:
        value = items[0]?.[yKey] || 0;
    }
    
    return {
      name: key,
      value: Math.round(value * 100) / 100, // Round to 2 decimal places
      count: items.length,
      items
    };
  });
};

// Percentage calculations
export const calculatePercentage = (value, total, decimals = 1) => {
  if (!total || total === 0) return 0;
  return Math.round((value / total) * 100 * Math.pow(10, decimals)) / Math.pow(10, decimals);
};

export const calculateTrend = (current, previous) => {
  if (!previous || previous === 0) {
    return { direction: 'stable', percentage: 0 };
  }
  
  const change = current - previous;
  const percentage = (change / previous) * 100;
  
  return {
    direction: change > 0 ? 'up' : change < 0 ? 'down' : 'stable',
    percentage: Math.round(percentage * 10) / 10,
    change
  };
};

// Color utilities for consistent theming
export const getMetricColor = (value, thresholds = {}) => {
  const { excellent = 90, good = 70, warning = 50 } = thresholds;
  
  if (value >= excellent) return 'var(--daakyi-success)';
  if (value >= good) return 'var(--daakyi-primary)';
  if (value >= warning) return 'var(--daakyi-accent)';
  return 'var(--daakyi-error)';
};

export const getRiskColor = (level) => {
  const colors = {
    'Critical': 'var(--daakyi-error)',
    'High': '#ff6b35',
    'Medium': 'var(--daakyi-accent)',
    'Low': 'var(--daakyi-success)'
  };
  return colors[level] || 'var(--daakyi-secondary)';
};

// Data filtering utilities
export const filterDataByDateRange = (data, startDate, endDate, dateKey = 'date') => {
  if (!startDate || !endDate || !data) return data;
  
  return data.filter(item => {
    const itemDate = new Date(item[dateKey]);
    return itemDate >= startDate && itemDate <= endDate;
  });
};

export const filterDataByFramework = (data, frameworks, frameworkKey = 'framework') => {
  if (!frameworks || frameworks.length === 0) return data;
  
  return data.filter(item => frameworks.includes(item[frameworkKey]));
};

// Mock data generators for development
export const generateMockTimeSeriesData = (days = 30, baseValue = 100, variance = 20) => {
  const data = [];
  const now = new Date();
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    const randomVariance = (Math.random() - 0.5) * variance;
    const value = Math.max(0, baseValue + randomVariance);
    
    data.push({
      date: date.toISOString().split('T')[0],
      value: Math.round(value),
      timestamp: date
    });
  }
  
  return data;
};

export const generateMockFrameworkData = () => {
  const frameworks = ['ISO 27001', 'SOC 2', 'NIST CSF', 'GDPR', 'PCI DSS', 'HIPAA'];
  
  return frameworks.map(framework => ({
    name: framework,
    value: Math.floor(Math.random() * 40) + 60, // 60-100 range
    assessments: Math.floor(Math.random() * 20) + 5,
    lastUpdated: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
  }));
};

// Export utilities for different formats
export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data || data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};

export const exportToJSON = (data, filename = 'export.json') => {
  if (!data) return;
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};

// Validation utilities
export const validateChartData = (data, requiredKeys = ['name', 'value']) => {
  if (!Array.isArray(data)) return false;
  
  return data.every(item => 
    requiredKeys.every(key => item.hasOwnProperty(key) && item[key] !== null && item[key] !== undefined)
  );
};

// Performance utilities
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};