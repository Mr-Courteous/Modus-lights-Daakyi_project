import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import DaakyiButton from '../ui/DaakyiButton';
import DaakyiIcon from '../ui/DaakyiIcon';
import { DaakyiSpinner } from '../ui/DaakyiLoader';
import DynamicNavigation from '../navigation/DynamicNavigation';
import { Badge } from '../ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible';
import { 
  ChevronDown, X, Settings, Sun, Moon
} from 'lucide-react';

/**
 * RBAC-Compliant Side Navigation Component
 * 
 * Critical Security Feature (RBAC-POST-CREATION-001):
 * - Renders navigation based on authenticated user's role
 * - Enforces module access restrictions at UI level
 * - Prevents unauthorized route access attempts
 * - Provides role-specific navigation experience
 * - Logs navigation attempts for audit purposes
 */

const SideNavigation = ({ isOpen, setIsOpen, isMobile }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  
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

  // Update expanded sections when navigation changes
  useEffect(() => {
    const activeSection = navigationSections.find(section => section.active);
    if (activeSection) {
      setExpandedSections(prev => ({
        ...prev,
        [activeSection.id]: true
      }));
    }
  }, [location.pathname, navigationSections]);

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const handleNavigation = (path) => {
    // RBAC Check: Verify user has access to this route
    if (!hasAccess(path)) {
      console.warn('RBAC: Navigation blocked - insufficient permissions', {
        userRole,
        attemptedPath: path,
        userId: user?.id
      });
      
      // Log unauthorized navigation attempt
  fetch(`${process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com'}/api/audit/access-attempt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('daakyi_session_id')}`
        },
        body: JSON.stringify({
          action_type: 'unauthorized_navigation',
          action_description: `Blocked navigation attempt to ${path}`,
          result: 'DENIED',
          reason: 'INSUFFICIENT_ROLE_PERMISSIONS',
          route: path,
          additional_data: {
            userRole,
            source: 'sidebar_navigation'
          }
        })
      }).catch(console.error);
      
      return;
    }
    
    navigate(path);
    if (isMobile) {
      setIsOpen(false);
    }
  };

  const getBadgeStyle = (variant) => {
    switch (variant) {
      case 'success':
        return 'text-xs font-medium px-2 py-0.5 rounded-full' + 
               ' transition-colors duration-200' +
               ' bg-green-50 text-green-700 hover:bg-green-100';
      case 'primary':
        return 'text-xs font-medium px-2 py-0.5 rounded-full' + 
               ' transition-colors duration-200' +
               ' text-white' +
               ' style={{ backgroundColor: "var(--daakyi-primary)", "&:hover": { backgroundColor: "var(--daakyi-primary-hover)" } }}';
      case 'ai':
        return 'text-xs font-medium px-2 py-0.5 rounded-full' + 
               ' bg-gradient-to-r from-purple-500 to-blue-500 text-white' +
               ' hover:from-purple-600 hover:to-blue-600 transition-all duration-200';
      case 'critical':
        return 'text-xs font-medium px-2 py-0.5 rounded-full' + 
               ' transition-colors duration-200' +
               ' bg-red-50 text-red-700 hover:bg-red-100';
      case 'info':
        return 'text-xs font-medium px-2 py-0.5 rounded-full' + 
               ' transition-colors duration-200' +
               ' bg-blue-50 text-blue-700 hover:bg-blue-100';
      case 'secondary':
        return 'text-xs font-medium px-2 py-0.5 rounded-full' + 
               ' transition-colors duration-200' +
               ' bg-gray-50 text-gray-600 hover:bg-gray-100';
      default:
        return 'text-xs font-medium px-2 py-0.5 rounded-full' + 
               ' transition-colors duration-200' +
               ' bg-gray-50 text-gray-600 hover:bg-gray-100';
    }
  };

  const NavigationItem = ({ item, level = 0, isSubItem = false }) => (
    <div key={item.id} className={`${level > 0 ? 'ml-4' : ''}`}>
      <DaakyiButton
        variant={item.active ? 'primary' : 'ghost'}
        size="sm"
        onClick={() => handleNavigation(item.path)}
        className={`w-full justify-start mb-1 h-auto py-2.5 px-3 rounded-lg transition-all duration-200 group focus-visible:ring-2 ${
          isSubItem ? 'text-sm pl-8 ml-2' : ''
        }`}
        aria-label={item.label}
        aria-current={item.active ? 'page' : undefined}
        tooltip={`Access ${item.label} ${item.badge ? `(${item.badge.text})` : ''}`}
      >
        <DaakyiIcon
          icon={item.icon}
          variant={item.active ? 'primary' : 'muted'}
          size="sm"
          className="mr-3 transition-colors duration-200"
          interactive={false}
          aria-hidden="true"
        />
        <span className="flex-1 text-left truncate">{item.label}</span>
        {item.badge && (
          <Badge 
            className={`ml-2 ${getBadgeStyle(item.badge.variant)}`}
            style={item.badge.variant === 'primary' ? {
              backgroundColor: 'var(--daakyi-accent)',
              color: 'white'
            } : {}}
          >
            {item.badge.text}
          </Badge>
        )}
      </DaakyiButton>
    </div>
  );

  const NavigationGroup = ({ section }) => {
    const isExpanded = expandedSections[section.id];
    const hasActiveItem = section.items?.some(item => 
      item.active || (item.items && item.items.some(subItem => subItem.active))
    );

    return (
      <div className="mb-4">
        <Collapsible open={isExpanded} onOpenChange={() => toggleSection(section.id)}>
          <CollapsibleTrigger asChild>
            <DaakyiButton
              variant={section.active || hasActiveItem ? 'secondary' : 'ghost'}
              size="sm"
              className="w-full justify-start mb-2 h-auto py-3 px-3 rounded-lg transition-all duration-200 group focus-visible:ring-2"
              aria-expanded={isExpanded}
              aria-label={`${section.label} section`}
            >
              <DaakyiIcon
                icon={section.icon}
                variant={section.active || hasActiveItem ? 'primary' : 'muted'}
                size="md"
                className="mr-3 transition-colors duration-200"
                interactive={false}
                aria-hidden="true"
              />
              <span className="flex-1 text-left truncate text-sm font-medium">{section.label}</span>
              {section.badge && (
                <Badge 
                  className={`ml-2 ${getBadgeStyle(section.badge.variant)}`}
                  style={section.badge.variant === 'primary' ? {
                    backgroundColor: 'var(--daakyi-accent)',
                    color: 'white'
                  } : {}}
                >
                  {section.badge.text}
                </Badge>
              )}
              <div className="ml-2 transition-transform duration-200" style={{
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
              }}>
                <ChevronDown className="h-4 w-4" style={{ color: 'var(--daakyi-text-muted)' }} />
              </div>
            </DaakyiButton>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-1 pl-4 ml-4" style={{
            borderLeft: `1px solid var(--daakyi-border)`
          }}>
            {section.items?.map((item) => (
              <NavigationItem key={item.id} item={item} level={1} />
            ))}
          </CollapsibleContent>
        </Collapsible>
      </div>
    );
  };

  if (!user) {
    return null;
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-80 shadow-xl
        transform transition-transform duration-300 ease-in-out
        ${isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
      `}
      style={{ 
        backgroundColor: 'var(--daakyi-background-card)',
        borderRight: `1px solid var(--daakyi-border)`
      }}
      >
        {/* Header */}
        <div 
          className="flex items-center justify-between h-16 px-4 shadow-sm"
          style={{ 
            background: 'var(--daakyi-gradient-primary)',
            borderBottom: `1px solid var(--daakyi-border)`
          }}
        >
          <Link 
            to="/dashboard"
            className="flex items-center pl-4 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 rounded-lg"
            onClick={() => isMobile && setIsOpen(false)}
            aria-label="DAAKYI CompaaS - Go to Dashboard"
          >
            <div className="flex items-center justify-center">
              <img 
                src="/daakyi-compaas-logo.png" 
                alt="DAAKYI CompaaS Logo" 
                className="h-8 w-auto object-contain drop-shadow-sm"
                style={{ maxHeight: '32px' }}
              />
            </div>
          </Link>
          
          {isMobile && (
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 p-2 rounded-md transition-colors duration-200 daakyi-touch-target"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation Content */}
        <div 
          className="flex flex-col h-full overflow-hidden"
          id="navigation"
          role="navigation" 
          aria-label="Main navigation"
        >
          {/* Role Badge */}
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
                className="text-xs px-2 py-0.5"
                style={{
                  backgroundColor: 'var(--daakyi-primary-light)',
                  color: 'var(--daakyi-primary)'
                }}
              >
                {userRole}
              </Badge>
            </div>
          </div>

          {/* Scrollable Navigation */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-2">
              {navigationSections.map(section => (
                <NavigationGroup key={section.id} section={section} />
              ))}
            </div>
          </div>

          {/* Footer */}
          <div 
            className="p-4 shadow-sm"
            style={{ 
              borderTop: `1px solid var(--daakyi-border)`,
              backgroundColor: 'var(--daakyi-background-alt)'
            }}
          >
            <div className="flex items-center space-x-3 mb-3">
              <div 
                className="h-8 w-8 rounded-full flex items-center justify-center shadow-sm"
                style={{ background: 'var(--daakyi-gradient-primary)' }}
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
                  {user?.role || 'Security Analyst'}
                </div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="space-y-2">
              {/* Theme Toggle */}
              <DaakyiButton
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="w-full justify-start rounded-md"
                tooltip={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              >
                <DaakyiIcon
                  icon={theme === 'light' ? Moon : Sun}
                  variant="muted"
                  size="sm"
                  className="mr-2"
                  interactive={false}
                />
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </DaakyiButton>
              
              {/* Settings */}
              <DaakyiButton
                variant="ghost"
                size="sm"
                onClick={() => handleNavigation('/settings/profile')}
                className="w-full justify-start rounded-md"
                tooltip="Profile settings"
                aria-label="Settings"
              >
                <DaakyiIcon
                  icon={Settings}
                  variant="muted"
                  size="sm"
                  className="mr-2"
                  interactive={false}
                />
                Settings
              </DaakyiButton>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SideNavigation;