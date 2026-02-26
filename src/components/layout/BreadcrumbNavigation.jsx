import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { Badge } from '../ui/badge';

const BreadcrumbNavigation = () => {
  const location = useLocation();
  
  // Enhanced breadcrumb generation supporting all platform routes
  const generateBreadcrumbs = () => {
    const path = location.pathname;
    const search = location.search;
    const params = new URLSearchParams(search);
    const tab = params.get('tab');
    
    const breadcrumbs = [];
    
    // Always start with Dashboard
    breadcrumbs.push({
      label: 'Dashboard',
      path: '/dashboard',
      icon: Home,
      active: path === '/dashboard' || path === '/'
    });
    
    // Add specific breadcrumbs based on current path
    if (path.startsWith('/admin')) {
      breadcrumbs.push({
        label: 'Administration',
        path: '/admin',
        active: path === '/admin'
      });
      
      if (path.includes('/user-management')) {
        breadcrumbs.push({
          label: 'User Management',
          path: '/admin/user-management',
          active: path === '/admin/user-management'
        });
      } else if (path.includes('/bulk-import')) {
        breadcrumbs.push({
          label: 'Bulk User Import',
          path: '/admin/bulk-import',
          active: true
        });
      } else if (path.includes('/audit-logs')) {
        breadcrumbs.push({
          label: 'Audit Logs',
          path: '/admin/audit-logs',
          active: true
        });
      } else if (path.includes('/settings')) {
        breadcrumbs.push({
          label: 'System Settings',
          path: '/admin/settings',
          active: true
        });
      }
    } else if (path.startsWith('/analyst')) {
      breadcrumbs.push({
        label: 'Analyst Workspace',
        path: '/analyst',
        active: path === '/analyst'
      });
      
      if (path.includes('/assessments')) {
        breadcrumbs.push({
          label: 'My Assessments',
          path: '/analyst/assessments',
          active: path === '/analyst/assessments'
        });
      } else if (path.includes('/evidence-upload')) {
        breadcrumbs.push({
          label: 'Evidence Upload',
          path: '/analyst/evidence-upload',
          active: true
        });
      } else if (path.includes('/intake-form')) {
        breadcrumbs.push({
          label: 'Current State Form',
          path: '/analyst/intake-form',
          active: true
        });
      } else if (path.includes('/collaboration')) {
        breadcrumbs.push({
          label: 'Collaboration',
          path: '/analyst/collaboration',
          active: true
        });
      }
    } else if (path.startsWith('/auditor')) {
      breadcrumbs.push({
        label: 'Auditor Dashboard',
        path: '/auditor',
        active: path === '/auditor'
      });
      
      if (path.includes('/review-submissions')) {
        breadcrumbs.push({
          label: 'Review Submissions',
          path: '/auditor/review-submissions',
          active: true
        });
      } else if (path.includes('/feedback')) {
        breadcrumbs.push({
          label: 'Provide Feedback',
          path: '/auditor/feedback',
          active: true
        });
      }
    } else if (path.startsWith('/leadership')) {
      breadcrumbs.push({
        label: 'Executive Dashboard',
        path: '/leadership',
        active: path === '/leadership'
      });
      
      if (path.includes('/reports')) {
        breadcrumbs.push({
          label: 'Executive Reports',
          path: '/leadership/reports',
          active: true
        });
      } else if (path.includes('/risks')) {
        breadcrumbs.push({
          label: 'Risk Management',
          path: '/leadership/risks',
          active: true
        });
      } else if (path.includes('/teams')) {
        breadcrumbs.push({
          label: 'Team Management',
          path: '/leadership/teams',
          active: true
        });
      } else if (path.includes('/strategy')) {
        breadcrumbs.push({
          label: 'Strategic Overview',
          path: '/leadership/strategy',
          active: true
        });
      } else if (path.includes('/frameworks')) {
        breadcrumbs.push({
          label: 'Framework Status',
          path: '/leadership/frameworks',
          active: true
        });
      }
    } else if (path.startsWith('/audit-readiness')) {
      breadcrumbs.push({
        label: 'Audit Readiness',
        path: '/audit-readiness',
        active: !tab || tab === 'overview'
      });
      
      // Add tab-specific breadcrumbs
      if (tab) {
        const tabLabels = {
          'overview': 'Overview',
          'timeline': 'Timeline & Milestones',
          'gap-analysis': 'Gap Analysis',
          'enhanced-ai': 'AI Analytics',
          'recommendations': 'AI Recommendations',
          'remediation-tasks': 'Task Dashboard',
          'gap-tracker': 'GAP Tracker',
          'assignment-manager': 'Team Assignments',
          'live-status': 'Live Status',
          'escalation-manager': 'Escalations',
          'remediation-analytics': 'Remediation Analytics',
          'executive-summary': 'Executive Summary',
          'scorecards': 'Scorecards',
          'export-interface': 'Export Center',
          'template-builder': 'Template Builder',
          'scheduling': 'Scheduling',
          'system-health': 'System Health'
        };
        
        if (tabLabels[tab]) {
          breadcrumbs.push({
            label: tabLabels[tab],
            path: `/audit-readiness?tab=${tab}`,
            active: true
          });
        }
      }
    } else if (path.startsWith('/assessments')) {
      breadcrumbs.push({
        label: 'Assessments',
        path: '/assessments',
        active: path === '/assessments'
      });
      
      if (path.includes('/new')) {
        breadcrumbs.push({
          label: 'Create New Assessment',
          path: '/assessments/new',
          active: true
        });
      }
    } else if (path.startsWith('/evidence')) {
      breadcrumbs.push({
        label: 'Evidence Management',
        path: '/evidence',
        active: path === '/evidence'
      });
      
      if (path.includes('/upload')) {
        breadcrumbs.push({
          label: 'Upload Evidence',
          path: '/evidence/upload',
          active: true
        });
      }
    } else if (path.startsWith('/analytics')) {
      breadcrumbs.push({
        label: 'Analytics',
        path: '/analytics',
        active: path === '/analytics'
      });
      
      if (path.includes('/basic')) {
        breadcrumbs.push({
          label: 'Basic Analytics',
          path: '/analytics/basic',
          active: true
        });
      }
    } else if (path.startsWith('/mapper')) {
      breadcrumbs.push({
        label: 'Framework Mapper',
        path: '/mapper',
        active: path === '/mapper'
      });
      
      if (path.includes('/view')) {
        breadcrumbs.push({
          label: 'Mapper View',
          path: '/mapper/view',
          active: true
        });
      } else if (path.includes('/review')) {
        breadcrumbs.push({
          label: 'Mapper Review',
          path: '/mapper/review',
          active: true
        });
      }
    } else if (path.startsWith('/workflow')) {
      breadcrumbs.push({
        label: 'Workflow',
        path: '/workflow',
        active: path === '/workflow'
      });
      
      if (path.includes('/intake-form')) {
        breadcrumbs.push({
          label: 'Intake Form',
          path: '/workflow/intake-form',
          active: true
        });
      }
    } else if (path.startsWith('/settings')) {
      breadcrumbs.push({
        label: 'Settings',
        path: '/settings',
        active: path === '/settings'
      });
      
      if (path.includes('/profile')) {
        breadcrumbs.push({
          label: 'Profile Settings',
          path: '/settings/profile',
          active: true
        });
      }
    } else if (path.startsWith('/reports')) {
      breadcrumbs.push({
        label: 'Report Builder',
        path: '/reports',
        active: true
      });
    } else if (path.startsWith('/framework')) {
      breadcrumbs.push({
        label: 'Framework Management',
        path: '/framework',
        active: true
      });
    }
    
    return breadcrumbs;
  };
  
  const breadcrumbs = generateBreadcrumbs();
  
  return (
    <nav 
      className="flex items-center space-x-1 text-sm font-medium text-gray-600 px-1"
      aria-label="Breadcrumb navigation"
    >
      {breadcrumbs.map((crumb, index) => (
        <div key={crumb.path} className="flex items-center">
          {index > 0 && (
            <ChevronRight className="h-3 w-3 text-gray-400 mx-2" aria-hidden="true" />
          )}
          
          {crumb.active ? (
            <div className="flex items-center space-x-1">
              {crumb.icon && index === 0 && (
                <crumb.icon className="h-3 w-3 text-purple-600" aria-hidden="true" />
              )}
              <span className="text-gray-900 font-semibold truncate">
                {crumb.label}
              </span>
              {index === breadcrumbs.length - 1 && (
                <Badge className="ml-2 bg-purple-100 text-purple-800 text-xs px-2 py-0.5 whitespace-nowrap">
                  Current
                </Badge>
              )}
            </div>
          ) : (
            <Link
              to={crumb.path}
              className="flex items-center space-x-1 hover:text-purple-600 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1 rounded-md px-1 py-0.5"
              aria-label={`Navigate to ${crumb.label}`}
            >
              {crumb.icon && index === 0 && (
                <crumb.icon className="h-3 w-3" aria-hidden="true" />
              )}
              <span className="hover:underline truncate">{crumb.label}</span>
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
};

export default BreadcrumbNavigation;