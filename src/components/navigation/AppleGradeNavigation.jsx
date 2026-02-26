import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import DynamicNavigation from './DynamicNavigation';
import { Badge } from '../ui/badge';
import { 
  ChevronDown, 
  ChevronRight,
  X, 
  Settings, 
  Sun, 
  Moon,
  LogOut,
  Minimize2,
  Maximize2
} from 'lucide-react';

/**
 * Apple-Grade Navigation Panel
 * 
 * Features:
 * - Persistent, context-aware navigation
 * - Apple design principles (clean spacing, typography, iconography)
 * - Smooth transition animations and hover states  
 * - Section grouping for intuitive access
 * - Clear active state indication
 * - Accessibility support (WCAG compliance)
 * - Mobile and tablet optimization
 */

const AppleGradeNavigation = ({ isOpen, setIsOpen, isMobile }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const navigationRef = useRef(null);
  
  // Get role-based navigation configuration
  const { navigationSections, userRole, hasAccess } = DynamicNavigation(location.pathname);
  
  const [expandedSections, setExpandedSections] = useState(() => {
    // Initialize expanded sections based on user role and active routes
    const initialState = {};
    navigationSections.forEach(section => {
      initialState[section.id] = section.active || false;
    });
    return initialState;
  });

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [focusedItem, setFocusedItem] = useState(null);

  // Auto-expand active sections and handle responsive behavior
  useEffect(() => {
    const activeSection = navigationSections.find(section => section.active);
    if (activeSection && !expandedSections[activeSection.id]) {
      setExpandedSections(prev => ({
        ...prev,
        [activeSection.id]: true
      }));
    }

    // Auto-collapse on mobile after navigation
    if (isMobile && isOpen) {
      const timer = setTimeout(() => {
        if (location.pathname !== '/') {
          setIsOpen(false);
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, navigationSections, isMobile, isOpen, setIsOpen]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isOpen) return;

      const focusableElements = navigationRef.current?.querySelectorAll(
        'button[tabindex="0"], a[tabindex="0"], [role="button"][tabindex="0"]'
      );

      if (!focusableElements?.length) return;

      const currentIndex = Array.from(focusableElements).findIndex(
        el => el === document.activeElement
      );

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          const nextIndex = (currentIndex + 1) % focusableElements.length;
          focusableElements[nextIndex]?.focus();
          break;
        case 'ArrowUp':
          event.preventDefault();
          const prevIndex = currentIndex <= 0 ? focusableElements.length - 1 : currentIndex - 1;
          focusableElements[prevIndex]?.focus();
          break;
        case 'Escape':
          if (isMobile) {
            setIsOpen(false);
          }
          break;
        case 'Enter':
        case ' ':
          if (document.activeElement?.getAttribute('role') === 'button') {
            event.preventDefault();
            document.activeElement.click();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isMobile, setIsOpen]);

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const handleNavigation = (path, event) => {
    // RBAC Check
    if (!hasAccess(path)) {
      event?.preventDefault();
      console.warn('RBAC: Navigation blocked - insufficient permissions', {
        userRole,
        attemptedPath: path,
        userId: user?.id
      });
      return false;
    }
    
    navigate(path);
    
    // Close mobile menu with animation
    if (isMobile) {
      setTimeout(() => setIsOpen(false), 150);
    }
    
    return true;
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Apple-inspired animation classes
  const getAppleTransition = (duration = '200ms') => ({
    transition: `all ${duration} cubic-bezier(0.25, 0.1, 0.25, 1.0)`,
  });

  const getAppleHover = (isHovered, isActive = false) => ({
    transform: isHovered ? 'translateX(2px) scale(1.02)' : 'translateX(0) scale(1)',
    backgroundColor: isActive ? 
      'var(--daakyi-primary)' : 
      isHovered ? 'rgba(var(--daakyi-primary-rgb), 0.08)' : 'transparent',
    borderRadius: '8px',
    ...getAppleTransition(),
  });

  const NavigationItem = ({ item, level = 0, isSubItem = false }) => {
    const isHovered = hoveredItem === `${item.id}-${level}`;
    const isFocused = focusedItem === `${item.id}-${level}`;
    const isInteractive = isHovered || isFocused;

    return (
      <div className={`${level > 0 ? 'ml-4' : ''} mb-1`}>
        <Link
          to={item.path}
          onClick={(e) => handleNavigation(item.path, e)}
          onMouseEnter={() => setHoveredItem(`${item.id}-${level}`)}
          onMouseLeave={() => setHoveredItem(null)}
          onFocus={() => setFocusedItem(`${item.id}-${level}`)}
          onBlur={() => setFocusedItem(null)}
          tabIndex={0}
          role="button"
          aria-label={`Navigate to ${item.label}${item.badge ? ` (${item.badge.text})` : ''}`}
          aria-current={item.active ? 'page' : undefined}
          className={`
            flex items-center w-full px-3 py-2.5 text-left rounded-lg
            focus:outline-none focus:ring-2 focus:ring-opacity-50
            ${isSubItem ? 'pl-8 text-sm' : 'text-base'}
          `}
          style={{
            ...getAppleHover(isInteractive, item.active),
            color: item.active ? 'white' : 'var(--daakyi-text)',
            focusRingColor: 'var(--daakyi-primary)',
          }}
        >
          {/* Icon */}
          <div 
            className="flex-shrink-0 w-5 h-5 mr-3 flex items-center justify-center"
            style={{
              color: item.active ? 'white' : isInteractive ? 'var(--daakyi-primary)' : 'var(--daakyi-text-muted)',
              ...getAppleTransition('150ms'),
            }}
          >
            <item.icon className="w-full h-full" strokeWidth={1.5} />
          </div>

          {/* Label */}
          <span 
            className={`flex-1 font-medium truncate ${isCollapsed && !isMobile ? 'opacity-0' : 'opacity-100'}`}
            style={getAppleTransition()}
          >
            {item.label}
          </span>

          {/* Badge */}
          {item.badge && !isCollapsed && (
            <Badge 
              className="ml-2 text-xs px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: item.active ? 'rgba(255,255,255,0.2)' : 'var(--daakyi-accent)',
                color: item.active ? 'white' : 'white',
                ...getAppleTransition(),
              }}
            >
              {item.badge.text}
            </Badge>
          )}

          {/* Active indicator */}
          {item.active && (
            <div 
              className="absolute right-0 w-1 h-8 rounded-l-full"
              style={{
                backgroundColor: 'white',
                ...getAppleTransition(),
              }}
            />
          )}
        </Link>
      </div>
    );
  };

  const NavigationGroup = ({ section }) => {
    const isExpanded = expandedSections[section.id];
    const hasActiveItem = section.items?.some(item => item.active);
    const isHovered = hoveredItem === `section-${section.id}`;

    return (
      <div className="mb-3">
        {/* Section Header */}
        <button
          onClick={() => toggleSection(section.id)}
          onMouseEnter={() => setHoveredItem(`section-${section.id}`)}
          onMouseLeave={() => setHoveredItem(null)}
          tabIndex={0}
          role="button"
          aria-expanded={isExpanded}
          aria-label={`${section.label} section`}
          className={`
            w-full flex items-center px-3 py-3 text-left rounded-lg
            focus:outline-none focus:ring-2 focus:ring-opacity-50
          `}
          style={{
            ...getAppleHover(isHovered, hasActiveItem),
            color: hasActiveItem ? 'white' : 'var(--daakyi-text)',
            focusRingColor: 'var(--daakyi-primary)',
          }}
        >
          {/* Section Icon */}
          <div 
            className="flex-shrink-0 w-6 h-6 mr-3 flex items-center justify-center"
            style={{
              color: hasActiveItem ? 'white' : isHovered ? 'var(--daakyi-primary)' : 'var(--daakyi-text-muted)',
              ...getAppleTransition('150ms'),
            }}
          >
            <section.icon className="w-full h-full" strokeWidth={1.5} />
          </div>

          {/* Section Label */}
          <span 
            className={`flex-1 font-semibold truncate ${isCollapsed && !isMobile ? 'opacity-0' : 'opacity-100'}`}
            style={getAppleTransition()}
          >
            {section.label}
          </span>

          {/* Section Badge */}
          {section.badge && !isCollapsed && (
            <Badge 
              className="ml-2 text-xs px-2 py-0.5 rounded-full mr-2"
              style={{
                backgroundColor: hasActiveItem ? 'rgba(255,255,255,0.2)' : 'var(--daakyi-accent)',
                color: hasActiveItem ? 'white' : 'white',
                ...getAppleTransition(),
              }}
            >
              {section.badge.text}
            </Badge>
          )}

          {/* Expand/Collapse Icon */}
          {!isCollapsed && (
            <div 
              className="flex-shrink-0 w-4 h-4"
              style={{
                transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                color: hasActiveItem ? 'white' : 'var(--daakyi-text-muted)',
                ...getAppleTransition(),
              }}
            >
              <ChevronRight className="w-full h-full" strokeWidth={2} />
            </div>
          )}
        </button>

        {/* Section Items */}
        <div 
          className={`overflow-hidden ${isCollapsed ? 'hidden' : ''}`}
          style={{
            maxHeight: isExpanded ? '500px' : '0px',
            opacity: isExpanded ? 1 : 0,
            transform: isExpanded ? 'translateY(0)' : 'translateY(-10px)',
            ...getAppleTransition('250ms'),
          }}
        >
          <div className="pl-4 mt-2 space-y-1">
            {section.items?.map((item) => (
              <NavigationItem key={item.id} item={item} level={1} isSubItem={true} />
            ))}
          </div>
        </div>
      </div>
    );
  };

  if (!user) return null;

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black z-40"
          onClick={() => setIsOpen(false)}
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(8px)',
            ...getAppleTransition(),
          }}
          aria-hidden="true"
        />
      )}

      {/* Navigation Panel */}
      <nav 
        ref={navigationRef}
        className={`
          fixed inset-y-0 left-0 z-50 shadow-2xl
          ${isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
        `}
        style={{ 
          width: isCollapsed && !isMobile ? '80px' : '320px',
          backgroundColor: 'var(--daakyi-background-card)',
          borderRight: `1px solid var(--daakyi-border)`,
          backdropFilter: 'blur(20px)',
          ...getAppleTransition('300ms'),
        }}
        role="navigation"
        aria-label="Main navigation"
        aria-expanded={isOpen}
      >
        {/* Header */}
        <header 
          className="flex items-center justify-between h-16 px-4"
          style={{ 
            background: 'linear-gradient(135deg, var(--daakyi-primary) 0%, var(--daakyi-accent) 100%)',
            borderBottom: `1px solid var(--daakyi-border)`,
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Logo */}
          <Link 
            to="/dashboard"
            className="flex items-center focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 rounded-lg p-1"
            onClick={() => isMobile && setIsOpen(false)}
            aria-label="DAAKYI CompaaS - Go to Dashboard"
          >
            <img 
              src="/daakyi-compaas-logo.png" 
              alt="DAAKYI CompaaS Logo" 
              className={`object-contain drop-shadow-sm transition-all duration-200 ${
                isCollapsed && !isMobile ? 'h-6 w-6' : 'h-8 w-auto'
              }`}
              style={{ maxHeight: '32px', filter: 'brightness(0) invert(1)' }}
            />
            {!isCollapsed && (
              <span className="ml-2 text-white font-bold text-lg">
                DAAKYI
              </span>
            )}
          </Link>
          
          {/* Controls */}
          <div className="flex items-center space-x-2">
            {/* Collapse Toggle (Desktop Only) */}
            {!isMobile && (
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-md transition-all duration-200"
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {isCollapsed ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
              </button>
            )}
            
            {/* Mobile Close */}
            {isMobile && (
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-md transition-all duration-200"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </header>

        {/* Navigation Content */}
        <div className="flex flex-col h-full overflow-hidden">
          {/* Role Badge */}
          {!isCollapsed && (
            <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--daakyi-border)' }}>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(--daakyi-success)' }}
                    title="Online"
                  />
                  <span 
                    className="text-xs font-medium"
                    style={{ color: 'var(--daakyi-text-muted)' }}
                  >
                    Logged in as
                  </span>
                </div>
                <Badge 
                  className="text-xs px-2 py-0.5 font-medium"
                  style={{
                    backgroundColor: 'var(--daakyi-primary-light)',
                    color: 'var(--daakyi-primary)'
                  }}
                >
                  {userRole}
                </Badge>
              </div>
            </div>
          )}

          {/* Scrollable Navigation */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-2">
              {navigationSections.map(section => (
                <NavigationGroup key={section.id} section={section} />
              ))}
            </div>
          </div>

          {/* Footer */}
          <footer 
            className="p-4 border-t"
            style={{ 
              borderColor: 'var(--daakyi-border)',
              backgroundColor: 'var(--daakyi-background-alt)'
            }}
          >
            {!isCollapsed ? (
              <>
                {/* User Info */}
                <div className="flex items-center space-x-3 mb-3">
                  <div 
                    className="h-8 w-8 rounded-full flex items-center justify-center shadow-sm"
                    style={{ background: 'linear-gradient(135deg, var(--daakyi-primary), var(--daakyi-accent))' }}
                  >
                    <span className="text-xs font-semibold text-white">
                      {user?.name?.split(' ').map(n => n[0]).join('') || 'DA'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div 
                      className="text-sm font-medium truncate"
                      style={{ color: 'var(--daakyi-text)' }}
                    >
                      {user?.name || 'DAAKYI User'}
                    </div>
                    <div 
                      className="text-xs truncate"
                      style={{ color: 'var(--daakyi-text-muted)' }}
                    >
                      {user?.role || userRole}
                    </div>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="space-y-2">
                  {/* Theme Toggle */}
                  <button
                    onClick={toggleTheme}
                    className="w-full flex items-center px-3 py-2 text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 focus:outline-none focus:ring-2"
                    style={{ focusRingColor: 'var(--daakyi-primary)' }}
                    aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                  >
                    <div className="w-4 h-4 mr-2" style={{ color: 'var(--daakyi-text-muted)' }}>
                      {theme === 'light' ? <Moon strokeWidth={1.5} /> : <Sun strokeWidth={1.5} />}
                    </div>
                    <span style={{ color: 'var(--daakyi-text)' }}>
                      {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                    </span>
                  </button>
                  
                  {/* Settings */}
                  <button
                    onClick={() => handleNavigation('/settings/profile')}
                    className="w-full flex items-center px-3 py-2 text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 focus:outline-none focus:ring-2"
                    style={{ focusRingColor: 'var(--daakyi-primary)' }}
                    aria-label="Settings"
                  >
                    <Settings className="w-4 h-4 mr-2" style={{ color: 'var(--daakyi-text-muted)' }} strokeWidth={1.5} />
                    <span style={{ color: 'var(--daakyi-text)' }}>Settings</span>
                  </button>
                  
                  {/* Logout */}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center px-3 py-2 text-left rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 focus:outline-none focus:ring-2"
                    style={{ focusRingColor: 'var(--daakyi-error)' }}
                    aria-label="Logout"
                  >
                    <LogOut className="w-4 h-4 mr-2" style={{ color: 'var(--daakyi-error)' }} strokeWidth={1.5} />
                    <span style={{ color: 'var(--daakyi-error)' }}>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              /* Collapsed Footer */
              <div className="space-y-2">
                <button
                  onClick={toggleTheme}
                  className="w-full flex items-center justify-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                  aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                >
                  {theme === 'light' ? 
                    <Moon className="w-5 h-5" style={{ color: 'var(--daakyi-text-muted)' }} strokeWidth={1.5} /> : 
                    <Sun className="w-5 h-5" style={{ color: 'var(--daakyi-text-muted)' }} strokeWidth={1.5} />
                  }
                </button>
                <button
                  onClick={() => handleNavigation('/settings/profile')}
                  className="w-full flex items-center justify-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                  aria-label="Settings"
                >
                  <Settings className="w-5 h-5" style={{ color: 'var(--daakyi-text-muted)' }} strokeWidth={1.5} />
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center p-2 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
                  aria-label="Logout"
                >
                  <LogOut className="w-5 h-5" style={{ color: 'var(--daakyi-error)' }} strokeWidth={1.5} />
                </button>
              </div>
            )}
          </footer>
        </div>
      </nav>
    </>
  );
};

export default AppleGradeNavigation;