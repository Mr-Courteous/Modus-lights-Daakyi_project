import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, ShieldOff } from 'lucide-react';

/**
 * Role-Based Route Guard Component
 * 
 * Critical Security Feature (RBAC-POST-CREATION-001):
 * - Enforces role-based module access upon first login
 * - Prevents unauthorized access to restricted modules
 * - Provides clear error messages for denied access
 * - Logs all access attempts for audit purposes
 * - Ensures proper RBAC evaluation on every route access
 */

// Role-based permission definitions
const ROLE_PERMISSIONS = {
  admin: {
    allowedRoutes: [
      '/dashboard',
      '/admin',
      '/admin/user-management',
      '/admin/audit-logs',
      '/admin/engagement-management',
      '/admin/bulk-import',
      '/admin/settings',
      '/admin/reports',
      '/settings',
      '/analytics',
      '/analytics/analyst',
      '/analytics/leadership',
      '/analytics/admin',
      '/reports',
      '/framework-mapper',
      '/ai-gap-analysis',
      '/audit-preparation',
      '/gap-severity-analytics',
      '/collaboration-export'
    ],
    restrictedModules: []
  },
  analyst: {
    allowedRoutes: [
      '/dashboard',
      '/analyst',
      '/analyst/dashboard',
      '/analyst/intake-form',
      '/analyst/evidence-upload',
      '/analytics/basic',
      '/analytics/analyst',
      '/framework-mapper/view',
      '/settings/profile'
    ],
    restrictedModules: [
      'admin',
      'user-management',
      'audit-logs',
      'bulk-import',
      'advanced-analytics'
    ]
  },
  auditor: {
    allowedRoutes: [
      '/dashboard',
      '/auditor',
      '/auditor/dashboard',
      '/auditor/review-submissions',
      '/auditor/feedback-panel',
      '/analytics/review',
      '/analytics/auditor',
      '/framework-mapper/review',
      '/settings/profile'
    ],
    restrictedModules: [
      'admin',
      'user-management',
      'bulk-import',
      'analyst-specific-forms'
    ]
  },
  leadership: {
    allowedRoutes: [
      '/dashboard',
      '/leadership',
      '/leadership/dashboard',
      '/analytics/executive',
      '/analytics/leadership',
      '/reports/executive',
      '/reports/compliance-summary',
      '/settings/profile'
    ],
    restrictedModules: [
      'admin',
      'user-management',
      'bulk-import',
      'analyst-intake-forms',
      'auditor-review-tools',
      'detailed-evidence-upload'
    ]
  },
  'assessment manager': {
    allowedRoutes: [
      '/dashboard',
      '/analyst',
      '/analyst/dashboard',
      '/analyst/assessments',
      '/analyst/intake-form',
      '/analyst/evidence-upload',
      '/analytics/basic',
      '/analytics/assessment',
      '/analytics/analyst',
      '/framework-mapper/view',
      '/collaboration/discussions',
      '/collaboration/notifications',
      '/settings/profile'
    ],
    restrictedModules: [
      'admin',
      'user-management',
      'audit-logs',
      'bulk-import',
      'advanced-analytics',
      'executive-reports'
    ]
  }
};

// Route-to-module mapping for granular access control
const ROUTE_MODULE_MAPPING = {
  '/admin': 'admin',
  '/admin/user-management': 'user-management', 
  '/admin/audit-logs': 'audit-logs',
  '/admin/bulk-import': 'bulk-import',
  '/analyst/intake-form': 'analyst-forms',
  '/analyst/evidence-upload': 'evidence-upload',
  '/auditor/review-submissions': 'auditor-review',
  '/auditor/feedback-panel': 'auditor-feedback',
  '/framework-mapper': 'framework-mapper',
  '/ai-gap-analysis': 'ai-analysis',
  '/analytics': 'analytics',
  '/reports': 'reports'
};

