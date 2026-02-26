import React, { useState, useEffect } from 'react';
import { Edit, Save, ArrowRight, CheckCircle, AlertCircle, HelpCircle } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { analystAPI } from '../../services/api';
import { useToast } from '../../hooks/use-toast';

const MapAssess = () => {
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Step definitions for the form wizard
  const steps = [
    { id: 1, title: 'Organization Info', description: 'Basic organization details' },
    { id: 2, title: 'Control Assessment', description: 'Current security controls' },
    { id: 3, title: 'Risk Assessment', description: 'Identify and assess risks' },
    { id: 4, title: 'Compliance Goals', description: 'Set compliance targets' }
  ];

  // State declarations
  const [currentStep, setCurrentStep] = useState(1);
  const [engagementId, setEngagementId] = useState(null);
  const [selectedEngagementId, setSelectedEngagementId] = useState(null);
  const [selectedEngagementName, setSelectedEngagementName] = useState('');
  const [orgInfo, setOrgInfo] = useState({ name: '', industry: '', employeeCount: '', geographicPresence: '', dataTypes: [] });
  const [controlStatuses, setControlStatuses] = useState({});
  const [controls, setControls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [engagements, setEngagements] = useState([]);
  const [assignedEngagements, setAssignedEngagements] = useState([]);

  // On mount: fetch assigned engagements from the analyst dashboard
  useEffect(() => {
    const fetchEngagements = async () => {
      try {
        const response = await analystAPI.getDashboard();
        const assigned = response.data?.assigned_engagements || [];
        setAssignedEngagements(assigned);
        setEngagements(assigned);

        // If engagement ID was passed via URL params or localStorage, pre-select it
        const urlEngagementId = params.engagementId;
        const storedEngagementId = localStorage.getItem('currentEngagementId');
        const preselected = urlEngagementId || storedEngagementId;

        if (preselected) {
          setEngagementId(urlEngagementId || null);
          setSelectedEngagementId(preselected);
          const found = assigned.find(e => e.id === preselected);
          setSelectedEngagementName(found ? found.name : '');
        }
      } catch (error) {
        console.error("Failed to fetch assigned engagements:", error);
        toast({
          title: "Error",
          description: "Failed to load your assigned engagements.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    fetchEngagements();
  }, [params.engagementId, toast]);

  // Fetch controls for the selected engagement
  useEffect(() => {
    const fetchControls = async () => {
      const effectiveEngagementId = engagementId || selectedEngagementId;
      if (effectiveEngagementId) {
        try {
          const response = await analystAPI.getEngagementControls(effectiveEngagementId);
          setControls(response.data.controls || []);
          // Set engagement name for display
          const found = engagements.find(e => e.id === effectiveEngagementId);
          setSelectedEngagementName(found ? found.name : '');
          // Initialize control statuses
          const initialStatuses = {};
          (response.data.controls || []).forEach(control => {
            initialStatuses[control.control_id] = {
              status: 'not_implemented',
              description: ''
            };
          });
          setControlStatuses(initialStatuses);
        } catch (error) {
          console.error("Failed to fetch engagement data:", error);
          toast({
            title: "Error",
            description: "Failed to load engagement data. Please try again.",
            variant: "destructive"
          });
        } finally {
          setLoading(false);
        }
      }
    };
    fetchControls();
  }, [engagementId, selectedEngagementId, location.pathname, navigate, toast]);

  // Helper to update orgInfo fields
  const handleOrgInfoChange = (field, value) => {
    setOrgInfo(prev => ({ ...prev, [field]: value }));
  };

  // Toggle data types in orgInfo.dataTypes
  const handleDataTypeToggle = (type) => {
    setOrgInfo(prev => {
      const currentTypes = prev.dataTypes || [];
      if (currentTypes.includes(type)) {
        return { ...prev, dataTypes: currentTypes.filter(t => t !== type) };
      }
      return { ...prev, dataTypes: [...currentTypes, type] };
    });
  };

  const handleControlStatusChange = (controlId, status) => {
    setControlStatuses(prev => ({
      ...prev,
      [controlId]: {
        ...prev[controlId],
        status: status
      }
    }));
  };

  const handleSubmit = async () => {
    // Get the engagement ID from multiple sources
    const finalEngagementId = engagementId || selectedEngagementId || localStorage.getItem('currentEngagementId');

    if (!finalEngagementId) {
      console.error('No engagement ID available for submission');
      toast({
        title: "Error",
        description: "Please select an engagement before submitting.",
        variant: "destructive"
      });
      return;
    }

    // Check if at least organization info is filled
    if (!orgInfo.name || !orgInfo.industry || !orgInfo.employeeCount) {
      toast({
        title: "Validation Error",
        description: "Please complete the Organization Info step before submitting.",
        variant: "destructive"
      });
      return;
    }

    setSubmitting(true);
    try {
      const timestamp = new Date().toISOString();

      const promises = Object.entries(controlStatuses).map(async ([controlId, statusData]) => {
        if (!statusData || !statusData.status) return null;

        const payload = {
          control_id: String(controlId),
          implementation_status: String(statusData.status),
          implementation_description: statusData.description || `Assessment submitted at ${timestamp}`,
          current_controls_in_place: statusData.current_controls_in_place || [],
          identified_gaps: statusData.status === 'not_implemented' ? ["gap_identified"] : [],
          risk_assessment: statusData.risk_assessment || "medium",
          business_impact_if_failed: statusData.business_impact_if_failed || "Potential compliance violation",
          status: "submitted",
          submitted_at: timestamp
        };

        // Send to backend: POST /api/mvp1/analyst/engagements/{id}/intake-form
        // Backend expects JSON body: { "form_data": { ...payload } }
        return analystAPI.submitIntakeForm(finalEngagementId, { form_data: payload }, { useIntakeFormEndpoint: true });
      });

      const results = await Promise.all(promises.filter(p => p !== null));

      toast({
        title: "Success",
        description: "Assessment submitted successfully!",
        variant: "default"
      });

      // Clear localStorage after successful submission
      localStorage.removeItem('currentEngagementId');
      localStorage.removeItem('mapAssess_orgInfo');

      // Navigate or reset
      // navigate('/dashboard'); 

    } catch (error) {
      console.error("Submission error:", error);
      toast({
        title: "Submission Failed",
        description: error.response?.data?.detail || "There was an error submitting your assessment.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading assessment data...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                  Phase 1: Map Assess
                </Badge>
                <Badge className="bg-green-100 text-green-800 border-green-200">
                  Current State Form
                </Badge>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Current State Assessment Form
              </h1>
              <p className="text-lg text-gray-600">
                Complete this form to map your organization's current compliance state
              </p>
              {(engagementId || selectedEngagementId) && (
                <p className="text-xs text-green-600 mt-2">
                  ✓ Engagement: <span className="font-mono font-semibold">{selectedEngagementName || engagementId || selectedEngagementId}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-2 text-blue-600 underline text-xs px-2 py-0"
                    onClick={() => {
                      setSelectedEngagementId(null);
                      setSelectedEngagementName('');
                      localStorage.removeItem('currentEngagementId');
                    }}
                  >
                    Change
                  </Button>
                </p>
              )}
              {!engagementId && !selectedEngagementId && (
                <p className="text-xs text-orange-600 mt-2">
                  ℹ️ Select an engagement below to begin the assessment.
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Step {currentStep} of {steps.length}</p>
              <div className="w-32 h-2 bg-gray-200 rounded-full mt-1">
                <div
                  className="h-2 bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${(currentStep / steps.length) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Workflow Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm border">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center space-x-3 ${currentStep >= step.id ? 'text-blue-600' : 'text-gray-400'
                  }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep > step.id
                    ? 'bg-green-100 text-green-600'
                    : currentStep === step.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-400'
                    }`}>
                    {currentStep > step.id ? <CheckCircle className="h-5 w-5" /> : step.id}
                  </div>
                  <div className="hidden md:block">
                    <p className="font-medium">{step.title}</p>
                    <p className="text-xs">{step.description}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <ArrowRight className="h-4 w-4 text-gray-400 mx-4" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Engagement Selector - Show if no engagement selected */}
        {!engagementId && !selectedEngagementId && assignedEngagements.length > 0 && (
          <Card className="mb-8 border-2 border-blue-300 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-blue-600" />
                <span>Select an Engagement</span>
              </CardTitle>
              <CardDescription>
                Choose which engagement you want to complete the assessment for
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {assignedEngagements.map((engagement) => (
                  <button
                    key={engagement.id}
                    onClick={() => {
                      setSelectedEngagementId(engagement.id);
                      setSelectedEngagementName(engagement.name);
                      localStorage.setItem('currentEngagementId', engagement.id);
                    }}
                    className="w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-white transition-all duration-200 group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 group-hover:text-blue-600">{engagement.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{engagement.client_name}</p>
                        <p className="text-xs text-gray-500 mt-2">Framework: {engagement.framework}</p>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800 border-blue-200 whitespace-nowrap ml-4">
                        {engagement.status}
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Show message if no engagements assigned */}
        {!engagementId && !selectedEngagementId && assignedEngagements.length === 0 && !loading && (
          <Card className="mb-8 border-2 border-yellow-300 bg-yellow-50">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-yellow-900">No engagements assigned</p>
                  <p className="text-sm text-yellow-800 mt-1">
                    You don't have any engagements assigned yet. Contact your administrator to get started.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Form Content - Only show if engagement is selected */}
        {(engagementId || selectedEngagementId) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Edit className="h-5 w-5 text-blue-600" />
                    <span>{steps[currentStep - 1]?.title}</span>
                  </CardTitle>
                  <CardDescription>
                    {steps[currentStep - 1]?.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {currentStep === 1 && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Organization Name *
                          </label>
                          <input
                            type="text"
                            value={orgInfo.name}
                            onChange={(e) => handleOrgInfoChange('name', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter organization name"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Industry *
                          </label>
                          <select
                            value={orgInfo.industry}
                            onChange={(e) => handleOrgInfoChange('industry', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                            <option value="">Select industry</option>
                            <option value="financial">Financial Services</option>
                            <option value="healthcare">Healthcare</option>
                            <option value="technology">Technology</option>
                            <option value="retail">Retail</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Employee Count *
                          </label>
                          <select
                            value={orgInfo.employeeCount}
                            onChange={(e) => handleOrgInfoChange('employeeCount', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                            <option value="">Select range</option>
                            <option value="1-50">1-50 employees</option>
                            <option value="51-200">51-200 employees</option>
                            <option value="201-1000">201-1000 employees</option>
                            <option value="1000+">1000+ employees</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Geographic Presence *
                          </label>
                          <select
                            value={orgInfo.geographicPresence}
                            onChange={(e) => handleOrgInfoChange('geographicPresence', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                            <option value="">Select presence</option>
                            <option value="local">Local</option>
                            <option value="national">National</option>
                            <option value="international">International</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Data Types Processed
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {['Personal Data', 'Financial Data', 'Health Records', 'Payment Card Data', 'Intellectual Property', 'Other Sensitive Data'].map((type) => (
                            <label key={type} className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                className="rounded"
                                checked={(orgInfo.dataTypes || []).includes(type)}
                                onChange={() => handleDataTypeToggle(type)}
                              />
                              <span className="text-sm text-gray-700">{type}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="space-y-6">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h3 className="font-medium text-blue-900 mb-2">Current Security Controls</h3>
                        <p className="text-sm text-blue-700">
                          Please indicate which security controls are currently implemented in your organization.
                        </p>
                      </div>

                      {controls.length === 0 ? (
                        <div className="text-center p-6 text-gray-500">
                          No controls loaded for this engagement. Please check if controls are generated.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* We could group these by category if the backend provides category info. For now, flat list or simple grouping if possible. 
                            The sample code had static categories. backend 'controls' have 'control_category' field.
                        */}
                          {/* Dynamically grouping controls by category */}
                          {Object.entries(
                            controls.reduce((acc, control) => {
                              const category = control.control_category || 'General';
                              if (!acc[category]) acc[category] = [];
                              acc[category].push(control);
                              return acc;
                            }, {})
                          ).map(([category, categoryControls], index) => (
                            <div key={index} className="border border-gray-200 rounded-lg p-4">
                              <h4 className="font-medium text-gray-900 mb-3">{category}</h4>
                              <div className="space-y-2">
                                {categoryControls.map((control) => (
                                  <label key={control.control_id} className="flex items-center justify-between">
                                    <span className="text-sm text-gray-700" title={control.control_description}>{control.control_name}</span>
                                    <div className="flex items-center space-x-2">
                                      <select
                                        className="text-xs border border-gray-300 rounded px-2 py-1"
                                        value={controlStatuses[control.control_id]?.status || 'not_implemented'}
                                        onChange={(e) => handleControlStatusChange(control.control_id, e.target.value)}
                                      >
                                        <option value="not_implemented">Not Implemented</option>
                                        <option value="partially_implemented">Partially Implemented</option>
                                        <option value="fully_implemented">Fully Implemented</option>
                                      </select>
                                    </div>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Steps 3 and 4 could be implemented similarly or kept as placeholders for now */}
                  {currentStep === 3 && (
                    <div className="p-4 text-center text-gray-600">
                      Risk Assessment View (Placeholder)
                    </div>
                  )}
                  {currentStep === 4 && (
                    <div className="p-4 text-center text-gray-600">
                      Compliance Goals View (Placeholder)
                    </div>
                  )}

                  {/* Form Navigation */}
                  <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                    <Button
                      variant="outline"
                      disabled={currentStep === 1}
                      onClick={() => setCurrentStep(currentStep - 1)}
                    >
                      Previous Step
                    </Button>

                    {currentStep < steps.length ? (
                      <Button
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={() => setCurrentStep(currentStep + 1)}
                      >
                        Next Step
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    ) : (
                      <Button
                        className="bg-green-600 hover:bg-green-700 text-white"
                        onClick={handleSubmit}
                        disabled={submitting}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {submitting ? 'Submitting...' : 'Complete Assessment'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Assessment Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {steps.map((step) => (
                      <div key={step.id} className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${currentStep > step.id
                          ? 'bg-green-500'
                          : currentStep === step.id
                            ? 'bg-blue-500'
                            : 'bg-gray-300'
                          }`}></div>
                        <span className={`text-sm ${currentStep >= step.id ? 'text-gray-900' : 'text-gray-500'
                          }`}>
                          {step.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <HelpCircle className="h-4 w-4" />
                    <span>Assessment Tips</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm text-gray-600">
                    <p>• Be as accurate as possible when describing your current state</p>
                    <p>• Don't worry if you don't have all controls implemented</p>
                    <p>• You can save and return to complete later</p>
                    <p>• Contact support if you need help with any section</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapAssess;