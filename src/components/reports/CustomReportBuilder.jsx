import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { 
  ArrowLeft,
  Eye,
  Save,
  Settings,
  Plus,
  X,
  Move3D,
  FileText,
  BarChart3,
  Image,
  Table,
  List,
  PieChart,
  Activity,
  Zap,
  CheckCircle,
  Clock,
  Users,
  Shield
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Checkbox } from '../ui/checkbox';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useToast } from '../../hooks/use-toast';

const CustomReportBuilder = ({ 
  report = null, 
  onSave = () => {}, 
  onCancel = () => {}, 
  onPreview = () => {} 
}) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    framework: 'NIST CSF 2.0',
    type: 'executive',
    sections: [],
    customizations: {
      includeLogo: true,
      includeSignature: true,
      watermark: 'CONFIDENTIAL',
      colorScheme: 'daakyi'
    },
    exportFormats: ['PDF'],
    recipients: [],
    scheduledGeneration: 'on_demand'
  });

  const [availableSections, setAvailableSections] = useState([]);
  const [loading, setLoading] = useState(false);

  // Available sections by report type
  const sectionsByType = {
    executive: [
      { id: 'executive_summary', name: 'Executive Summary', description: 'High-level compliance overview', icon: <FileText className="h-4 w-4" />, required: true },
      { id: 'compliance_heatmap', name: 'Compliance Heatmap', description: 'Visual compliance status matrix', icon: <BarChart3 className="h-4 w-4" />, required: false },
      { id: 'risk_matrix', name: 'Risk Matrix Analysis', description: 'Risk assessment visualization', icon: <Activity className="h-4 w-4" />, required: false },
      { id: 'remediation_timeline', name: 'Remediation Timeline', description: 'Action plan and timelines', icon: <Clock className="h-4 w-4" />, required: false },
      { id: 'ai_insights', name: 'AI-Powered Insights', description: 'DAAKYI AI analysis and recommendations', icon: <Zap className="h-4 w-4" />, required: false },
      { id: 'trends_analysis', name: 'Compliance Trends', description: 'Historical trend analysis', icon: <PieChart className="h-4 w-4" />, required: false }
    ],
    audit: [
      { id: 'audit_scope', name: 'Audit Scope & Objectives', description: 'Audit parameters and goals', icon: <Shield className="h-4 w-4" />, required: true },
      { id: 'methodology', name: 'Methodology & Approach', description: 'Audit methodology description', icon: <List className="h-4 w-4" />, required: true },
      { id: 'findings_summary', name: 'Findings Summary', description: 'Key audit findings overview', icon: <CheckCircle className="h-4 w-4" />, required: true },
      { id: 'compliance_heatmap', name: 'Compliance Heatmap', description: 'Visual compliance status matrix', icon: <BarChart3 className="h-4 w-4" />, required: false },
      { id: 'non_conformities', name: 'Non-Conformities', description: 'Identified gaps and issues', icon: <X className="h-4 w-4" />, required: false },
      { id: 'corrective_actions', name: 'Corrective Actions', description: 'Remediation recommendations', icon: <Activity className="h-4 w-4" />, required: false }
    ],
    assessment: [
      { id: 'assessment_overview', name: 'Assessment Overview', description: 'Assessment scope and purpose', icon: <FileText className="h-4 w-4" />, required: true },
      { id: 'current_state_analysis', name: 'Current State Analysis', description: 'Current compliance posture', icon: <BarChart3 className="h-4 w-4" />, required: true },
      { id: 'gap_analysis', name: 'Gap Analysis', description: 'Identified compliance gaps', icon: <Activity className="h-4 w-4" />, required: true },
      { id: 'risk_assessment', name: 'Risk Assessment', description: 'Risk analysis and scoring', icon: <Shield className="h-4 w-4" />, required: false },
      { id: 'remediation_plan', name: 'Remediation Plan', description: 'Recommended action plan', icon: <Clock className="h-4 w-4" />, required: false },
      { id: 'cost_benefit_analysis', name: 'Cost-Benefit Analysis', description: 'Implementation cost analysis', icon: <PieChart className="h-4 w-4" />, required: false }
    ],
    compliance: [
      { id: 'compliance_overview', name: 'Compliance Overview', description: 'Overall compliance status', icon: <Shield className="h-4 w-4" />, required: true },
      { id: 'control_effectiveness', name: 'Control Effectiveness', description: 'Control performance analysis', icon: <CheckCircle className="h-4 w-4" />, required: true },
      { id: 'compliance_heatmap', name: 'Compliance Heatmap', description: 'Visual compliance matrix', icon: <BarChart3 className="h-4 w-4" />, required: false },
      { id: 'incident_analysis', name: 'Incident Analysis', description: 'Security incident review', icon: <Activity className="h-4 w-4" />, required: false },
      { id: 'training_records', name: 'Training Records', description: 'Compliance training status', icon: <Users className="h-4 w-4" />, required: false },
      { id: 'ai_insights', name: 'AI-Powered Insights', description: 'DAAKYI AI analysis', icon: <Zap className="h-4 w-4" />, required: false }
    ],
    remediation: [
      { id: 'remediation_summary', name: 'Remediation Summary', description: 'Overall remediation status', icon: <Activity className="h-4 w-4" />, required: true },
      { id: 'gantt_timeline', name: 'Gantt Timeline', description: 'Project timeline visualization', icon: <Clock className="h-4 w-4" />, required: true },
      { id: 'progress_analytics', name: 'Progress Analytics', description: 'Progress tracking metrics', icon: <BarChart3 className="h-4 w-4" />, required: false },
      { id: 'team_performance', name: 'Team Performance', description: 'Team productivity analysis', icon: <Users className="h-4 w-4" />, required: false },
      { id: 'risk_reduction_metrics', name: 'Risk Reduction Metrics', description: 'Risk improvement tracking', icon: <Shield className="h-4 w-4" />, required: false },
      { id: 'ai_recommendations', name: 'AI Recommendations', description: 'DAAKYI AI suggestions', icon: <Zap className="h-4 w-4" />, required: false }
    ]
  };

  useEffect(() => {
    // Initialize form data if editing existing report
    if (report) {
      setFormData({
        ...report,
        recipients: report.recipients || [],
        exportFormats: report.exportFormats || ['PDF']
      });
    }
    
    // Set available sections based on initial report type
    const initialType = report?.type || 'executive';
    setAvailableSections(sectionsByType[initialType] || []);
    
    // Set default sections if creating new report
    if (!report) {
      const defaultSections = sectionsByType[initialType]?.filter(s => s.required).map(s => s.id) || [];
      setFormData(prev => ({ ...prev, sections: defaultSections }));
    }
  }, [report]);

  const handleTypeChange = (newType) => {
    const newAvailableSections = sectionsByType[newType] || [];
    const requiredSections = newAvailableSections.filter(s => s.required).map(s => s.id);
    
    setFormData(prev => ({
      ...prev,
      type: newType,
      sections: requiredSections
    }));
    setAvailableSections(newAvailableSections);
  };

  const handleSectionToggle = (sectionId) => {
    const section = availableSections.find(s => s.id === sectionId);
    if (section?.required) return; // Don't allow toggling required sections
    
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.includes(sectionId)
        ? prev.sections.filter(id => id !== sectionId)
        : [...prev.sections, sectionId]
    }));
  };

  const handleRecipientAdd = () => {
    const email = document.getElementById('recipient-email').value.trim();
    if (email && email.includes('@') && !formData.recipients.includes(email)) {
      setFormData(prev => ({
        ...prev,
        recipients: [...prev.recipients, email]
      }));
      document.getElementById('recipient-email').value = '';
    }
  };

  const handleRecipientRemove = (email) => {
    setFormData(prev => ({
      ...prev,
      recipients: prev.recipients.filter(r => r !== email)
    }));
  };

  const handleExportFormatToggle = (format) => {
    setFormData(prev => ({
      ...prev,
      exportFormats: prev.exportFormats.includes(format)
        ? prev.exportFormats.filter(f => f !== format)
        : [...prev.exportFormats, format]
    }));
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a report name",
        variant: "destructive"
      });
      return;
    }

    if (formData.sections.length === 0) {
      toast({
        title: "Validation Error", 
        description: "Please select at least one report section",
        variant: "destructive"
      });
      return;
    }

    if (formData.exportFormats.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please select at least one export format",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    
    try {
      const reportData = {
        ...formData,
        id: report?.id || `rpt-${Date.now()}`,
        status: 'draft',
        lastGenerated: new Date().toISOString(),
        createdBy: 'Current User' // This would come from auth context
      };

      await onSave(reportData);
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Please try again later",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = () => {
    if (!formData.name.trim() || formData.sections.length === 0) {
      toast({
        title: "Preview Not Available",
        description: "Please enter a report name and select sections",
        variant: "destructive"
      });
      return;
    }

    onPreview({
      ...formData,
      id: report?.id || `preview-${Date.now()}`
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              onClick={onCancel}
              variant="ghost"
              size="sm"
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Cancel report builder"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <div className="h-6 w-px bg-gray-300"></div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {report ? 'Edit Report' : 'Create Custom Report'}
              </h1>
              <p className="text-gray-600">Build a customized compliance report with DAAKYI AI insights</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              onClick={handlePreview}
              variant="outline"
              size="sm"
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Preview report"
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button
              onClick={handleSave}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              aria-label="Save report"
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : 'Save Report'}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="basic" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="sections">Sections</TabsTrigger>
            <TabsTrigger value="customizations">Customizations</TabsTrigger>
            <TabsTrigger value="distribution">Distribution</TabsTrigger>
          </TabsList>

          {/* Basic Information Tab */}
          <TabsContent value="basic">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-slate-900">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="report-name" className="text-sm font-medium text-gray-700">
                      Report Name *
                    </Label>
                    <Input
                      id="report-name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter report name..."
                      className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="framework" className="text-sm font-medium text-gray-700">
                      Framework
                    </Label>
                    <Select value={formData.framework} onValueChange={(value) => setFormData(prev => ({ ...prev, framework: value }))}>
                      <SelectTrigger id="framework">
                        <SelectValue placeholder="Select framework" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NIST CSF 2.0">NIST CSF 2.0</SelectItem>
                        <SelectItem value="ISO 27001:2022">ISO 27001:2022</SelectItem>
                        <SelectItem value="SOC 2">SOC 2</SelectItem>
                        <SelectItem value="GDPR">GDPR</SelectItem>
                        <SelectItem value="Multi-Framework">Multi-Framework</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="report-type" className="text-sm font-medium text-gray-700">
                      Report Type *
                    </Label>
                    <Select value={formData.type} onValueChange={handleTypeChange}>
                      <SelectTrigger id="report-type">
                        <SelectValue placeholder="Select report type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="executive">Executive Report</SelectItem>
                        <SelectItem value="audit">Audit Report</SelectItem>
                        <SelectItem value="assessment">Assessment Report</SelectItem>
                        <SelectItem value="compliance">Compliance Report</SelectItem>
                        <SelectItem value="remediation">Remediation Report</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="scheduled-generation" className="text-sm font-medium text-gray-700">
                      Generation Schedule
                    </Label>
                    <Select value={formData.scheduledGeneration} onValueChange={(value) => setFormData(prev => ({ ...prev, scheduledGeneration: value }))}>
                      <SelectTrigger id="scheduled-generation">
                        <SelectValue placeholder="Select schedule" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="on_demand">On Demand</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter report description..."
                    rows={3}
                    className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sections Tab */}
          <TabsContent value="sections">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-slate-900">Report Sections</CardTitle>
              </CardHeader>
              <CardContent>
                <Alert className="mb-6">
                  <Zap className="h-4 w-4" />
                  <AlertDescription>
                    Select the sections to include in your report. Required sections cannot be removed.
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableSections.map((section) => (
                    <div
                      key={section.id}
                      className={`p-4 border rounded-lg transition-all duration-200 ${
                        formData.sections.includes(section.id)
                          ? 'border-purple-300 bg-purple-50'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          checked={formData.sections.includes(section.id)}
                          onCheckedChange={() => handleSectionToggle(section.id)}
                          disabled={section.required}
                          className="mt-1"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            {section.icon}
                            <h4 className="text-sm font-medium text-slate-900">
                              {section.name}
                              {section.required && (
                                <Badge className="ml-2 text-xs bg-blue-600 text-white">Required</Badge>
                              )}
                            </h4>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">{section.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Zap className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">AI-Enhanced Sections</span>
                  </div>
                  <p className="text-sm text-blue-700">
                    All selected sections will be enhanced with DAAKYI AI insights, automated analysis, 
                    and intelligent recommendations based on your compliance data.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customizations Tab */}
          <TabsContent value="customizations">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-slate-900">Report Customizations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900">Branding Options</h4>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Label htmlFor="include-logo" className="text-sm text-gray-700">Include DAAKYI Logo</Label>
                      </div>
                      <Switch
                        id="include-logo"
                        checked={formData.customizations.includeLogo}
                        onCheckedChange={(checked) => 
                          setFormData(prev => ({
                            ...prev,
                            customizations: { ...prev.customizations, includeLogo: checked }
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Label htmlFor="include-signature" className="text-sm text-gray-700">Include Digital Signature</Label>
                      </div>
                      <Switch
                        id="include-signature"
                        checked={formData.customizations.includeSignature}
                        onCheckedChange={(checked) => 
                          setFormData(prev => ({
                            ...prev,
                            customizations: { ...prev.customizations, includeSignature: checked }
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="watermark" className="text-sm font-medium text-gray-700">
                        Document Watermark
                      </Label>
                      <Select 
                        value={formData.customizations.watermark} 
                        onValueChange={(value) => 
                          setFormData(prev => ({
                            ...prev,
                            customizations: { ...prev.customizations, watermark: value }
                          }))
                        }
                      >
                        <SelectTrigger id="watermark">
                          <SelectValue placeholder="Select watermark" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CONFIDENTIAL">CONFIDENTIAL</SelectItem>
                          <SelectItem value="RESTRICTED">RESTRICTED</SelectItem>
                          <SelectItem value="INTERNAL USE">INTERNAL USE</SelectItem>
                          <SelectItem value="DRAFT">DRAFT</SelectItem>
                          <SelectItem value="none">No Watermark</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900">Styling Options</h4>
                    
                    <div className="space-y-2">
                      <Label htmlFor="color-scheme" className="text-sm font-medium text-gray-700">
                        Color Scheme
                      </Label>
                      <Select 
                        value={formData.customizations.colorScheme} 
                        onValueChange={(value) => 
                          setFormData(prev => ({
                            ...prev,
                            customizations: { ...prev.customizations, colorScheme: value }
                          }))
                        }
                      >
                        <SelectTrigger id="color-scheme">
                          <SelectValue placeholder="Select color scheme" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daakyi">DAAKYI Corporate</SelectItem>
                          <SelectItem value="professional">Professional Blue</SelectItem>
                          <SelectItem value="minimal">Minimal Grayscale</SelectItem>
                          <SelectItem value="vibrant">Vibrant Colors</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Export Formats *</Label>
                      <div className="space-y-2">
                        {['PDF', 'DOCX', 'XLSX', 'PowerPoint'].map(format => (
                          <div key={format} className="flex items-center space-x-2">
                            <Checkbox
                              checked={formData.exportFormats.includes(format)}
                              onCheckedChange={() => handleExportFormatToggle(format)}
                            />
                            <Label className="text-sm text-gray-700">{format}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Distribution Tab */}
          <TabsContent value="distribution">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-slate-900">Distribution Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 mb-4">
                    <Label htmlFor="recipient-email" className="text-sm font-medium text-gray-700">
                      Email Recipients
                    </Label>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Input
                      id="recipient-email"
                      type="email"
                      placeholder="Enter email address..."
                      className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleRecipientAdd();
                        }
                      }}
                    />
                    <Button 
                      onClick={handleRecipientAdd}
                      type="button"
                      variant="outline"
                      className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {formData.recipients.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Current Recipients:</Label>
                      <div className="flex flex-wrap gap-2">
                        {formData.recipients.map((email) => (
                          <Badge 
                            key={email} 
                            variant="secondary" 
                            className="flex items-center space-x-1"
                          >
                            <span>{email}</span>
                            <button
                              onClick={() => handleRecipientRemove(email)}
                              className="ml-1 hover:text-red-600"
                              aria-label={`Remove ${email}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Alert className="bg-blue-50 border-blue-200">
                  <Zap className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    <div className="font-semibold mb-1">Automated Distribution</div>
                    Reports will be automatically generated and distributed according to your schedule. 
                    All recipients will receive secure download links via email.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CustomReportBuilder;