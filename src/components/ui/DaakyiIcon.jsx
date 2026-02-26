import React, { useState } from 'react';
import { cn } from '../../lib/utils';

/**
 * DAAKYI Interactive Icon Component
 * 
 * Features Phase 3 enhancements:
 * - Interactive hover states with scale animations
 * - Built-in tooltip support with fade animations
 * - Click ripple effects
 * - Multiple interactive variants
 * - Accessibility compliant with proper ARIA attributes
 * - Loading states for icons
 */
const DaakyiIcon = React.forwardRef(({
  icon: Icon,
  className,
  variant = 'default',
  size = 'md',
  interactive = false,
  loading = false,
  tooltip,
  tooltipPosition = 'top',
  onClick,
  disabled = false,
  'aria-label': ariaLabel,
  ...props
}, ref) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);
  
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5', 
    lg: 'w-6 h-6',
    xl: 'w-8 h-8'
  };
  
  const variantClasses = {
    default: 'daakyi-icon',
    interactive: 'daakyi-icon-interactive',
    primary: 'text-[var(--daakyi-primary)] hover:text-[var(--daakyi-primary-hover)]',
    secondary: 'text-[var(--daakyi-text-secondary)] hover:text-[var(--daakyi-text)]',
    muted: 'text-[var(--daakyi-text-muted)] hover:text-[var(--daakyi-text-secondary)]',
    success: 'text-[var(--daakyi-success)] hover:text-[var(--daakyi-accent-hover)]',
    error: 'text-[var(--daakyi-error)] hover:text-[var(--daakyi-error-hover)]',
    warning: 'text-[var(--daakyi-warning)] hover:text-[var(--daakyi-warning)]'
  };
  
  const baseClasses = cn(
    sizeClasses[size],
    variantClasses[variant],
    'daakyi-transition',
    {
      'cursor-pointer': interactive && !disabled,
      'cursor-not-allowed opacity-50': disabled,
      'animate-spin': loading
    },
    className
  );
  
  const handleClick = (e) => {
    if (disabled || loading) return;
    
    // Ripple effect
    if (interactive) {
      setRippleKey(prev => prev + 1);
    }
    
    if (onClick) {
      onClick(e);
    }
  };
  
  const handleMouseEnter = () => {
    if (tooltip && !disabled) {
      setShowTooltip(true);
    }
  };
  
  const handleMouseLeave = () => {
    setShowTooltip(false);
  };
  
  const tooltipPositionClasses = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2'
  };
  
  const iconElement = loading ? (
    <div className={baseClasses}>
      <div className="daakyi-spinner w-full h-full" />
    </div>
  ) : (
    <Icon
      ref={ref}
      className={baseClasses}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role={interactive ? 'button' : 'img'}
      aria-label={ariaLabel}
      tabIndex={interactive && !disabled ? 0 : -1}
      onKeyDown={interactive ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick(e);
        }
      } : undefined}
      {...props}
    />
  );
  
  if (tooltip) {
    return (
      <div className="relative inline-block">
        {iconElement}
        
        {/* Tooltip */}
        {showTooltip && (
          <div
            role="tooltip"
            className={cn(
              'daakyi-tooltip',
              tooltipPositionClasses[tooltipPosition],
              'visible opacity-100'
            )}
          >
            {tooltip}
            
            {/* Tooltip Arrow */}
            <div
              className={cn(
                'absolute w-2 h-2 transform rotate-45',
                'bg-[var(--daakyi-text)]',
                {
                  'top-full left-1/2 -translate-x-1/2 -mt-1': tooltipPosition === 'top',
                  'bottom-full left-1/2 -translate-x-1/2 -mb-1': tooltipPosition === 'bottom',
                  'top-1/2 -translate-y-1/2 left-full -ml-1': tooltipPosition === 'left',
                  'top-1/2 -translate-y-1/2 right-full -mr-1': tooltipPosition === 'right'
                }
              )}
            />
          </div>
        )}
        
        {/* Ripple Effect */}
        {interactive && rippleKey > 0 && (
          <div 
            key={rippleKey}
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, var(--daakyi-primary-focus) 0%, transparent 70%)',
              animation: 'daakyi-ripple 0.6s ease-out forwards'
            }}
          />
        )}
      </div>
    );
  }
  
  return iconElement;
});

DaakyiIcon.displayName = 'DaakyiIcon';

export default DaakyiIcon;

// Add ripple animation to CSS if not already present
const style = document.createElement('style');
style.textContent = `
  @keyframes daakyi-ripple {
    0% {
      transform: scale(0);
      opacity: 1;
    }
    100% {
      transform: scale(4);
      opacity: 0;
    }
  }
`;

if (!document.querySelector('#daakyi-ripple-styles')) {
  style.id = 'daakyi-ripple-styles';
  document.head.appendChild(style);
}