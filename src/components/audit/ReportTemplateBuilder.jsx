import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Layout,
  Plus,
  Edit3,
  Trash2,
  Copy,
  Eye,
  Save,
  Settings,
  FileText,
  Users,
  Palette,
  Download,
  Filter,
  Search,
  Star,
  Zap,
  Brain
} from 'lucide-react';

const ReportTemplateBuilder = ({ auditId }) => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [filters, setFilters] = useState({
    template_type: '',
    stakeholder_role: '',
    framework: ''
  });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTemplates();
  }, [filters]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const queryParams = new URLSearchParams();
      
      if (filters.template_type) queryParams.append('template_type', filters.template_type);
      if (filters.stakeholder_role) queryParams.append('stakeholder_role', filters.stakeholder_role);
      if (filters.framework) queryParams.append('framework', filters.framework);
      
      const response = await fetch(`${backendUrl}/compliance-reporting/templates?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setTemplates(data.templates || []);
    } catch (error) {
      console.error('Error fetching templates:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      setTemplates(getMockTemplates());
    } finally {
      setLoading(false);
    }
  };

  const getMockTemplates = () => [
    {
      id: "template-executive-001",
      name: "Executive Compliance Dashboard",
      description: "High-level executive summary with key metrics and strategic recommendations",
      template_type: "executive",
      framework_scope: ["NIST CSF 2.0", "ISO 27001:2022", "SOC 2"],
      sections: [
        { id: "exec_summary", name: "Executive Summary", type: "text", required: true },
        { id: "compliance_score", name: "Compliance Score Overview", type: "chart", required: true },
        { id: "key_findings", name: "Key Findings", type: "list", required: true },
        { id: "risk_assessment", name: "Risk Assessment", type: "matrix", required: true },
        { id: "recommendations", name: "Strategic Recommendations", type: "text", required: true },
        { id: "timeline", name: "Implementation Timeline", type: "gantt", required: false }
      ],
      stakeholder_role: "executive",
      output_formats: ["pdf", "pptx"],
      branding_config: {
        logo_position: "header_right",
        primary_color: "#7C3AED",
        watermark: "CONFIDENTIAL",
        footer_text: "DAAKYI CompaaS - Executive Report"
      },
      is_predefined: true,
      is_active: true,
      created_at: "2025-01-15T10:00:00Z",
      version: "1.0"
    },
    {
      id: "template-auditor-002",
      name: "Detailed Audit Evidence Report",
      description: "Comprehensive evidence documentation for external auditors and regulators",
      template_type: "auditor",
      framework_scope: ["NIST CSF 2.0", "ISO 27001:2022", "SOC 2", "GDPR"],
      sections: [
        { id: "audit_scope", name: "Audit Scope and Methodology", type: "text", required: true },
        { id: "control_matrix", name: "Control Implementation Matrix", type: "table", required: true },
        { id: "evidence_inventory", name: "Evidence Inventory", type: "table", required: true },
        { id: "gap_analysis", name: "Gap Analysis Detail", type: "table", required: true },
        { id: "remediation_plan", name: "Remediation Action Plans", type: "table", required: true },
        { id: "appendices", name: "Supporting Documentation", type: "attachments", required: false }
      ],
      stakeholder_role: "auditor",
      output_formats: ["pdf", "docx", "xlsx"],
      branding_config: {
        logo_position: "header_left",
        primary_color: "#7C3AED",
        watermark: "AUDIT CONFIDENTIAL",
        footer_text: "DAAKYI CompaaS - Audit Evidence Report"
      },
      is_predefined: true,
      is_active: true,
      created_at: "2025-01-10T14:30:00Z",
      version: "1.0"
    },
    {
      id: "template-technical-003",
      name: "Technical Implementation Report",
      description: "Detailed technical implementation status and configuration documentation",
      template_type: "technical",
      framework_scope: ["NIST CSF 2.0", "ISO 27001:2022"],
      sections: [
        { id: "tech_architecture", name: "Technical Architecture Overview", type: "diagram", required: true },
        { id: "control_implementation", name: "Control Implementation Details", type: "table", required: true },
        { id: "configuration_review", name: "Configuration Review Results", type: "table", required: true },
        { id: "vulnerability_assessment", name: "Vulnerability Assessment", type: "table", required: true },
        { id: "remediation_technical", name: "Technical Remediation Steps", type: "list", required: true }
      ],
      stakeholder_role: "technical",
      output_formats: ["pdf", "docx"],
      branding_config: {
        logo_position: "header_center",
        primary_color: "#7C3AED",
        watermark: "INTERNAL USE",
        footer_text: "DAAKYI CompaaS - Technical Report"
      },
      is_predefined: true,
      is_active: true,
      created_at: "2025-01-12T09:15:00Z",
      version: "1.0"
    },
    {
      id: "template-regulatory-004",
      name: "Regulatory Compliance Report",
      description: "Formal compliance report for regulatory submissions and attestations",
      template_type: "regulatory",
      framework_scope: ["GDPR", "SOC 2", "ISO 27001:2022"],
      sections: [
        { id: "compliance_statement", name: "Compliance Statement", type: "text", required: true },
        { id: "regulatory_mapping", name: "Regulatory Requirement Mapping", type: "table", required: true },
        { id: "compliance_evidence", name: "Compliance Evidence Summary", type: "table", required: true },
        { id: "exceptions", name: "Exceptions and Compensating Controls", type: "table", required: false },
        { id: "attestation", name: "Management Attestation", type: "signature", required: true }
      ],
      stakeholder_role: "compliance",
      output_formats: ["pdf", "docx"],
      branding_config: {
        logo_position: "header_left",
        primary_color: "#7C3AED",
        watermark: "REGULATORY SUBMISSION",
        footer_text: "DAAKYI CompaaS - Regulatory Compliance Report"
      },
      is_predefined: true,
      is_active: true,
      created_at: "2025-01-08T16:45:00Z",
      version: "1.0"
    }
  ];

  const getTypeColor = (type) => {
    switch (type) {
      case 'executive': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'auditor': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'technical': return 'bg-green-100 text-green-800 border-green-200';
      case 'regulatory': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'custom': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSectionTypeIcon = (type) => {
    switch (type) {
      case 'text': return FileText;
      case 'chart': return Zap;
      case 'table': return Layout;
      case 'list': return Copy;
      case 'diagram': return Settings;
      case 'matrix': return Layout;
      case 'gantt': return Layout;
      case 'attachments': return Plus;
      case 'signature': return Edit3;
      default: return FileText;
    }
  };

  const filteredTemplates = templates.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateNew = () => {
    setSelectedTemplate({
      id: null,
      name: '',
      description: '',
      template_type: 'custom',
      framework_scope: [],
      sections: [],
      stakeholder_role: 'general',
      output_formats: ['pdf'],
      branding_config: {
        logo_position: 'header_left',
        primary_color: '#7C3AED',
        watermark: 'CONFIDENTIAL',
        footer_text: 'DAAKYI CompaaS Report'
      },
      is_predefined: false,
      is_active: true
    });
    setEditMode(true);
  };

  const handleSaveTemplate = async () => {
    try {
      // Implementation for saving template
      console.log('Saving template:', selectedTemplate);
      setEditMode(false);
      // Refresh templates
      fetchTemplates();
    } catch (error) {
      console.error('Error saving template:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading report templates...</div>
      </div>
    );
  }

  if (error && templates.length === 0) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertDescription>
          {error || 'Failed to load report templates'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-labelledby="template-builder-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <Layout className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="template-builder-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  Report Template Builder
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {filteredTemplates.length} Templates
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <Button 
            className="bg-purple-600 hover:bg-purple-700 text-white"
            onClick={handleCreateNew}
            aria-label="Create new template"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Template
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search templates..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search templates"
          />
        </div>
        <div className="flex space-x-2">
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            value={filters.template_type}
            onChange={(e) => setFilters({...filters, template_type: e.target.value})}
            aria-label="Filter by template type"
          >
            <option value="">All Types</option>
            <option value="executive">Executive</option>
            <option value="auditor">Auditor</option>
            <option value="technical">Technical</option>
            <option value="regulatory">Regulatory</option>
            <option value="custom">Custom</option>
          </select>
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            value={filters.stakeholder_role}
            onChange={(e) => setFilters({...filters, stakeholder_role: e.target.value})}
            aria-label="Filter by stakeholder role"
          >
            <option value="">All Roles</option>
            <option value="executive">Executive</option>
            <option value="auditor">Auditor</option>
            <option value="compliance">Compliance</option>
            <option value="technical">Technical</option>
          </select>
        </div>
      </div>

      {editMode && selectedTemplate ? (
        /* Template Editor */
        <div className="space-y-6">
          <Card className="bg-white border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>
                {selectedTemplate.id ? 'Edit Template' : 'Create New Template'}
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
                  onClick={handleSaveTemplate}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Template
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Template Name *
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      value={selectedTemplate.name}
                      onChange={(e) => setSelectedTemplate({...selectedTemplate, name: e.target.value})}
                      placeholder="Enter template name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      rows={3}
                      value={selectedTemplate.description}
                      onChange={(e) => setSelectedTemplate({...selectedTemplate, description: e.target.value})}
                      placeholder="Describe the template purpose and usage"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Template Type
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      value={selectedTemplate.template_type}
                      onChange={(e) => setSelectedTemplate({...selectedTemplate, template_type: e.target.value})}
                    >
                      <option value="executive">Executive</option>
                      <option value="auditor">Auditor</option>
                      <option value="technical">Technical</option>
                      <option value="regulatory">Regulatory</option>
                      <option value="custom">Custom</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stakeholder Role
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      value={selectedTemplate.stakeholder_role}
                      onChange={(e) => setSelectedTemplate({...selectedTemplate, stakeholder_role: e.target.value})}
                    >
                      <option value="executive">Executive</option>
                      <option value="auditor">Auditor</option>
                      <option value="compliance">Compliance</option>
                      <option value="technical">Technical</option>
                      <option value="general">General</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Template Sections - Drag and Drop Area */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <Layout className="h-5 w-5 mr-2 text-purple-600" />
                  Report Sections
                </h3>
                <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Layout className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">Drag and drop sections to build your template</p>
                  <Button size="sm" variant="outline" className="mr-2">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Section
                  </Button>
                </div>
              </div>

              {/* Output Formats */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Output Formats</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['pdf', 'docx', 'xlsx', 'pptx'].map((format) => (
                    <label key={format} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                        checked={selectedTemplate.output_formats.includes(format)}
                        onChange={(e) => {
                          const formats = e.target.checked
                            ? [...selectedTemplate.output_formats, format]
                            : selectedTemplate.output_formats.filter(f => f !== format);
                          setSelectedTemplate({...selectedTemplate, output_formats: formats});
                        }}
                      />
                      <span className="text-sm font-medium text-gray-700 uppercase">{format}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Branding Configuration */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <Palette className="h-5 w-5 mr-2 text-purple-600" />
                  Branding & Style
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Primary Color
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="color"
                          className="w-12 h-10 border border-gray-300 rounded"
                          value={selectedTemplate.branding_config.primary_color}
                          onChange={(e) => setSelectedTemplate({
                            ...selectedTemplate,
                            branding_config: {
                              ...selectedTemplate.branding_config,
                              primary_color: e.target.value
                            }
                          })}
                        />
                        <input
                          type="text"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          value={selectedTemplate.branding_config.primary_color}
                          onChange={(e) => setSelectedTemplate({
                            ...selectedTemplate,
                            branding_config: {
                              ...selectedTemplate.branding_config,
                              primary_color: e.target.value
                            }
                          })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Watermark
                      </label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        value={selectedTemplate.branding_config.watermark}
                        onChange={(e) => setSelectedTemplate({
                          ...selectedTemplate,
                          branding_config: {
                            ...selectedTemplate.branding_config,
                            watermark: e.target.value
                          }
                        })}
                      >
                        <option value="">No Watermark</option>
                        <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                        <option value="RESTRICTED">RESTRICTED</option>
                        <option value="INTERNAL USE">INTERNAL USE</option>
                        <option value="DRAFT">DRAFT</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Logo Position
                      </label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        value={selectedTemplate.branding_config.logo_position}
                        onChange={(e) => setSelectedTemplate({
                          ...selectedTemplate,
                          branding_config: {
                            ...selectedTemplate.branding_config,
                            logo_position: e.target.value
                          }
                        })}
                      >
                        <option value="header_left">Header Left</option>
                        <option value="header_center">Header Center</option>
                        <option value="header_right">Header Right</option>
                        <option value="footer_left">Footer Left</option>
                        <option value="footer_center">Footer Center</option>
                        <option value="footer_right">Footer Right</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Footer Text
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        value={selectedTemplate.branding_config.footer_text}
                        onChange={(e) => setSelectedTemplate({
                          ...selectedTemplate,
                          branding_config: {
                            ...selectedTemplate.branding_config,
                            footer_text: e.target.value
                          }
                        })}
                        placeholder="Footer text for reports"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Template Grid */
        <div className="grid gap-6">
          {filteredTemplates.map((template) => (
            <Card 
              key={template.id} 
              className="bg-white border border-gray-200 hover:border-purple-300 transition-all duration-300 hover:shadow-lg"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold text-[#1a1b3a]">{template.name}</h3>
                      <Badge className={getTypeColor(template.template_type)}>
                        {template.template_type.toUpperCase()}
                      </Badge>
                      {template.is_predefined && (
                        <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                          <Star className="h-3 w-3 mr-1" />
                          PREDEFINED
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{template.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>Role: {template.stakeholder_role}</span>
                      <span>•</span>
                      <span>{template.sections?.length || 0} sections</span>
                      <span>•</span>
                      <span>Version {template.version}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="border-purple-300 text-purple-700 hover:bg-purple-50"
                        onClick={() => {
                          setSelectedTemplate(template);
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
                          setSelectedTemplate(template);
                          setEditMode(true);
                        }}
                      >
                        <Edit3 className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Template Sections */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-gray-700">Template Sections:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {template.sections?.slice(0, 6).map((section, index) => {
                      const IconComponent = getSectionTypeIcon(section.type);
                      return (
                        <div key={section.id} className="flex items-center space-x-2 p-2 bg-gray-50 rounded border">
                          <IconComponent className="h-4 w-4 text-gray-500" />
                          <span className="text-xs text-gray-700 truncate">{section.name}</span>
                          {section.required && (
                            <span className="text-xs text-red-500">*</span>
                          )}
                        </div>
                      );
                    })}
                    {template.sections?.length > 6 && (
                      <div className="flex items-center justify-center p-2 bg-gray-50 rounded border">
                        <span className="text-xs text-gray-500">
                          +{template.sections.length - 6} more
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Framework Scope and Output Formats */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-gray-700">Frameworks:</div>
                    <div className="flex flex-wrap gap-1">
                      {template.framework_scope?.slice(0, 3).map((framework) => (
                        <Badge key={framework} variant="outline" className="text-xs">
                          {framework}
                        </Badge>
                      ))}
                      {template.framework_scope?.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{template.framework_scope.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="text-xs font-medium text-gray-700">Output Formats:</div>
                    <div className="flex space-x-1">
                      {template.output_formats?.map((format) => (
                        <Badge key={format} variant="outline" className="text-xs uppercase">
                          {format}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReportTemplateBuilder;