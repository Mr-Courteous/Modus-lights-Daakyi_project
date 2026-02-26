import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  BarChart3, Users, FileText, Settings, Shield,
  Calendar, MessageSquare, TrendingUp, Briefcase, PlusCircle,
  Bell, Search, Home, Database, Lock, Zap, AlertTriangle,
  CheckCircle, Clock, User, Building2, Target, Activity,
  Archive, Download, Upload, Edit, Eye, Book, Map, Bot,
  ClipboardCheck, FolderOpen, UserCheck, Gauge
} from 'lucide-react';

/**
 * Enhanced Dynamic Navigation Component - PHASE 1 IMPLEMENTATION
 * 
 * Role-specific left-hand navigation modules as per platform restructure:
 * - ADMIN: Overview, Assessments, Frameworks, Analytics, Settings
 * - ANALYST: Overview, Assessments, Frameworks, Analytics
 * - AUDITOR: Overview, Assessments, Frameworks, Analytics
 * - LEADERSHIP: Overview, Reports, Analytics
 * 
 * Each module includes designated subsections and 4-phase assessment workflow
 */

// Enhanced role-based navigation configurations - PHASE 1
const ROLE_NAVIGATION_CONFIG = {
  admin: {
    sections: [
      {
        id: 'overview',
        label: 'Overview',
        icon: Home,
        items: [
          {
            id: 'admin-dashboard',
            label: 'Real-time Compliance Scores',
            path: '/admin/dashboard',
            icon: Gauge,
            badge: { text: 'Live', variant: 'success' }
          },
          {
            id: 'executive-summary',
            label: 'Executive Summary Reports',
            path: '/admin/executive-summary',
            icon: FileText,
            badge: { text: 'Admin', variant: 'primary' }
          }
        ]
      },
      {
        id: 'assessments',
        label: 'Assessments',
        icon: ClipboardCheck,
        badge: { text: '4-Phase', variant: 'info' },
        items: [
          {
            id: 'engagement-management',
            label: 'Engagement Management',
            path: '/admin/engagements',
            icon: Briefcase,
            badge: { text: 'Admin', variant: 'primary' },
            description: 'Manage Engagements & Assignments'
          },
          {
            id: 'map-assess',
            label: 'Map Assess (Current State Form)',
            path: '/admin/assessments/map-assess',
            icon: Edit,
            description: 'Complete Current State Form'
          },
          {
            id: 'map-evidence',
            label: 'Upload Evidence',
            path: '/admin/assessments/map-evidence',
            icon: Upload,
            description: 'Upload & AI Analysis'
          },
          {
            id: 'ai-analysis',
            label: 'AI Analysis',
            path: '/admin/assessments/ai-analysis',
            icon: Bot,
            badge: { text: 'AI', variant: 'ai' },
            description: 'Auto-map, Maturity Scoring'
          },
          {
            id: 'review-state',
            label: 'Review State',
            path: '/admin/assessments/review-state',
            icon: Eye,
            description: 'Gap Review & Remediation Validation'
          },
          {
            id: 'report',
            label: 'Report',
            path: '/admin/assessments/report',
            icon: FileText,
            description: 'Final summary pushed to dashboard'
          }
        ]
      },
      {
        id: 'frameworks',
        label: 'Frameworks',
        icon: Shield,
        items: [
          {
            id: 'browse-frameworks',
            label: 'Browse Frameworks',
            path: '/admin/frameworks/browse',
            icon: FolderOpen
          },
          {
            id: 'control-mapping',
            label: 'Control & Requirement Mapping',
            path: '/admin/frameworks/mapping',
            icon: Map
          }
        ]
      },
      {
        id: 'analytics',
        label: 'Analytics',
        icon: TrendingUp,
        items: [
          {
            id: 'user-activity',
            label: 'User Activity Logs',
            path: '/admin/analytics/activity',
            icon: Activity
          },
          {
            id: 'evidence-approval',
            label: 'Evidence Approval %',
            path: '/admin/analytics/evidence-approval',
            icon: CheckCircle
          },
          {
            id: 'maturity-scores',
            label: 'AI-Generated Maturity Scores',
            path: '/admin/analytics/maturity',
            icon: Bot,
            badge: { text: 'AI', variant: 'ai' }
          }
        ]
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: Settings,
        items: [
          {
            id: 'create-user',
            label: '➕ Create User',
            path: '/admin/user-creation',
            icon: PlusCircle,
            badge: { text: 'Admin Only', variant: 'primary' }
          },
          {
            id: 'manage-users',
            label: '👥 Manage Users & Roles',
            path: '/admin/settings/manage-users',
            icon: Users
          },
          {
            id: 'access-control',
            label: '🔐 Access Control',
            path: '/admin/settings/access-control',
            icon: Lock
          },
          {
            id: 'platform-config',
            label: '⚙️ Platform Configuration',
            path: '/admin/settings/configuration',
            icon: Settings
          }
        ]
      }
    ]
  },

  analyst: {
    sections: [
      {
        id: 'overview',
        label: 'Overview',
        icon: Home,
        items: [
          {
            id: 'analyst-dashboard',
            label: 'Assigned Tasks',
            path: '/analyst/dashboard',
            icon: ClipboardCheck,
            badge: { text: 'Active', variant: 'info' }
          },
          {
            id: 'compliance-journey',
            label: 'Compliance Journey Snapshot',
            path: '/analyst/compliance-journey',
            icon: TrendingUp
          }
        ]
      },
      {
        id: 'assessments',
        label: 'Assessments',
        icon: ClipboardCheck,
        badge: { text: '4-Phase', variant: 'info' },
        items: [
          {
            id: 'map-assess',
            label: 'Map Assess (Current State Form)',
            path: '/analyst/assessments/map-assess',
            icon: Edit,
            description: 'Complete Current State Form'
          },
          {
            id: 'map-evidence',
            label: 'Upload Evidence',
            path: '/analyst/assessments/map-evidence',
            icon: Upload,
            description: 'Upload Evidence'
          },
          {
            id: 'ai-analysis',
            label: 'AI Analysis',
            path: '/analyst/assessments/ai-analysis',
            icon: Bot,
            badge: { text: 'AI', variant: 'ai' },
            description: 'Auto-map Evidence, Preview Scores'
          },
          {
            id: 'review-state',
            label: 'Review State',
            path: '/analyst/assessments/review-state',
            icon: Eye,
            description: 'Collaborate with AI & review gaps'
          },
          {
            id: 'report',
            label: 'Report',
            path: '/analyst/assessments/report',
            icon: FileText,
            description: 'Submit for auditor/leadership review'
          }
        ]
      },
      {
        id: 'frameworks',
        label: 'Frameworks',
        icon: Shield,
        items: [
          {
            id: 'view-frameworks',
            label: 'View Frameworks',
            path: '/analyst/frameworks/view',
            icon: Eye
          },
          {
            id: 'gap-libraries',
            label: 'Gap Libraries',
            path: '/analyst/frameworks/gaps',
            icon: Book
          }
        ]
      },
      {
        id: 'analytics',
        label: 'Analytics',
        icon: TrendingUp,
        items: [
          {
            id: 'completion-percentage',
            label: 'Completion %',
            path: '/analyst/analytics/completion',
            icon: Gauge
          },
          {
            id: 'evidence-quality',
            label: 'Evidence Quality Trends',
            path: '/analyst/analytics/quality',
            icon: TrendingUp
          }
        ]
      }
    ]
  },

  auditor: {
    sections: [
      {
        id: 'overview',
        label: 'Overview',
        icon: Home,
        items: [
          {
            id: 'auditor-dashboard',
            label: 'Compliance Metrics',
            path: '/auditor/dashboard',
            icon: BarChart3,
            badge: { text: 'Live', variant: 'success' }
          },
          {
            id: 'review-dashboard',
            label: 'Evidence Review Dashboard',
            path: '/auditor/review-dashboard',
            icon: UserCheck
          }
        ]
      },
      {
        id: 'assessments',
        label: 'Assessments',
        icon: ClipboardCheck,
        badge: { text: 'Review', variant: 'secondary' },
        items: [
          {
            id: 'review-state',
            label: 'Review State',
            path: '/auditor/assessments/review-state',
            icon: Eye,
            description: 'Validate AI/Analyst Mapping'
          },
          {
            id: 'upload-additional',
            label: 'Upload Additional Evidence',
            path: '/auditor/assessments/upload-additional',
            icon: Upload,
            description: 'Upload if allowed'
          },
          {
            id: 'kickback-approve',
            label: 'Kickback or Approve',
            path: '/auditor/assessments/decisions',
            icon: CheckCircle,
            description: 'Review decisions'
          },
          {
            id: 'report',
            label: 'Report',
            path: '/auditor/assessments/report',
            icon: FileText,
            description: 'View submitted summary'
          }
        ]
      },
      {
        id: 'frameworks',
        label: 'Frameworks',
        icon: Shield,
        items: [
          {
            id: 'cross-check',
            label: 'Cross-check Requirements',
            path: '/auditor/frameworks/cross-check',
            icon: CheckCircle
          },
          {
            id: 'alignment-logs',
            label: 'Alignment Logs',
            path: '/auditor/frameworks/alignment',
            icon: Archive
          }
        ]
      },
      {
        id: 'analytics',
        label: 'Analytics',
        icon: TrendingUp,
        items: [
          {
            id: 'audit-trail',
            label: 'Audit Trail',
            path: '/auditor/analytics/trail',
            icon: Archive
          },
          {
            id: 'non-conformity',
            label: 'Non-Conformity Reports',
            path: '/auditor/analytics/non-conformity',
            icon: AlertTriangle,
            badge: { text: 'Critical', variant: 'critical' }
          }
        ]
      }
    ]
  },

  leadership: {
    sections: [
      {
        id: 'overview',
        label: 'Overview',
        icon: Home,
        items: [
          {
            id: 'leadership-dashboard',
            label: 'Departmental Compliance Overview',
            path: '/leadership/dashboard',
            icon: Building2,
            badge: { text: 'Executive', variant: 'primary' }
          },
          {
            id: 'change-logs',
            label: 'Change Logs',
            path: '/leadership/change-logs',
            icon: Activity
          },
          {
            id: 'scoring-summary',
            label: 'Scoring Summary',
            path: '/leadership/scoring-summary',
            icon: Gauge
          }
        ]
      },
      {
        id: 'reports',
        label: 'Reports',
        icon: FileText,
        items: [
          {
            id: 'final-reports',
            label: 'Final Reports by Framework',
            path: '/leadership/reports/by-framework',
            icon: FileText
          },
          {
            id: 'assessment-summaries',
            label: 'Assessment Summaries',
            path: '/leadership/reports/assessment-summaries',
            icon: ClipboardCheck
          }
        ]
      },
      {
        id: 'analytics',
        label: 'Analytics',
        icon: TrendingUp,
        items: [
          {
            id: 'gaps-by-category',
            label: 'Gaps by Category',
            path: '/leadership/analytics/gaps',
            icon: TrendingUp
          },
          {
            id: 'maturity-trends',
            label: 'Maturity Trends',
            path: '/leadership/analytics/maturity',
            icon: BarChart3
          },
          {
            id: 'time-to-remediation',
            label: 'Time-to-Remediation Stats',
            path: '/leadership/analytics/remediation',
            icon: Clock
          }
        ]
      }
    ]
  },

  // Assessment Manager role - maps to analyst functionality with assessment focus
  'assessment manager': {
    sections: [
      {
        id: 'overview',
        label: 'Overview',
        icon: Home,
        items: [
          {
            id: 'analyst-dashboard',
            label: 'Assigned Tasks',
            path: '/analyst/dashboard',
            icon: ClipboardCheck,
            badge: { text: 'Active', variant: 'info' }
          },
          {
            id: 'compliance-journey',
            label: 'Compliance Journey Snapshot',
            path: '/analyst/compliance-journey',
            icon: TrendingUp
          }
        ]
      },
      {
        id: 'assessments',
        label: 'Assessments',
        icon: ClipboardCheck,
        badge: { text: '4-Phase', variant: 'info' },
        items: [
          {
            id: 'map-assess',
            label: 'Map Assess (Current State Form)',
            path: '/analyst/assessments/map-assess',
            icon: Edit,
            description: 'Complete Current State Form'
          },
          {
            id: 'map-evidence',
            label: 'Upload Evidence',
            path: '/analyst/assessments/map-evidence',
            icon: Upload,
            description: 'Upload Evidence'
          },
          {
            id: 'ai-analysis',
            label: 'AI Analysis',
            path: '/analyst/assessments/ai-analysis',
            icon: Bot,
            badge: { text: 'AI', variant: 'ai' },
            description: 'Auto-map Evidence, Preview Scores'
          },
          {
            id: 'review-state',
            label: 'Review State',
            path: '/analyst/assessments/review-state',
            icon: Eye,
            description: 'Collaborate with AI & review gaps'
          },
          {
            id: 'report',
            label: 'Report',
            path: '/analyst/assessments/report',
            icon: FileText,
            description: 'Submit for auditor/leadership review'
          }
        ]
      },
      {
        id: 'frameworks',
        label: 'Frameworks',
        icon: Shield,
        items: [
          {
            id: 'view-frameworks',
            label: 'View Frameworks',
            path: '/analyst/frameworks/view',
            icon: Eye
          },
          {
            id: 'gap-libraries',
            label: 'Gap Libraries',
            path: '/analyst/frameworks/gaps',
            icon: Book
          }
        ]
      },
      {
        id: 'analytics',
        label: 'Analytics',
        icon: TrendingUp,
        items: [
          {
            id: 'completion-percentage',
            label: 'Completion %',
            path: '/analyst/analytics/completion',
            icon: Gauge
          },
          {
            id: 'evidence-quality',
            label: 'Evidence Quality Trends',
            path: '/analyst/analytics/quality',
            icon: TrendingUp
          }
        ]
      }
    ]
  }
};

const DynamicNavigation = ({ currentPath = '/' }) => {
  const { user } = useAuth();

  // Get user role, normalize common role variations
  const normalizeRole = (role) => {
    if (!role) return 'analyst';

    const roleStr = role.toLowerCase();

    // Handle common role variations
    const roleMapping = {
      'assessment manager': 'assessment manager',
      'assessmentmanager': 'assessment manager',
      'security analyst': 'analyst',
      'compliance analyst': 'analyst',
      'security auditor': 'auditor',
      'compliance auditor': 'auditor',
      'executive': 'leadership',
      'ciso': 'leadership',
      'administrator': 'admin',
      'system admin': 'admin'
    };

    return roleMapping[roleStr] || roleStr;
  };

  const userRole = normalizeRole(user?.role);

  // Get navigation configuration for user role with proper fallback
  let navigationConfig = ROLE_NAVIGATION_CONFIG[userRole];

  if (!navigationConfig) {
    console.warn(`RBAC: Unknown user role "${userRole}". Falling back to analyst configuration.`);
    navigationConfig = ROLE_NAVIGATION_CONFIG.analyst;
  }

  // Mark active items based on current path
  const markActiveItems = (sections) => {
    return sections.map(section => {
      const updatedItems = section.items?.map(item => ({
        ...item,
        active: currentPath === item.path || currentPath.startsWith(item.path + '/')
      })) || [];

      const sectionActive = updatedItems.some(item => item.active);

      return {
        ...section,
        active: sectionActive,
        items: updatedItems
      };
    });
  };

  const navigationSections = markActiveItems(navigationConfig.sections);

  // Log navigation access for audit purposes
  useEffect(() => {
    if (user && navigationSections.length > 0) {
      console.info('RBAC Navigation Rendered:', {
        userRole,
        userId: user.id,
        sectionsCount: navigationSections.length,
        allowedRoutes: navigationSections.flatMap(section =>
          section.items?.map(item => item.path) || []
        )
      });
    }
  }, [user, userRole, navigationSections.length]);

  return {
    navigationSections,
    userRole,
    hasAccess: (route) => {
      return navigationSections.some(section =>
        section.items?.some(item =>
          item.path === route || route.startsWith(item.path + '/')
        )
      );
    },
    getAvailableRoutes: () => {
      return navigationSections.flatMap(section =>
        section.items?.map(item => item.path) || []
      );
    },
    getSectionById: (sectionId) => {
      return navigationSections.find(section => section.id === sectionId);
    },
    getActiveSection: () => {
      return navigationSections.find(section => section.active);
    }
  };
};

export default DynamicNavigation;
export { ROLE_NAVIGATION_CONFIG };