const RoleBasedRoute = ({ 
  children, 
  allowedRoles = [], 
  requiredPermissions = [],
  fallbackRoute = '/dashboard',
  showAccessDenied = true 
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--daakyi-background)' }}>
        <div className="daakyi-card p-8 text-center">
          <div className="daakyi-spinner w-8 h-8 mx-auto mb-4" />
          <p style={{ color: 'var(--daakyi-text-secondary)' }}>Validating access permissions...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Get user role and normalize
  const userRole = user?.role?.toLowerCase();
  if (!userRole) {
    console.error('RBAC: User role not found', { user, location: location.pathname });
    logAccessAttempt('DENIED', 'NO_ROLE', location.pathname);
    return <Navigate to="/login" replace />;
  }

  // Check if user role is in allowed roles (if specified)
  if (allowedRoles.length > 0) {
    const normalizedAllowedRoles = allowedRoles.map(role => role.toLowerCase());
    if (!normalizedAllowedRoles.includes(userRole)) {
      console.warn('RBAC: Access denied - role not in allowed list', { 
        userRole, 
        allowedRoles: normalizedAllowedRoles,
        location: location.pathname 
      });
      logAccessAttempt('DENIED', 'ROLE_NOT_ALLOWED', location.pathname);
      
      if (showAccessDenied) {
        return <AccessDeniedPage userRole={userRole} attemptedRoute={location.pathname} />;
      }
      return <Navigate to={fallbackRoute} replace />;
    }
  }

  // Check route-level permissions
  const rolePermissions = ROLE_PERMISSIONS[userRole];
  if (!rolePermissions) {
    console.error('RBAC: Unknown user role', { userRole, location: location.pathname });
    logAccessAttempt('DENIED', 'UNKNOWN_ROLE', location.pathname);
    return <Navigate to="/login" replace />;
  }

  // Check if route is explicitly allowed for this role
  const currentPath = location.pathname;
  const isExplicitlyAllowed = rolePermissions.allowedRoutes.some(route => 
    currentPath === route || currentPath.startsWith(route + '/')
  );

  if (!isExplicitlyAllowed) {
    // Check if the route maps to a restricted module
    const routeModule = getModuleForRoute(currentPath);
    const isRestricted = routeModule && rolePermissions.restrictedModules.includes(routeModule);
    
    if (isRestricted || !isRouteAccessibleToRole(currentPath, userRole)) {
      console.warn('RBAC: Access denied to restricted route', { 
        userRole, 
        currentPath, 
        routeModule,
        restrictedModules: rolePermissions.restrictedModules 
      });
      logAccessAttempt('DENIED', 'RESTRICTED_MODULE', currentPath);
      
      if (showAccessDenied) {
        return <AccessDeniedPage userRole={userRole} attemptedRoute={currentPath} />;
      }
      return <Navigate to={fallbackRoute} replace />;
    }
  }

  // Check specific permissions if required
  if (requiredPermissions.length > 0) {
    const userPermissions = user?.permissions || [];
    const hasRequiredPermissions = requiredPermissions.every(permission => 
      userPermissions.includes(permission)
    );

    if (!hasRequiredPermissions) {
      console.warn('RBAC: Access denied - insufficient permissions', { 
        userRole, 
        userPermissions, 
        requiredPermissions,
        location: location.pathname 
      });
      logAccessAttempt('DENIED', 'INSUFFICIENT_PERMISSIONS', location.pathname);
      
      if (showAccessDenied) {
        return <AccessDeniedPage 
          userRole={userRole} 
          attemptedRoute={currentPath}
          missingPermissions={requiredPermissions.filter(p => !userPermissions.includes(p))}
        />;
      }
      return <Navigate to={fallbackRoute} replace />;
    }
  }

  // Access granted - log successful access
  logAccessAttempt('GRANTED', 'SUCCESS', currentPath);
  
  return children;
};

// Helper function to determine module for a route
const getModuleForRoute = (route) => {
  for (const [routePath, module] of Object.entries(ROUTE_MODULE_MAPPING)) {
    if (route === routePath || route.startsWith(routePath + '/')) {
      return module;
    }
  }
  return null;
};

// Helper function to check if route is accessible to role
const isRouteAccessibleToRole = (route, role) => {
  const rolePermissions = ROLE_PERMISSIONS[role];
  if (!rolePermissions) return false;
  
  // Check if any allowed route pattern matches
  return rolePermissions.allowedRoutes.some(allowedRoute => 
    route === allowedRoute || 
    route.startsWith(allowedRoute + '/') ||
    (allowedRoute.endsWith('/*') && route.startsWith(allowedRoute.slice(0, -2)))
  );
};

