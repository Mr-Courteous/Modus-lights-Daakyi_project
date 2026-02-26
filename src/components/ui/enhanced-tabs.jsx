import React, { createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TabsContext = createContext();

const EnhancedTabs = ({ value, onValueChange, className = '', children, ...props }) => {
  return (
    <TabsContext.Provider value={{ value, onValueChange }}>
      <div className={`w-full ${className}`} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

const EnhancedTabsList = ({ className = '', children, scrollable = false, ...props }) => {
  return (
    <div 
      className={`
        inline-flex items-center justify-start rounded-xl bg-gray-50/50 p-1 text-gray-500 border border-gray-200/50 backdrop-blur-sm
        ${scrollable ? 'overflow-x-auto scrollbar-hide' : ''}
        ${className}
      `}
      role="tablist"
      {...props}
    >
      {children}
    </div>
  );
};

const EnhancedTabsTrigger = ({ 
  value, 
  className = '', 
  children, 
  icon: Icon,
  badge,
  disabled = false,
  ...props 
}) => {
  const { value: selectedValue, onValueChange } = useContext(TabsContext);
  const isActive = selectedValue === value;
  
  return (
    <button
      role="tab"
      aria-selected={isActive}
      aria-disabled={disabled}
      disabled={disabled}
      className={`
        relative inline-flex items-center justify-center whitespace-nowrap px-4 py-2 text-sm font-medium 
        transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 
        focus-visible:ring-purple-500 focus-visible:ring-offset-2 disabled:pointer-events-none 
        disabled:opacity-50 rounded-lg min-h-[2.5rem]
        ${isActive 
          ? 'bg-white text-purple-700 shadow-sm border border-purple-200/50 ring-1 ring-purple-100' 
          : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      onClick={() => !disabled && onValueChange?.(value)}
      {...props}
    >
      {/* Active indicator line */}
      {isActive && (
        <motion.div
          layoutId="activeTab"
          className="absolute inset-0 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200/30"
          initial={false}
          transition={{
            type: "spring",
            bounce: 0.15,
            duration: 0.4
          }}
        />
      )}
      
      {/* Content */}
      <div className="relative flex items-center space-x-2 z-10">
        {Icon && (
          <Icon className={`h-4 w-4 ${isActive ? 'text-purple-600' : 'text-gray-500'}`} />
        )}
        <span>{children}</span>
        {badge && (
          <div className={`
            px-1.5 py-0.5 text-xs font-medium rounded-full
            ${isActive 
              ? 'bg-purple-100 text-purple-700' 
              : 'bg-gray-100 text-gray-600'
            }
          `}>
            {badge}
          </div>
        )}
      </div>
      
      {/* Subtle hover effect */}
      {!isActive && (
        <motion.div
          className="absolute inset-0 bg-white/30 rounded-lg opacity-0 pointer-events-none"
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
        />
      )}
    </button>
  );
};

const EnhancedTabsContent = ({ 
  value, 
  className = '', 
  children, 
  animationType = 'fade',
  ...props 
}) => {
  const { value: selectedValue } = useContext(TabsContext);
  const isActive = selectedValue === value;
  
  const animations = {
    fade: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.2 }
    },
    slide: {
      initial: { opacity: 0, x: 20 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -20 },
      transition: { duration: 0.3, ease: [0.23, 1, 0.32, 1] }
    },
    scale: {
      initial: { opacity: 0, scale: 0.95 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.95 },
      transition: { duration: 0.2 }
    }
  };
  
  const animation = animations[animationType] || animations.fade;
  
  return (
    <AnimatePresence mode="wait">
      {isActive && (
        <motion.div
          key={value}
          role="tabpanel"
          className={`mt-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 rounded-lg ${className}`}
          initial={animation.initial}
          animate={animation.animate}
          exit={animation.exit}
          transition={animation.transition}
          {...props}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Enhanced Tab Group for grouped navigation
const EnhancedTabGroup = ({ title, className = '', children }) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {title && (
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2">
          {title}
        </h3>
      )}
      <div className="space-y-1">
        {children}
      </div>
    </div>
  );
};

export { 
  EnhancedTabs, 
  EnhancedTabsList, 
  EnhancedTabsTrigger, 
  EnhancedTabsContent, 
  EnhancedTabGroup 
};