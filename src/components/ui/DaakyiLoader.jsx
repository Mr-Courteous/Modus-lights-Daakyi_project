import React from 'react';
import { cn } from '../../lib/utils';

/**
 * DAAKYI Loading Component System
 * 
 * Features Phase 3 enhancements:
 * - Multiple loading variants (spinner, skeleton, pulse, dots)
 * - Configurable sizes and colors
 * - ARIA live regions for screen readers
 * - Smooth animations with DAAKYI styling
 * - Context-aware loading states
 */

// Spinner Loader
export const DaakyiSpinner = ({ 
  size = 'md', 
  variant = 'primary',
  className,
  'aria-label': ariaLabel = 'Loading...'
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };
  
  const variantStyles = {
    primary: {
      borderColor: 'var(--daakyi-primary) transparent var(--daakyi-primary) transparent'
    },
    secondary: {
      borderColor: 'var(--daakyi-secondary) transparent var(--daakyi-secondary) transparent'
    },
    white: {
      borderColor: 'white transparent white transparent'
    }
  };
  
  return (
    <div
      className={cn('daakyi-spinner', sizeClasses[size], className)}
      style={variantStyles[variant]}
      role="status"
      aria-label={ariaLabel}
    />
  );
};

// Skeleton Loader
export const DaakySkeleton = ({ 
  className,
  height = 'h-4',
  width = 'w-full',
  rounded = 'rounded',
  lines = 1
}) => {
  const skeletons = Array.from({ length: lines }, (_, i) => (
    <div
      key={i}
      className={cn(
        'daakyi-skeleton',
        height,
        width,
        rounded,
        className,
        { 'mt-2': i > 0 }
      )}
    />
  ));
  
  return (
    <div role="status" aria-label="Loading content" className="space-y-2">
      {skeletons}
    </div>
  );
};

// Pulse Loader
export const DaakyiPulse = ({ 
  children,
  className,
  isLoading = true
}) => {
  if (!isLoading) return children;
  
  return (
    <div className={cn('daakyi-pulse', className)} role="status" aria-label="Loading">
      {children}
    </div>
  );
};

// Dots Loader
export const DaakyiDots = ({ 
  size = 'md',
  variant = 'primary',
  className
}) => {
  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  };
  
  const variantStyles = {
    primary: { backgroundColor: 'var(--daakyi-primary)' },
    secondary: { backgroundColor: 'var(--daakyi-secondary)' },
    muted: { backgroundColor: 'var(--daakyi-text-muted)' }
  };
  
  return (
    <div className={cn('flex space-x-2', className)} role="status" aria-label="Loading">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className={cn('rounded-full animate-bounce', sizeClasses[size])}
          style={{
            ...variantStyles[variant],
            animationDelay: `${index * 0.1}s`,
            animationDuration: '0.6s'
          }}
        />
      ))}
    </div>
  );
};

// Progress Bar
export const DaakyiProgressBar = ({
  progress = 0,
  variant = 'primary',
  showPercentage = false,
  className,
  height = 'h-2'
}) => {
  const variantStyles = {
    primary: { backgroundColor: 'var(--daakyi-primary)' },
    success: { backgroundColor: 'var(--daakyi-success)' },
    warning: { backgroundColor: 'var(--daakyi-warning)' },
    error: { backgroundColor: 'var(--daakyi-error)' }
  };
  
  return (
    <div className={cn('w-full', className)}>
      {showPercentage && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>
            Progress
          </span>
          <span className="text-sm font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>
            {Math.round(progress)}%
          </span>
        </div>
      )}
      <div 
        className={cn('w-full rounded-full overflow-hidden', height)}
        style={{ backgroundColor: 'var(--daakyi-background-alt)' }}
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${Math.max(0, Math.min(100, progress))}%`,
            ...variantStyles[variant]
          }}
        />
      </div>
    </div>
  );
};

// Card Skeleton
export const DaakyiCardSkeleton = ({ 
  showAvatar = false,
  lines = 3,
  className
}) => {
  return (
    <div 
      className={cn(
        'daakyi-card p-6 space-y-4',
        className
      )}
      role="status"
      aria-label="Loading card content"
    >
      {showAvatar && (
        <div className="flex items-center space-x-3">
          <DaakySkeleton width="w-10" height="h-10" rounded="rounded-full" />
          <div className="flex-1 space-y-2">
            <DaakySkeleton width="w-1/2" height="h-4" />
            <DaakySkeleton width="w-1/3" height="h-3" />
          </div>
        </div>
      )}
      
      <div className="space-y-3">
        <DaakySkeleton width="w-3/4" height="h-5" />
        <DaakySkeleton lines={lines} height="h-3" />
      </div>
      
      <div className="flex justify-between pt-4">
        <DaakySkeleton width="w-20" height="h-8" rounded="rounded-lg" />
        <DaakySkeleton width="w-24" height="h-8" rounded="rounded-lg" />
      </div>
    </div>
  );
};

// Table Skeleton
export const DaakyiTableSkeleton = ({ 
  rows = 5,
  columns = 4,
  className
}) => {
  return (
    <div 
      className={cn('daakyi-card overflow-hidden', className)}
      role="status" 
      aria-label="Loading table"
    >
      {/* Header */}
      <div className="border-b p-4" style={{ backgroundColor: 'var(--daakyi-background-alt)' }}>
        <div className="flex space-x-4">
          {Array.from({ length: columns }).map((_, i) => (
            <DaakySkeleton key={i} width="flex-1" height="h-4" />
          ))}
        </div>
      </div>
      
      {/* Rows */}
      <div className="divide-y" style={{ borderColor: 'var(--daakyi-border)' }}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4">
            <div className="flex space-x-4">
              {Array.from({ length: columns }).map((_, j) => (
                <DaakySkeleton 
                  key={j} 
                  width="flex-1" 
                  height="h-4"
                  className={j === 0 ? 'w-1/4' : j === columns - 1 ? 'w-20' : 'flex-1'}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Full Page Loader
export const DaakyiFullPageLoader = ({ 
  message = 'Loading...',
  variant = 'primary'
}) => {
  return (
    <div 
      className="fixed inset-0 flex items-center justify-center"
      style={{ 
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 'var(--daakyi-z-modal)'
      }}
      role="status"
      aria-label={message}
    >
      <div 
        className="daakyi-card p-8 text-center space-y-4 max-w-sm w-full mx-4"
        style={{ backgroundColor: 'var(--daakyi-background-card)' }}
      >
        <DaakyiSpinner size="xl" variant={variant} className="mx-auto" />
        <p className="text-lg font-medium" style={{ color: 'var(--daakyi-text)' }}>
          {message}
        </p>
      </div>
    </div>
  );
};

// ARIA Live Region for Dynamic Loading Messages
export const DaakyiLoadingAnnouncer = ({ message, priority = 'polite' }) => {
  return (
    <div
      className="sr-only"
      aria-live={priority}
      aria-atomic="true"
    >
      {message}
    </div>
  );
};