// Audit logging function
const logAccessAttempt = async (result, reason, route) => {
  try {
    const logEntry = {
      timestamp: new Date().toISOString(),
      result, // 'GRANTED' or 'DENIED'
      reason,
      route,
      userAgent: navigator.userAgent,
      sessionId: localStorage.getItem('daakyi_session_id')
    };

    // Log to console for development
    console.info('RBAC Access Log:', logEntry);
    
    // Send to backend audit system
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
    await fetch(`${backendUrl}/api/audit/access-attempt`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('daakyi_session_id')}`
      },
      body: JSON.stringify({
        action_type: 'module_access_attempt',
        action_description: `${result}: Route access attempt - ${route}`,
        result,
        reason,
        route,
        additional_data: logEntry
      })
    }).catch(error => {
      console.error('Failed to log access attempt to backend:', error);
    });
    
  } catch (error) {
    console.error('Error logging access attempt:', error);
  }
};

// Access Denied Page Component
const AccessDeniedPage = ({ userRole, attemptedRoute, missingPermissions = [] }) => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--daakyi-background)' }}>
      <div className="daakyi-card max-w-md w-full p-8 text-center">
        {/* Error Icon */}
        <div className="mb-6">
          <div 
            className="mx-auto w-16 h-16 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--daakyi-error-light)' }}
          >
            <ShieldOff 
              className="w-8 h-8"
              style={{ color: 'var(--daakyi-error)' }}
            />
          </div>
        </div>

        {/* Error Message */}
        <h1 
          className="text-2xl font-bold mb-4"
          style={{ color: 'var(--daakyi-text)' }}
        >
          Access Denied
        </h1>
        
        <p 
          className="text-base mb-6 leading-relaxed"
          style={{ color: 'var(--daakyi-text-secondary)' }}
        >
          This feature is not available for your role (<span className="font-semibold">{userRole}</span>). 
          Please contact your administrator if you believe this is an error.
        </p>

        {/* Additional Details */}
        <div 
          className="rounded-lg p-4 mb-6"
          style={{ 
            backgroundColor: 'var(--daakyi-background-alt)',
            borderLeft: '4px solid var(--daakyi-error)'
          }}
        >
          <div className="flex items-start space-x-3">
            <AlertTriangle 
              className="w-5 h-5 mt-0.5 flex-shrink-0"
              style={{ color: 'var(--daakyi-error)' }}
            />
            <div className="text-left">
              <div 
                className="font-medium text-sm mb-1"
                style={{ color: 'var(--daakyi-text)' }}
              >
                Attempted Access:
              </div>
              <div 
                className="text-sm font-mono"
                style={{ color: 'var(--daakyi-text-muted)' }}
              >
                {attemptedRoute}
              </div>
              
              {missingPermissions.length > 0 && (
                <>
                  <div 
                    className="font-medium text-sm mt-3 mb-1"
                    style={{ color: 'var(--daakyi-text)' }}
                  >
                    Missing Permissions:
                  </div>
                  <ul className="text-sm list-disc list-inside space-y-1">
                    {missingPermissions.map((permission, index) => (
                      <li 
                        key={index}
                        style={{ color: 'var(--daakyi-text-muted)' }}
                      >
                        {permission}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="daakyi-btn daakyi-btn-primary daakyi-btn-md w-full"
          >
            Return to Dashboard
          </button>
          
          <button
            onClick={() => navigate(-1)}
            className="daakyi-btn daakyi-btn-secondary daakyi-btn-md w-full"
          >
            Go Back
          </button>
        </div>

        {/* Help Text */}
        <p 
          className="text-xs mt-6"
          style={{ color: 'var(--daakyi-text-muted)' }}
        >
          If you need access to this feature, please contact your system administrator or request a role change.
        </p>
      </div>
    </div>
  );
};

export default RoleBasedRoute;
export { ROLE_PERMISSIONS, logAccessAttempt };