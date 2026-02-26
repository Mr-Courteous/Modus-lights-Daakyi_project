import React from 'react';
import { Badge } from './badge';

const AppleTabNavigation = ({ tabs, activeTab, onTabChange, className = '', maxTabsPerRow = 8 }) => {
  // Enhanced multi-row organization - split into 2 rows with 8 tabs max per row
  const organizeTabsIntoRows = (tabList) => {
    const rows = [];
    const tabsPerRow = Math.min(maxTabsPerRow, 8); // Ensure max 8 tabs per row
    
    // Calculate number of tabs for balanced rows
    const totalTabs = tabList.length;
    const numRows = Math.ceil(totalTabs / tabsPerRow);
    
    if (numRows <= 2) {
      // For 2 or fewer rows, distribute evenly
      const firstRowSize = Math.ceil(totalTabs / numRows);
      
      let currentIndex = 0;
      for (let row = 0; row < numRows && currentIndex < totalTabs; row++) {
        const rowSize = (row === 0) ? firstRowSize : totalTabs - firstRowSize;
        const currentRow = tabList.slice(currentIndex, currentIndex + rowSize);
        if (currentRow.length > 0) {
          rows.push(currentRow);
        }
        currentIndex += rowSize;
      }
    } else {
      // For more than 2 rows, use 8 tabs per row
      for (let i = 0; i < totalTabs; i += tabsPerRow) {
        const row = tabList.slice(i, i + tabsPerRow);
        rows.push(row);
      }
    }
    
    return rows;
  };

  const tabRows = organizeTabsIntoRows(tabs);

  return (
    <div className={`w-full space-y-3 ${className}`}>
      {tabRows.map((row, rowIndex) => (
        <div 
          key={rowIndex}
          className="flex items-center justify-start space-x-1 overflow-x-auto scrollbar-hide pb-1"
          role="tablist"
          aria-label={`Tab row ${rowIndex + 1} of ${tabRows.length}`}
        >
          {row.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`
                group relative inline-flex items-center justify-center whitespace-nowrap px-4 py-2.5 text-sm font-medium 
                transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 
                focus-visible:ring-purple-500 focus-visible:ring-offset-1 rounded-lg min-h-[2.75rem]
                ${activeTab === tab.id
                  ? 'bg-white text-purple-700 shadow-apple-sm border border-purple-200/50 ring-1 ring-purple-100' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 border border-transparent hover:border-gray-200/50'
                }
                backdrop-blur-sm flex-shrink-0
              `}
            >
              {/* Active tab background with subtle gradient */}
              {activeTab === tab.id && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-50/80 to-blue-50/80 rounded-lg border border-purple-200/30" />
              )}
              
              {/* Tab content */}
              <div className="relative flex items-center space-x-2 z-10">
                {tab.icon && (
                  <tab.icon className={`h-4 w-4 transition-colors duration-150 ${
                    activeTab === tab.id ? 'text-purple-600' : 'text-gray-500 group-hover:text-gray-700'
                  }`} />
                )}
                <span className="font-medium">{tab.name}</span>
                {tab.badge && (
                  <Badge className={`
                    text-xs px-1.5 py-0.5 font-medium rounded-full transition-colors duration-150
                    ${activeTab === tab.id 
                      ? getBadgeActiveStyle(tab.badge.variant)
                      : getBadgeInactiveStyle(tab.badge.variant)
                    }
                  `}>
                    {tab.badge.text}
                  </Badge>
                )}
                {tab.count && (
                  <div className={`
                    inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 text-xs font-bold rounded-full
                    ${activeTab === tab.id 
                      ? 'bg-purple-600 text-white' 
                      : 'bg-gray-400 text-white group-hover:bg-gray-500'
                    }
                  `}>
                    {tab.count}
                  </div>
                )}
              </div>
              
              {/* Subtle hover effect for inactive tabs */}
              {activeTab !== tab.id && (
                <div className="absolute inset-0 bg-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none" />
              )}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
};

// Helper functions for badge styling
const getBadgeActiveStyle = (variant) => {
  switch (variant) {
    case 'ai':
      return 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-sm';
    case 'new':
      return 'bg-green-100 text-green-800';
    case 'phase':
      return 'bg-purple-100 text-purple-800';
    case 'enhanced':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getBadgeInactiveStyle = (variant) => {
  switch (variant) {
    case 'ai':
      return 'bg-gradient-to-r from-purple-400 to-blue-400 text-white/90 shadow-sm';
    case 'new':
      return 'bg-green-50 text-green-700 border border-green-200';
    case 'phase':
      return 'bg-purple-50 text-purple-700 border border-purple-200';
    case 'enhanced':
      return 'bg-orange-50 text-orange-700 border border-orange-200';
    default:
      return 'bg-gray-50 text-gray-700 border border-gray-200';
  }
};

// Pre-defined tab group configurations for consistent organization
export const createTabGroups = (tabs) => {
  // Add row break indicators for logical grouping
  const organizedTabs = tabs.map((tab, index) => {
    // Define break points for natural groupings
    const coreFeatureBreaks = ['gap-analysis'];
    const aiAnalyticsBreaks = ['remediation-analytics'];
    
    return {
      ...tab,
      breakAfter: 
        coreFeatureBreaks.includes(tab.id) || 
        aiAnalyticsBreaks.includes(tab.id)
    };
  });
  
  return organizedTabs;
};

export default AppleTabNavigation;