import React from 'react';
import { cn } from '../../lib/utils';

/**
 * DAAKYI Interactive Button Component
 * 
 * Features Phase 3 enhancements:
 * - Comprehensive interactive states (hover, focus, active, disabled)
 * - Multiple variants with proper DAAKYI theming
 * - Built-in loading states with spinners
 * - Icon support with proper spacing
 * - Accessibility compliant with WCAG 2.1 AA
 * - Smooth animations and transitions
 */
const DaakyiButton = React.forwardRef(({
  children,
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  iconPosition = 'left',
  loadingText = 'Loading...',
  tooltip,
  ...props
}, ref) => {
  const baseClasses = 'daakyi-btn daakyi-transition daakyi-focus-ring';
  
  const sizeClasses = {
    sm: 'daakyi-btn-sm',
    md: 'daakyi-btn-md', 
    lg: 'daakyi-btn-lg'
  };
  
  const variantClasses = {
    primary: 'daakyi-btn-primary',
    secondary: 'daakyi-btn-secondary',
    success: 'daakyi-btn-success',
    error: 'daakyi-btn-error',
    ghost: 'daakyi-btn-ghost'
  };
  
  const isDisabled = disabled || loading;
  
  const buttonContent = (
    <>
      {loading && (
        <div className="daakyi-spinner w-4 h-4 mr-2" />
      )}
      
      {Icon && !loading && iconPosition === 'left' && (
        <Icon className="w-4 h-4 mr-2" />
      )}
      
      <span>
        {loading ? loadingText : children}
      </span>
      
      {Icon && !loading && iconPosition === 'right' && (
        <Icon className="w-4 h-4 ml-2" />
      )}
    </>
  );
  
  const button = (
    <button
      ref={ref}
      className={cn(
        baseClasses,
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      disabled={isDisabled}
      aria-describedby={tooltip ? `${props.id}-tooltip` : undefined}
      {...props}
    >
      {buttonContent}
    </button>
  );
  
  if (tooltip) {
    return (
      <div className="relative group">
        {button}
        <div
          id={`${props.id}-tooltip`}
          role="tooltip"
          className="daakyi-tooltip invisible group-hover:visible opacity-0 group-hover:opacity-100 bottom-full left-1/2 transform -translate-x-1/2 mb-2"
        >
          {tooltip}
          <div className="tooltip-arrow absolute top-full left-1/2 transform -translate-x-1/2 border-2 border-transparent border-t-current"></div>
        </div>
      </div>
    );
  }
  
  return button;
});

DaakyiButton.displayName = 'DaakyiButton';

export default DaakyiButton;