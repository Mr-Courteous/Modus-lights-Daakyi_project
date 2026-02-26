import React, { useState, useEffect } from 'react';
import { 
  X, Plus, Calendar, Users, Settings, CheckCircle, AlertCircle, 
  FileText, Target, Clock, Star, Search, Filter
} from 'lucide-react';

const AssessmentModal = ({ isOpen, onClose, mode = 'create', assessmentData = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    template_id: '',
    framework_id: '',
    framework_name: '',
    assessment_type: 'self_assessment',
    business_units: [],
    participants: [],
    reviewers: [],
    due_date: '',
    customize_controls: false,
    selected_controls: [],
    team_assignments: {
      participants: [],
      reviewers: []
    }
  });
  
  const [currentStep, setCurrentStep] = useState(1);
  const [templates, setTemplates] = useState([]);
  const [availableControls, setAvailableControls] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [controlFilter, setControlFilter] = useState('all');

  const totalSteps = 4;

  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && assessmentData) {
        // Populate form with existing assessment data
        setFormData({
          ...assessmentData,
          team_assignments: {
            participants: assessmentData.participants || [],
            reviewers: assessmentData.reviewers || []
          }
        });
      }
      fetchTemplates();
    }
  }, [isOpen, mode, assessmentData]);

  useEffect(() => {
    if (formData.framework_id) {
      fetchFrameworkControls();
    }
  }, [formData.framework_id]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('daakyi_session_id');
      
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL || ''}/api/assessment-templates/templates`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setTemplates(data);
      } else {
        // Fallback to mock templates
        setTemplates(getMockTemplates());
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      setTemplates(getMockTemplates());
    } finally {
      setLoading(false);
    }
  };

  const fetchFrameworkControls = async () => {
    try {
      const token = localStorage.getItem('daakyi_session_id');
      
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL || ''}/api/assessment-templates/frameworks/${formData.framework_id}/controls`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setAvailableControls(data.controls || []);
      } else {
        setAvailableControls(getMockControls());
      }
    } catch (error) {
      console.error('Error fetching controls:', error);
      setAvailableControls(getMockControls());
    }
  };

  const getMockTemplates = () => [
    {
      id: 'template-1',
      name: 'NIST CSF 2.0 Comprehensive Assessment',
      description: 'Complete assessment template covering all NIST Cybersecurity Framework 2.0 categories',
      framework_id: 'nist-csf-v2',
      framework_name: 'NIST CSF 2.0',
      template_type: 'standard',
      complexity_level: 'advanced',
      estimated_duration_hours: 40,
      linked_controls: ['GV.OC-01', 'PR.AC-01', 'PR.DS-01', 'DE.CM-01'],
      usage_count: 24,
      success_rate: 92.3
    },
    {
      id: 'template-2',
      name: 'ISO 27001:2022 Rapid Assessment',
      description: 'Streamlined assessment template for ISO 27001:2022 compliance',
      framework_id: 'iso-27001-2022',
      framework_name: 'ISO 27001:2022',
      template_type: 'regulatory',
      complexity_level: 'intermediate',
      estimated_duration_hours: 20,
      linked_controls: ['A.5.1.1', 'A.8.1.1', 'A.12.1.2'],
      usage_count: 15,
      success_rate: 87.5
    },
    {
      id: 'template-3',
      name: 'SOC 2 Type II Readiness Template',
      description: 'Comprehensive template for SOC 2 Type II audit preparation',
      framework_id: 'soc2-tsc',
      framework_name: 'SOC 2',
      template_type: 'regulatory',
      complexity_level: 'advanced',
      estimated_duration_hours: 35,
      linked_controls: ['CC1.1', 'CC2.1', 'CC6.1'],
      usage_count: 8,
      success_rate: 95.0
    }
  ];

  const getMockControls = () => [
    {
      id: 'PR.AC-01',
      name: 'Identity and Access Management',
      description: 'Identities and credentials are issued, managed, verified, revoked, and audited',
      category: 'Identity & Access Management',
      priority: 'critical',
      complexity_score: 8.5
    },
    {
      id: 'PR.DS-01',
      name: 'Data Security',
      description: 'Data-at-rest is protected',
      category: 'Data Protection',
      priority: 'high',
      complexity_score: 7.2
    },
    {
      id: 'DE.CM-01',
      name: 'Continuous Monitoring',
      description: 'Networks and network services are monitored to find potentially adverse events',
      category: 'Detection & Monitoring',
      priority: 'high',
      complexity_score: 6.8
    }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setFormData(prev => ({
      ...prev,
      template_id: template.id,
      framework_id: template.framework_id,
      framework_name: template.framework_name,
      selected_controls: template.linked_controls || []
    }));
  };

  const handleControlToggle = (controlId) => {
    setFormData(prev => ({
      ...prev,
      selected_controls: prev.selected_controls.includes(controlId)
        ? prev.selected_controls.filter(id => id !== controlId)
        : [...prev.selected_controls, controlId]
    }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('daakyi_session_id');
      
      const endpoint = mode === 'create' 
        ? `/api/assessment-templates/templates/${formData.template_id}/create-assessment`
        : `/api/assessment-engine/assessments/${assessmentData.id}`;
      
      const method = mode === 'create' ? 'POST' : 'PUT';
      
      const requestData = {
        name: formData.name,
        description: formData.description,
        template_id: formData.template_id,
        customize_controls: formData.customize_controls,
        selected_controls: formData.customize_controls ? formData.selected_controls : [],
        team_assignments: formData.team_assignments,
        due_date: formData.due_date ? new Date(formData.due_date).toISOString() : null,
        custom_parameters: {}
      };

      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL || ''}${endpoint}`,
        {
          method,
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestData)
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('Assessment saved successfully:', data);
        onClose();
        // Could trigger a refresh of the parent component here
      } else {
        console.error('Failed to save assessment');
      }
    } catch (error) {
      console.error('Error saving assessment:', error);
    } finally {
      setSaving(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getComplexityColor = (level) => {
    switch (level) {
      case 'advanced': return 'text-purple-600 bg-purple-50';
      case 'intermediate': return 'text-blue-600 bg-blue-50';
      case 'basic': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const filteredControls = availableControls.filter(control => {
    const matchesSearch = control.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         control.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = controlFilter === 'all' || control.priority === controlFilter;
    return matchesSearch && matchesFilter;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {mode === 'create' ? 'Create New Assessment' : 'Edit Assessment'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Step {currentStep} of {totalSteps}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 transition-colors duration-150"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center space-x-4">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200 ${
                  step <= currentStep 
                    ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white' 
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  {step < currentStep ? <CheckCircle className="w-5 h-5" /> : step}
                </div>
                {step < 4 && (
                  <div className={`w-16 h-1 mx-2 rounded transition-all duration-200 ${
                    step < currentStep ? 'bg-purple-600' : 'bg-slate-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm text-slate-600">
            <span>Template Selection</span>
            <span>Basic Details</span>
            <span>Control Configuration</span>
            <span>Team & Timeline</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
          {/* Step 1: Template Selection */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                  Choose Assessment Template
                </h3>
                <p className="text-slate-600 mb-6">
                  Select a pre-configured template to get started quickly with your assessment.
                </p>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="animate-pulse bg-slate-200 rounded-lg h-32"></div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      onClick={() => handleTemplateSelect(template)}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
                        selectedTemplate?.id === template.id
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-slate-900">{template.name}</h4>
                        {selectedTemplate?.id === template.id && (
                          <CheckCircle className="w-5 h-5 text-purple-600" />
                        )}
                      </div>
                      <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                        {template.description}
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full ${getComplexityColor(template.complexity_level)}`}>
                            {template.complexity_level}
                          </span>
                          <span className="text-slate-500">
                            {template.estimated_duration_hours}h
                          </span>
                        </div>
                        <div className="flex items-center space-x-1 text-slate-500">
                          <Star className="w-4 h-4 fill-current text-yellow-400" />
                          <span>{template.success_rate}%</span>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-slate-500">
                        {template.linked_controls?.length || 0} controls • Used {template.usage_count} times
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Basic Details */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                  Assessment Details
                </h3>
                <p className="text-slate-600 mb-6">
                  Provide basic information about your assessment.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Assessment Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Enter assessment name..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Describe the purpose and scope of this assessment..."
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Assessment Type
                  </label>
                  <select
                    value={formData.assessment_type}
                    onChange={(e) => handleInputChange('assessment_type', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="self_assessment">Self Assessment</option>
                    <option value="external_audit">External Audit</option>
                    <option value="compliance_check">Compliance Check</option>
                    <option value="internal_review">Internal Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Framework
                  </label>
                  <input
                    type="text"
                    value={formData.framework_name}
                    disabled
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-600"
                  />
                </div>
              </div>

              {selectedTemplate && (
                <div className="bg-slate-50 rounded-lg p-4">
                  <h4 className="font-medium text-slate-900 mb-2">Template Overview</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-slate-600">Controls:</span>
                      <div className="font-medium">{selectedTemplate.linked_controls?.length || 0}</div>
                    </div>
                    <div>
                      <span className="text-slate-600">Duration:</span>
                      <div className="font-medium">{selectedTemplate.estimated_duration_hours}h</div>
                    </div>
                    <div>
                      <span className="text-slate-600">Success Rate:</span>
                      <div className="font-medium">{selectedTemplate.success_rate}%</div>
                    </div>
                    <div>
                      <span className="text-slate-600">Complexity:</span>
                      <div className="font-medium capitalize">{selectedTemplate.complexity_level}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Control Configuration */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  Control Configuration
                </h3>
                <p className="text-slate-600 mb-4">
                  Configure which controls to include in your assessment.
                </p>
                
                <div className="flex items-center space-x-4 mb-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.customize_controls}
                      onChange={(e) => handleInputChange('customize_controls', e.target.checked)}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300 rounded"
                    />
                    <span className="ml-2 text-sm text-slate-700">
                      Customize control selection
                    </span>
                  </label>
                </div>
              </div>

              {formData.customize_controls ? (
                <div className="space-y-4">
                  {/* Search and Filter */}
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search controls..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="relative">
                        <Filter className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <select
                          value={controlFilter}
                          onChange={(e) => setControlFilter(e.target.value)}
                          className="pl-10 pr-8 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none bg-white"
                        >
                          <option value="all">All Priorities</option>
                          <option value="critical">Critical</option>
                          <option value="high">High</option>
                          <option value="medium">Medium</option>
                          <option value="low">Low</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Controls List */}
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {filteredControls.map((control) => (
                      <div
                        key={control.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-all duration-150 ${
                          formData.selected_controls.includes(control.id)
                            ? 'border-purple-300 bg-purple-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                        onClick={() => handleControlToggle(control.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium text-slate-900">{control.id}</span>
                              <span className={`px-2 py-1 text-xs rounded-full border ${getPriorityColor(control.priority)}`}>
                                {control.priority}
                              </span>
                            </div>
                            <h4 className="font-medium text-slate-800 mb-1">{control.name}</h4>
                            <p className="text-sm text-slate-600 line-clamp-2">{control.description}</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={formData.selected_controls.includes(control.id)}
                            onChange={() => handleControlToggle(control.id)}
                            className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300 rounded ml-3"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="text-sm text-slate-600">
                    {formData.selected_controls.length} of {filteredControls.length} controls selected
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Target className="w-5 h-5 text-purple-600" />
                    <span className="font-medium text-slate-900">Using Template Defaults</span>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">
                    This assessment will include all {selectedTemplate?.linked_controls?.length || 0} controls 
                    from the selected template.
                  </p>
                  {selectedTemplate?.linked_controls && (
                    <div className="flex flex-wrap gap-2">
                      {selectedTemplate.linked_controls.slice(0, 6).map((controlId) => (
                        <span
                          key={controlId}
                          className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-md"
                        >
                          {controlId}
                        </span>
                      ))}
                      {selectedTemplate.linked_controls.length > 6 && (
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">
                          +{selectedTemplate.linked_controls.length - 6} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 4: Team & Timeline */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                  Team Assignment & Timeline
                </h3>
                <p className="text-slate-600 mb-6">
                  Assign team members and set the assessment timeline.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Due Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="date"
                      value={formData.due_date}
                      onChange={(e) => handleInputChange('due_date', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Estimated Duration
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={`${selectedTemplate?.estimated_duration_hours || 0} hours`}
                      disabled
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-600"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Participants
                  </label>
                  <div className="flex items-center space-x-2 mb-2">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-600">
                      Add team members who will participate in the assessment
                    </span>
                  </div>
                  <textarea
                    placeholder="Enter participant email addresses, separated by commas..."
                    value={formData.team_assignments.participants.join(', ')}
                    onChange={(e) => handleInputChange('team_assignments', {
                      ...formData.team_assignments,
                      participants: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                    })}
                    rows={2}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Reviewers
                  </label>
                  <div className="flex items-center space-x-2 mb-2">
                    <CheckCircle className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-600">
                      Add reviewers who will validate the assessment results
                    </span>
                  </div>
                  <textarea
                    placeholder="Enter reviewer email addresses, separated by commas..."
                    value={formData.team_assignments.reviewers.join(', ')}
                    onChange={(e) => handleInputChange('team_assignments', {
                      ...formData.team_assignments,
                      reviewers: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                    })}
                    rows={2}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-100">
                <h4 className="font-medium text-slate-900 mb-3">Assessment Summary</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-600">Name:</span>
                    <div className="font-medium">{formData.name || 'Untitled Assessment'}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">Framework:</span>
                    <div className="font-medium">{formData.framework_name}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">Controls:</span>
                    <div className="font-medium">
                      {formData.customize_controls 
                        ? formData.selected_controls.length 
                        : selectedTemplate?.linked_controls?.length || 0
                      }
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-600">Team Size:</span>
                    <div className="font-medium">
                      {formData.team_assignments.participants.length + formData.team_assignments.reviewers.length}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-slate-200 bg-slate-50">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
          >
            Previous
          </button>
          
          <div className="flex space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors duration-150"
            >
              Cancel
            </button>
            
            {currentStep < totalSteps ? (
              <button
                onClick={handleNext}
                disabled={
                  (currentStep === 1 && !selectedTemplate) ||
                  (currentStep === 2 && !formData.name.trim())
                }
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={saving || !formData.name.trim()}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {saving ? 'Creating...' : `${mode === 'create' ? 'Create' : 'Update'} Assessment`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentModal;