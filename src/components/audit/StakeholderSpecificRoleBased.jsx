import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Users,
  Crown,
  Shield,
  Settings,
  FileText,
  Eye,
  Edit,
  Save,
  Plus,
  Trash2,
  Filter,
  BarChart3,
  Target,
  CheckCircle,
  AlertTriangle,
  Zap,
  Brain,
  Lock,
  User
} from 'lucide-react';

const StakeholderSpecificRoleBased = ({ auditId }) => {
  const [stakeholderViews, setStakeholderViews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedView, setSelectedView] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [activeRole, setActiveRole] = useState('executive');

  useEffect(() => {
    fetchStakeholderViews();
  }, []);

  const fetchStakeholderViews = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const response = await fetch(`${backendUrl}/compliance-reporting/stakeholder-views?role=${activeRole}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setStakeholderViews(data.views || []);
    } catch (error) {
      console.error('Error fetching stakeholder views:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      setStakeholderViews(getMockStakeholderViews());
    } finally {
      setLoading(false);
    }
  };

  const getMockStakeholderViews = () => [
    {
      id: "view-executive-001",
      name: "Executive Dashboard",
      role: "executive",
      permissions: [
        "view_compliance_scores",
        "view_risk_assessments", 
        "view_strategic_recommendations",
        "view_budget_impact",
        "view_timeline_forecasts"
      ],
      default_filters: {
        priority: "high",
        status: "active",
        timeframe: "current_quarter"
      },
      preferred_metrics: [
        "overall_compliance_percentage",
        "risk_score",
        "budget_utilization", 
        "timeline_adherence",
        "critical_gaps_count"
      ],
      dashboard_layout: {
        sections: [
          {
            id: "compliance_overview",
            title: "Compliance Overview",
            type: "scorecard",
            position: { row: 1, col: 1, span: 2 },
            visible: true
          },
          {
            id: "strategic_risks",
            title: "Strategic Risk Factors",
            type: "risk_matrix",
            position: { row: 1, col: 3, span: 1 },
            visible: true
          },
          {
            id: "budget_impact",
            title: "Budget Impact Analysis",
            type: "chart",
            position: { row: 2, col: 1, span: 3 },
            visible: true
          },
          {
            id: "ai_recommendations",
            title: "Executive AI Recommendations",
            type: "ai_insights",
            position: { row: 3, col: 1, span: 3 },
            visible: true
          }
        ],
        refresh_interval: 3600
      },
      export_preferences: {
        default_format: "pptx",
        include_charts: true,
        include_executive_summary: true,
        branding: "executive",
        distribution_list: ["board@company.com", "ceo@company.com"]
      }
    },
    {
      id: "view-auditor-002",
      name: "External Auditor Interface",
      role: "auditor",
      permissions: [
        "view_all_evidence",
        "view_control_details",
        "view_gap_analysis",
        "view_remediation_status",
        "view_audit_trail",
        "export_evidence_packages"
      ],
      default_filters: {
        status: "all",
        evidence_quality: "high",
        control_category: "all"
      },
      preferred_metrics: [
        "evidence_coverage_percentage",
        "control_implementation_status",
        "gap_closure_rate",
        "audit_trail_completeness",
        "evidence_quality_score"
      ],
      dashboard_layout: {
        sections: [
          {
            id: "evidence_inventory",
            title: "Evidence Inventory",
            type: "table",
            position: { row: 1, col: 1, span: 2 },
            visible: true
          },
          {
            id: "control_matrix",
            title: "Control Implementation Matrix",
            type: "matrix",
            position: { row: 1, col: 3, span: 1 },
            visible: true
          },
          {
            id: "gap_details",
            title: "Gap Analysis Details",
            type: "detailed_list",
            position: { row: 2, col: 1, span: 3 },
            visible: true
          },
          {
            id: "audit_trail",
            title: "Comprehensive Audit Trail",
            type: "timeline",
            position: { row: 3, col: 1, span: 3 },
            visible: true
          }
        ],
        refresh_interval: 1800
      },
      export_preferences: {
        default_format: "xlsx",
        include_charts: false,
        include_raw_data: true,
        branding: "auditor",
        distribution_list: ["auditor@external.com"]
      }
    },
    {
      id: "view-compliance-003",
      name: "Compliance Manager Workspace",
      role: "compliance",
      permissions: [
        "view_regulatory_mappings",
        "view_policy_gaps",
        "manage_compliance_documentation",
        "view_training_status",
        "generate_compliance_reports"
      ],
      default_filters: {
        regulation: "all",
        department: "all",
        status: "requires_action"
      },
      preferred_metrics: [
        "regulatory_compliance_percentage",
        "policy_coverage",
        "training_completion_rate",
        "documentation_currency",
        "regulatory_risk_score"
      ],
      dashboard_layout: {
        sections: [
          {
            id: "regulatory_overview",
            title: "Regulatory Compliance Overview",
            type: "multi_chart",
            position: { row: 1, col: 1, span: 3 },
            visible: true
          },
          {
            id: "policy_gaps",
            title: "Policy Gap Analysis",
            type: "gap_matrix",
            position: { row: 2, col: 1, span: 2 },
            visible: true
          },
          {
            id: "training_metrics",
            title: "Training & Awareness Metrics",
            type: "progress_chart",
            position: { row: 2, col: 3, span: 1 },
            visible: true
          }
        ],
        refresh_interval: 7200
      },
      export_preferences: {
        default_format: "docx",  
        include_charts: true,
        include_regulatory_mappings: true,
        branding: "compliance",
        distribution_list: ["compliance-team@company.com"]
      }
    },
    {
      id: "view-technical-004",
      name: "Technical Implementation View",
      role: "technical",
      permissions: [
        "view_technical_controls",
        "view_configuration_details",
        "view_vulnerability_data",
        "manage_technical_evidence",
        "view_system_architecture"
      ],
      default_filters: {
        control_type: "technical",
        implementation_status: "all",
        criticality: "high"
      },
      preferred_metrics: [
        "technical_control_coverage",
        "configuration_compliance",
        "vulnerability_count",
        "system_hardening_score",
        "automation_percentage"
      ],
      dashboard_layout: {
        sections: [
          {
            id: "technical_controls",
            title: "Technical Control Implementation",
            type: "technical_matrix",
            position: { row: 1, col: 1, span: 2 },
            visible: true
          },
          {
            id: "vulnerability_summary",
            title: "Vulnerability Summary",
            type: "risk_chart",
            position: { row: 1, col: 3, span: 1 },
            visible: true
          },
          {
            id: "system_configs",
            title: "System Configuration Status",
            type: "config_table",
            position: { row: 2, col: 1, span: 3 },
            visible: true
          }
        ],
        refresh_interval: 900
      },
      export_preferences: {
        default_format: "pdf",
        include_charts: true,
        include_technical_details: true,
        branding: "technical",
        distribution_list: ["tech-team@company.com"]
      }
    }
  ];

  const getRoleIcon = (role) => {
    switch (role) {
      case 'executive': return Crown;
      case 'auditor': return Shield;
      case 'compliance': return FileText;
      case 'technical': return Settings;
      default: return User;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'executive': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'auditor': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'compliance': return 'bg-green-100 text-green-800 border-green-200';
      case 'technical': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleCreateView = () => {
    setSelectedView({
      id: null,
      name: '',
      role: 'general',
      permissions: [],
      default_filters: {},
      preferred_metrics: [],
      dashboard_layout: { sections: [], refresh_interval: 3600 },
      export_preferences: { default_format: 'pdf', include_charts: true }
    });
    setEditMode(true);
  };

  const handleSaveView = async () => {
    try {
      // Implementation for saving view
      console.log('Saving stakeholder view:', selectedView);
      setEditMode(false);
      // Refresh views
      fetchStakeholderViews();
    } catch (error) {
      console.error('Error saving stakeholder view:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading stakeholder views...</div>
      </div>
    );
  }

  if (error && stakeholderViews.length === 0) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load stakeholder views'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-labelledby="stakeholder-views-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <Users className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="stakeholder-views-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  Stakeholder-Specific Role-Based Views
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {stakeholderViews.length} Configured Views
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <Button 
            className="bg-purple-600 hover:bg-purple-700 text-white"
            onClick={handleCreateView}
            aria-label="Create new stakeholder view"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create View
          </Button>
        </div>
      </div>

      {/* Role Filter */}
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-700">Filter by Role:</span>
        <div className="flex space-x-2">
          {['executive', 'auditor', 'compliance', 'technical'].map((role) => (
            <button
              key={role}
              onClick={() => setActiveRole(role)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                activeRole === role
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {editMode && selectedView ? (
        /* View Editor */
        <div className="space-y-6">
          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>
                {selectedView.id ? 'Edit Stakeholder View' : 'Create New Stakeholder View'}
              </CardTitle>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditMode(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                  onClick={handleSaveView}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save View
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Configuration */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      View Name *
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      value={selectedView.name}
                      onChange={(e) => setSelectedView({...selectedView, name: e.target.value})}
                      placeholder="Enter view name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stakeholder Role
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      value={selectedView.role}
                      onChange={(e) => setSelectedView({...selectedView, role: e.target.value})}
                    >
                      <option value="executive">Executive</option>
                      <option value="auditor">Auditor</option>
                      <option value="compliance">Compliance</option>
                      <option value="technical">Technical</option>
                      <option value="regulator">Regulator</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default Export Format
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      value={selectedView.export_preferences?.default_format || 'pdf'}
                      onChange={(e) => setSelectedView({
                        ...selectedView,
                        export_preferences: {
                          ...selectedView.export_preferences,
                          default_format: e.target.value
                        }
                      })}
                    >
                      <option value="pdf">PDF</option>
                      <option value="docx">Word Document</option>
                      <option value="xlsx">Excel Spreadsheet</option>
                      <option value="pptx">PowerPoint</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Refresh Interval (seconds)
                    </label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      value={selectedView.dashboard_layout?.refresh_interval || 3600}
                      onChange={(e) => setSelectedView({
                        ...selectedView,
                        dashboard_layout: {
                          ...selectedView.dashboard_layout,
                          refresh_interval: parseInt(e.target.value)
                        }
                      })}
                      min="300"
                      max="86400"
                    />
                  </div>
                </div>
              </div>

              {/* Permissions */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <Lock className="h-5 w-5 mr-2 text-purple-600" />
                  View Permissions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    'view_compliance_scores',
                    'view_risk_assessments',
                    'view_strategic_recommendations',
                    'view_all_evidence',
                    'view_control_details',
                    'view_gap_analysis',
                    'view_audit_trail',
                    'export_evidence_packages',
                    'manage_compliance_documentation',
                    'view_technical_controls',
                    'view_configuration_details',
                    'view_vulnerability_data'
                  ].map((permission) => (
                    <label key={permission} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                        checked={selectedView.permissions?.includes(permission) || false}
                        onChange={(e) => {
                          const permissions = e.target.checked
                            ? [...(selectedView.permissions || []), permission]
                            : (selectedView.permissions || []).filter(p => p !== permission);
                          setSelectedView({...selectedView, permissions});
                        }}
                      />
                      <span className="text-sm text-gray-700 capitalize">
                        {permission.replace(/_/g, ' ')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Preferred Metrics */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
                  Preferred Metrics
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    'overall_compliance_percentage',
                    'risk_score',
                    'evidence_coverage_percentage',
                    'control_implementation_status',
                    'gap_closure_rate',
                    'budget_utilization',
                    'timeline_adherence',
                    'technical_control_coverage',
                    'regulatory_compliance_percentage',
                    'training_completion_rate'
                  ].map((metric) => (
                    <label key={metric} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                        checked={selectedView.preferred_metrics?.includes(metric) || false}
                        onChange={(e) => {
                          const metrics = e.target.checked
                            ? [...(selectedView.preferred_metrics || []), metric]
                            : (selectedView.preferred_metrics || []).filter(m => m !== metric);
                          setSelectedView({...selectedView, preferred_metrics: metrics});
                        }}
                      />
                      <span className="text-sm text-gray-700 capitalize">
                        {metric.replace(/_/g, ' ')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Views Grid */
        <div className="grid gap-6">
          {stakeholderViews.filter(view => view.role === activeRole).map((view) => {
            const RoleIcon = getRoleIcon(view.role);
            return (
              <Card 
                key={view.id} 
                className="bg-white border border-gray-200 hover:border-purple-300 transition-all duration-300 hover:shadow-lg"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                          <RoleIcon className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-[#1a1b3a]">{view.name}</h3>
                          <div className="flex items-center space-x-2">
                            <Badge className={getRoleColor(view.role)}>
                              {view.role.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {view.permissions?.length || 0} permissions
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="border-purple-300 text-purple-700 hover:bg-purple-50"
                        onClick={() => {
                          setSelectedView(view);
                          setEditMode(false);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Preview
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setSelectedView(view);
                          setEditMode(true);
                        }}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>

                  {/* Permissions Summary */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-700">Key Permissions:</h4>
                    <div className="flex flex-wrap gap-2">
                      {view.permissions?.slice(0, 5).map((permission) => (
                        <Badge key={permission} variant="outline" className="text-xs">
                          {permission.replace(/_/g, ' ').replace('view ', '')}
                        </Badge>
                      ))}
                      {view.permissions?.length > 5 && (
                        <Badge variant="outline" className="text-xs">
                          +{view.permissions.length - 5} more
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Preferred Metrics */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-700">Preferred Metrics:</h4>
                    <div className="flex flex-wrap gap-2">
                      {view.preferred_metrics?.slice(0, 4).map((metric) => (
                        <Badge key={metric} className="bg-blue-100 text-blue-800 border-blue-200 text-xs">
                          {metric.replace(/_/g, ' ')}
                        </Badge>
                      ))}
                      {view.preferred_metrics?.length > 4 && (
                        <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs">
                          +{view.preferred_metrics.length - 4} more
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Dashboard Layout Info */}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-gray-700">Dashboard Layout:</div>
                      <div className="text-sm text-gray-600">
                        {view.dashboard_layout?.sections?.length || 0} sections configured
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-xs font-medium text-gray-700">Export Format:</div>
                      <Badge variant="outline" className="text-xs uppercase">
                        {view.export_preferences?.default_format || 'PDF'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {selectedView && !editMode && (
        <Card className="bg-white border border-gray-200">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-purple-600" />
              <span>View Preview: {selectedView.name}</span>
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedView(null)}
            >
              Close
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Sample Dashboard Layout for {selectedView.role.charAt(0).toUpperCase() + selectedView.role.slice(1)}
              </h3>
              <div className="grid grid-cols-3 gap-4 h-64">
                {selectedView.dashboard_layout?.sections?.map((section, index) => (
                  <div
                    key={section.id}
                    className={`bg-white border border-gray-200 rounded p-4 flex items-center justify-center ${
                      section.position?.span === 2 ? 'col-span-2' : 
                      section.position?.span === 3 ? 'col-span-3' : 'col-span-1'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-sm font-medium text-gray-700">{section.title}</div>
                      <div className="text-xs text-gray-500 mt-1">{section.type}</div>
                    </div>
                  </div>
                )) || (
                  <div className="col-span-3 flex items-center justify-center text-gray-500">
                    No dashboard sections configured
                  </div>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Default Filters</h4>
                <div className="space-y-2">
                  {Object.entries(selectedView.default_filters || {}).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <span className="text-gray-600 capitalize">{key.replace('_', ' ')}:</span>
                      <span className="font-medium text-gray-900">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Export Settings</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Default Format:</span>
                    <span className="font-medium text-gray-900 uppercase">
                      {selectedView.export_preferences?.default_format || 'PDF'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Include Charts:</span>
                    <span className="font-medium text-gray-900">
                      {selectedView.export_preferences?.include_charts ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Distribution List:</span>
                    <span className="font-medium text-gray-900">
                      {selectedView.export_preferences?.distribution_list?.length || 0} recipients
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* DAAKYI AI Recommendations */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-purple-600" />
            <span>DAAKYI AI View Optimization</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Role-Based Recommendations</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Executive views should emphasize high-level KPIs and strategic insights</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Auditor interfaces require comprehensive evidence trails and detailed controls</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Technical views benefit from configuration details and vulnerability data</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Optimization Tips</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Consider shorter refresh intervals for operational roles</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Customize export formats based on stakeholder preferences</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Implement role-based filtering to reduce information overload</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StakeholderSpecificRoleBased;