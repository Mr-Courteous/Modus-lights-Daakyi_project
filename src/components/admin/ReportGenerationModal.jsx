import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Zap, 
  Calendar, 
  Settings, 
  Download,
  X,
  Upload,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import DaakyiButton from '../ui/DaakyiButton';
import { useAuth } from '../../context/AuthContext';

/**
 * Report Generation Modal
 * Modal interface for creating new Tokuro AI-powered reports
 * 
 * Features:
 * - Report type selection
 * - Format selection (PDF, PPTX, DOCX, XLSX)
 * - Tokuro AI configuration
 * - Assessment selection
 * - Custom branding options
 * - Template selection
 */

const ReportGenerationModal = ({ isOpen, onClose, onSubmit }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    report_type: 'assessment_summary',
    report_format: 'pdf',
    assessment_id: '',
    template_id: 'default_basic',
    include_tokuro_ai: true,
    include_executive_summary: true,
    include_remediation_plan: false,
    custom_branding: {}
  });

  const [assessments, setAssessments] = useState([]);
  const [templates, setTemplates] = useState([]);

  // Mock data for development
  const mockAssessments = [
    { id: '1', title: 'Q4 2024 NIST CSF Assessment', framework: 'NIST CSF 2.0', status: 'Completed' },
    { id: '2', title: 'ISO 27001 Compliance Review', framework: 'ISO 27001', status: 'In Progress' },
    { id: '3', title: 'SOC 2 Type II Assessment', framework: 'SOC 2', status: 'Completed' },
    { id: '4', title: 'GDPR Compliance Assessment', framework: 'GDPR', status: 'Under Review' }
  ];

  const mockTemplates = [
    { 
      id: 'default_basic', 
      name: 'Basic Assessment Report', 
      description: 'Standard assessment report with key findings',
      report_type: 'assessment_summary',
      supported_formats: ['pdf', 'pptx', 'docx']
    },
    { 
      id: 'default_executive', 
      name: 'Executive Summary', 
      description: 'High-level executive presentation',
      report_type: 'executive_summary',
      supported_formats: ['pptx', 'pdf']
    },
    { 
      id: 'tokuro_ai_insights', 
      name: 'Tokuro AI Insights Report', 
      description: 'AI-powered compliance analysis and recommendations',
      report_type: 'tokuro_ai_insights',
      supported_formats: ['pdf', 'pptx', 'docx', 'xlsx']
    },
    { 
      id: 'framework_analysis', 
      name: 'Framework Analysis', 
      description: 'Detailed framework compliance analysis',
      report_type: 'framework_analysis',
      supported_formats: ['xlsx', 'pdf', 'docx']
    }
  ];

  const reportTypes = [
    { value: 'assessment_summary', label: 'Assessment Summary', description: 'Comprehensive assessment overview with findings and recommendations' },
    { value: 'executive_summary', label: 'Executive Summary', description: 'High-level overview for leadership and stakeholders' },
    { value: 'compliance_report', label: 'Compliance Report', description: 'Detailed compliance status and gap analysis' },
    { value: 'framework_analysis', label: 'Framework Analysis', description: 'In-depth analysis of framework implementation' },
    { value: 'tokuro_ai_insights', label: 'Tokuro AI Insights', description: 'AI-powered insights and intelligent recommendations' },
    { value: 'board_presentation', label: 'Board Presentation', description: 'Board-ready presentation slides' },
    { value: 'remediation_plan', label: 'Remediation Plan', description: 'Action plan for addressing compliance gaps' }
  ];

  const reportFormats = [
    { value: 'pdf', label: 'PDF', description: 'Portable document format - ideal for sharing and printing', icon: '📄' },
    { value: 'pptx', label: 'PowerPoint', description: 'Presentation format - perfect for meetings and boards', icon: '📊' },
    { value: 'docx', label: 'Word', description: 'Document format - easy to edit and collaborate', icon: '📝' },
    { value: 'xlsx', label: 'Excel', description: 'Spreadsheet format - great for data analysis', icon: '📈' }
  ];

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setAssessments(mockAssessments);
      setTemplates(mockTemplates);
    }
  }, [isOpen]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Validate form
      if (!formData.name.trim()) {
        throw new Error('Report name is required');
      }
      
      if (!formData.assessment_id && formData.report_type !== 'tokuro_ai_insights') {
        throw new Error('Assessment selection is required for this report type');
      }

      // Submit form
      await onSubmit(formData);
      
      // Reset form and close modal
      setFormData({
        name: '',
        description: '',
        report_type: 'assessment_summary',
        report_format: 'pdf',
        assessment_id: '',
        template_id: 'default_basic',
        include_tokuro_ai: true,
        include_executive_summary: true,
        include_remediation_plan: false,
        custom_branding: {}
      });
      onClose();
      
    } catch (error) {
      console.error('Report generation failed:', error);
      alert(error.message || 'Failed to start report generation');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTemplates = () => {
    return templates.filter(template => 
      template.report_type === formData.report_type ||
      template.report_type === 'universal'
    );
  };

  const getSelectedTemplate = () => {
    return templates.find(t => t.id === formData.template_id) || templates[0];
  };

  const isFormatSupported = (format) => {
    const template = getSelectedTemplate();
    return template?.supported_formats?.includes(format) ?? true;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Generate New Report
            </CardTitle>
            <div className="flex items-center mt-2">
              <Badge 
                className="flex items-center"
                style={{ backgroundColor: 'var(--daakyi-primary)', color: 'white' }}
              >
                <Zap className="w-3 h-3 mr-1" />
                Powered by Tokuro AI
              </Badge>
              <div className="ml-4 text-sm" style={{ color: 'var(--daakyi-text-muted)' }}>
                Step {step} of 3
              </div>
            </div>
          </div>
          <DaakyiButton variant="ghost" onClick={onClose}>
            <X className="w-5 h-5" />
          </DaakyiButton>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step 1: Report Configuration */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--daakyi-text)' }}>
                  Report Configuration
                </h3>
                
                {/* Report Name */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>
                    Report Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="e.g., Q4 2024 Compliance Summary"
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    style={{ borderColor: 'var(--daakyi-border)' }}
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Brief description of the report purpose and scope"
                    rows={3}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    style={{ borderColor: 'var(--daakyi-border)' }}
                  />
                </div>

                {/* Report Type */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>
                    Report Type *
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {reportTypes.map((type) => (
                      <div
                        key={type.value}
                        onClick={() => handleInputChange('report_type', type.value)}
                        className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                          formData.report_type === type.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="font-medium" style={{ color: 'var(--daakyi-text)' }}>
                          {type.label}
                        </div>
                        <div className="text-xs mt-1" style={{ color: 'var(--daakyi-text-muted)' }}>
                          {type.description}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Format and Assessment Selection */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--daakyi-text)' }}>
                  Format & Data Source
                </h3>

                {/* Report Format */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>
                    Export Format *
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {reportFormats.map((format) => (
                      <div
                        key={format.value}
                        onClick={() => isFormatSupported(format.value) && handleInputChange('report_format', format.value)}
                        className={`p-3 border-2 rounded-lg cursor-pointer transition-all text-center ${
                          formData.report_format === format.value
                            ? 'border-blue-500 bg-blue-50'
                            : isFormatSupported(format.value)
                            ? 'border-gray-200 hover:border-blue-300'
                            : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-50'
                        }`}
                      >
                        <div className="text-2xl mb-1">{format.icon}</div>
                        <div className="font-medium text-sm" style={{ color: 'var(--daakyi-text)' }}>
                          {format.label}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--daakyi-text-muted)' }}>
                          {format.description}
                        </div>
                        {!isFormatSupported(format.value) && (
                          <div className="text-xs text-red-500 mt-1">
                            Not supported by selected template
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Assessment Selection */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>
                    Assessment Source {formData.report_type !== 'tokuro_ai_insights' && '*'}
                  </label>
                  <select
                    value={formData.assessment_id}
                    onChange={(e) => handleInputChange('assessment_id', e.target.value)}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    style={{ borderColor: 'var(--daakyi-border)' }}
                  >
                    <option value="">
                      {formData.report_type === 'tokuro_ai_insights' 
                        ? 'Organization-wide analysis (no specific assessment)' 
                        : 'Select an assessment...'
                      }
                    </option>
                    {assessments.map((assessment) => (
                      <option key={assessment.id} value={assessment.id}>
                        {assessment.title} ({assessment.framework}) - {assessment.status}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Template Selection */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>
                    Report Template *
                  </label>
                  <div className="space-y-2">
                    {getFilteredTemplates().map((template) => (
                      <div
                        key={template.id}
                        onClick={() => handleInputChange('template_id', template.id)}
                        className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                          formData.template_id === template.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-medium" style={{ color: 'var(--daakyi-text)' }}>
                              {template.name}
                            </div>
                            <div className="text-sm mt-1" style={{ color: 'var(--daakyi-text-muted)' }}>
                              {template.description}
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {template.supported_formats.map(format => (
                              <Badge key={format} variant="outline" className="text-xs">
                                {format.toUpperCase()}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Advanced Options */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--daakyi-text)' }}>
                  Advanced Options
                </h3>

                {/* Tokuro AI Configuration */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 rounded-lg bg-blue-50 border border-blue-200">
                    <div>
                      <input
                        type="checkbox"
                        id="include_tokuro_ai"
                        checked={formData.include_tokuro_ai}
                        onChange={(e) => handleInputChange('include_tokuro_ai', e.target.checked)}
                        className="w-4 h-4 text-blue-600"
                      />
                    </div>
                    <div className="flex-1">
                      <label htmlFor="include_tokuro_ai" className="flex items-center font-medium cursor-pointer">
                        <Zap className="w-4 h-4 mr-2" style={{ color: 'var(--daakyi-primary)' }} />
                        Enable Tokuro AI Analysis
                      </label>
                      <p className="text-sm text-blue-700 mt-1">
                        Include AI-powered insights, confidence scoring, and intelligent recommendations
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="include_executive_summary"
                      checked={formData.include_executive_summary}
                      onChange={(e) => handleInputChange('include_executive_summary', e.target.checked)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <label htmlFor="include_executive_summary" className="font-medium cursor-pointer">
                      Include Executive Summary
                    </label>
                  </div>

                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="include_remediation_plan"
                      checked={formData.include_remediation_plan}
                      onChange={(e) => handleInputChange('include_remediation_plan', e.target.checked)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <label htmlFor="include_remediation_plan" className="font-medium cursor-pointer">
                      Include Remediation Plan
                    </label>
                  </div>
                </div>

                {/* Report Preview */}
                <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--daakyi-background-alt)' }}>
                  <h4 className="font-medium mb-3" style={{ color: 'var(--daakyi-text)' }}>
                    Report Preview
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--daakyi-text-secondary)' }}>Name:</span>
                      <span style={{ color: 'var(--daakyi-text)' }}>{formData.name || 'Untitled Report'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--daakyi-text-secondary)' }}>Type:</span>
                      <span style={{ color: 'var(--daakyi-text)' }}>
                        {reportTypes.find(t => t.value === formData.report_type)?.label}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--daakyi-text-secondary)' }}>Format:</span>
                      <span style={{ color: 'var(--daakyi-text)' }}>
                        {reportFormats.find(f => f.value === formData.report_format)?.label}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--daakyi-text-secondary)' }}>Assessment:</span>
                      <span style={{ color: 'var(--daakyi-text)' }}>
                        {formData.assessment_id 
                          ? assessments.find(a => a.id === formData.assessment_id)?.title
                          : 'Organization-wide'
                        }
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span style={{ color: 'var(--daakyi-text-secondary)' }}>Tokuro AI:</span>
                      <span className="flex items-center" style={{ color: 'var(--daakyi-text)' }}>
                        {formData.include_tokuro_ai ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-1" style={{ color: 'var(--daakyi-success)' }} />
                            Enabled
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4 mr-1" style={{ color: 'var(--daakyi-accent)' }} />
                            Disabled
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6 border-t" style={{ borderColor: 'var(--daakyi-border)' }}>
            <div>
              {step > 1 && (
                <DaakyiButton variant="ghost" onClick={handlePrevious}>
                  Previous
                </DaakyiButton>
              )}
            </div>
            
            <div className="flex space-x-2">
              <DaakyiButton variant="ghost" onClick={onClose}>
                Cancel
              </DaakyiButton>
              
              {step < 3 ? (
                <DaakyiButton variant="primary" onClick={handleNext}>
                  Next
                </DaakyiButton>
              ) : (
                <DaakyiButton 
                  variant="primary" 
                  onClick={handleSubmit} 
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Generate Report
                    </>
                  )}
                </DaakyiButton>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportGenerationModal;