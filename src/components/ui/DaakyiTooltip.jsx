import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

/**
 * DAAKYI Tooltip Component
 * 
 * Features Phase 4.3 enhancements:
 * - Advanced positioning with collision detection
 * - Multiple trigger modes (hover, click, focus)
 * - Rich content support with HTML/JSX
 * - Accessibility compliant with ARIA attributes
 * - Smooth animations with DAAKYI styling
 * - Mobile-friendly touch interactions
 */
const DaakyiTooltip = ({
  children,
  content,
  position = 'top',
  trigger = 'hover',
  delay = 300,
  className,
  contentClassName,
  disabled = false,
  maxWidth = 320,
  showArrow = true,
  offset = 8,
  ...props
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [actualPosition, setActualPosition] = useState(position);
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const timeoutRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile devices
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768 || 'ontouchstart' in window);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Position calculation with collision detection
  const calculatePosition = () => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let newPosition = position;

    // Check for collisions and adjust position
    switch (position) {
      case 'top':
        if (triggerRect.top - tooltipRect.height - offset < 0) {
          newPosition = 'bottom';
        }
        break;
      case 'bottom':
        if (triggerRect.bottom + tooltipRect.height + offset > viewportHeight) {
          newPosition = 'top';
        }
        break;
      case 'left':
        if (triggerRect.left - tooltipRect.width - offset < 0) {
          newPosition = 'right';
        }
        break;
      case 'right':
        if (triggerRect.right + tooltipRect.width + offset > viewportWidth) {
          newPosition = 'left';
        }
        break;
    }

    setActualPosition(newPosition);
  };

  const showTooltip = () => {
    if (disabled) return;

    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
      // Calculate position after tooltip becomes visible
      requestAnimationFrame(calculatePosition);
    }, trigger === 'hover' ? delay : 0);
  };

  const hideTooltip = () => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, trigger === 'hover' ? 100 : 0);
  };

  const handleClick = () => {
    if (trigger === 'click') {
      if (isVisible) {
        hideTooltip();
      } else {
        showTooltip();
      }
    }
  };

  const handleMouseEnter = () => {
    if (trigger === 'hover' && !isMobile) {
      showTooltip();
    }
  };

  const handleMouseLeave = () => {
    if (trigger === 'hover' && !isMobile) {
      hideTooltip();
    }
  };

  const handleFocus = () => {
    if (trigger === 'focus' || trigger === 'hover') {
      showTooltip();
    }
  };

  const handleBlur = () => {
    if (trigger === 'focus' || trigger === 'hover') {
      hideTooltip();
    }
  };

  // Handle touch events for mobile
  const handleTouchStart = () => {
    if (isMobile) {
      showTooltip();
    }
  };

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const positionClasses = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2'
  };

  const arrowClasses = {
    top: 'top-full left-1/2 transform -translate-x-1/2 border-t-current border-l-transparent border-r-transparent border-b-transparent',
    bottom: 'bottom-full left-1/2 transform -translate-x-1/2 border-b-current border-l-transparent border-r-transparent border-t-transparent',
    left: 'left-full top-1/2 transform -translate-y-1/2 border-l-current border-t-transparent border-b-transparent border-r-transparent',
    right: 'right-full top-1/2 transform -translate-y-1/2 border-r-current border-t-transparent border-b-transparent border-l-transparent'
  };

  return (
    <div className="relative inline-block" {...props}>
      {/* Trigger Element */}
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onClick={handleClick}
        onTouchStart={handleTouchStart}
        className={cn('cursor-help', className)}
        aria-describedby={isVisible ? `tooltip-${Math.random().toString(36).substr(2, 9)}` : undefined}
      >
        {children}
      </div>

      {/* Tooltip Content */}
      {isVisible && (
        <div
          ref={tooltipRef}
          className={cn(
            'absolute z-50 px-3 py-2 text-sm rounded-lg shadow-lg pointer-events-none',
            'animate-in fade-in-0 zoom-in-95 duration-200',
            positionClasses[actualPosition],
            contentClassName
          )}
          style={{
            backgroundColor: 'var(--daakyi-text)',
            color: 'var(--daakyi-background-card)',
            maxWidth: `${maxWidth}px`,
            zIndex: 'var(--daakyi-z-tooltip)'
          }}
          role="tooltip"
        >
          {content}
          
          {/* Arrow */}
          {showArrow && (
            <div
              className={cn(
                'absolute w-0 h-0 border-4',
                arrowClasses[actualPosition]
              )}
              style={{ color: 'var(--daakyi-text)' }}
            />
          )}
        </div>
      )}

      {/* Mobile backdrop for click-to-dismiss */}
      {isVisible && isMobile && trigger === 'click' && (
        <div
          className="fixed inset-0 z-40"
          onClick={hideTooltip}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default DaakyiTooltip;