import React, { useState, useEffect } from 'react';
import { Edit, Save, ArrowRight, CheckCircle, AlertCircle, HelpCircle, AlertTriangle, MessageSquare } from 'lucide-react';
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
  const [isContextSyncing, setIsContextSyncing] = useState(false);
  const [engagementProgress, setEngagementProgress] = useState(null);
  // Auditor review state — populated when status is 'requires_revision'
  const [auditorReview, setAuditorReview] = useState(null);

  // States for 'Engine' and Pre-loading (used for single control assessment)
  const [formData, setFormData] = useState({ status: 'not_implemented', description: '', current_controls_in_place: [], identified_gaps: [] });
  const [riskData, setRiskData] = useState({ likelihood: 50, impact: 50, risk_assessment: 'medium', business_impact_if_failed: 'Potential violation' });
  const [complianceGoals, setComplianceGoals] = useState({ target_level: 'Managed' });

  // 1. Fetch assigned engagements on mount
  useEffect(() => {
    const fetchEngagements = async () => {
      try {
        const response = await analystAPI.getDashboard();
        const assigned = response.data?.assigned_engagements || [];
        setAssignedEngagements(assigned);
        setEngagements(assigned);

        // Pre-select based on URL or localStorage
        const urlEngagementId = params.engagement_id || params.engagementId;
        const storedEngagementId = localStorage.getItem('currentEngagementId');
        const preselected = urlEngagementId || storedEngagementId;

        if (preselected) {
          setEngagementId(preselected);
          setSelectedEngagementId(preselected);
          const found = assigned.find(e => e.id === preselected);
          setSelectedEngagementName(found ? found.name : '');
        }
      } catch (error) {
        console.error("Failed to fetch assigned engagements:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEngagements();
  }, [params.engagement_id, params.engagementId]);

  // 2. Pre-load data for specific requirement (params.id) if present
  useEffect(() => {
    const preload = async () => {
      if (!params.id) return;
      try {
        setLoading(true);
        // Step 2 & 4: Control health
        const controlRes = await analystAPI.getControlHealth(params.id);
        const controlDetail = controlRes?.data?.control_detail || {};
        const frameworkStatus = controlDetail.status || 'not_implemented';

        setFormData({
          status: frameworkStatus,
          description: controlDetail.description || '',
          current_controls_in_place: controlDetail.current_controls_in_place || [],
          identified_gaps: controlDetail.identified_gaps || []
        });
        setComplianceGoals({ target_level: controlDetail.target_level || 'Managed' });

        // Step 3: Risk scores
        const riskRes = await analystAPI.getRiskScores(params.id);
        const risk = riskRes?.data?.risk_score || {};
        setRiskData({
          likelihood: risk.likelihood_score || 50,
          impact: risk.impact_score || 50,
          risk_assessment: risk.risk_level || 'medium',
          business_impact_if_failed: risk.business_impact_if_failed || 'Potential violation'
        });
      } catch (error) {
        console.error("Preload error:", error);
      } finally {
        setLoading(false);
      }
    };
    preload();
  }, [params.id]);

  // 2b. Fetch auditor review when we have both an engagement and a control (params.id)
  useEffect(() => {
    const fetchAuditorReview = async () => {
      const effEngagementId = engagementId || selectedEngagementId;
      if (!params.id || !effEngagementId) return;
      try {
        const res = await analystAPI.getIntakeForm(effEngagementId, params.id);
        const review = res?.data?.auditor_review;
        if (review && review.status === 'requires_revision' && review.auditor_comments) {
          setAuditorReview(review);
        } else {
          setAuditorReview(null);
        }
      } catch (err) {
        console.warn('[MapAssess] Could not fetch auditor review:', err);
      }
    };
    fetchAuditorReview();
  }, [params.id, engagementId, selectedEngagementId]);

  // 3. Unified Fetching Logic for bulk assessment context sync
  const fetchInitialContext = async (effEngagementId, controlList) => {
    setIsContextSyncing(true);
    try {
      const progressRes = await analystAPI.getEngagementProgress(effEngagementId);
      setEngagementProgress(progressRes.data);

      const initialStatuses = {};
      const syncPromises = controlList.map(async (control) => {
        const cId = control.control_id;
        try {
          const [healthRes, riskRes] = await Promise.all([
            analystAPI.getControlHealth(cId).catch(() => null),
            analystAPI.getRiskScores(cId).catch(() => null)
          ]);

          const healthData = healthRes?.data?.control_detail || {};
          const riskDataRes = riskRes?.data?.risk_score || {};

          initialStatuses[cId] = {
            status: healthData.status || 'not_implemented',
            description: '',
            likelihood: riskDataRes.likelihood_score || 50,
            impact: riskDataRes.impact_score || 50,
            risk_assessment: riskDataRes.risk_level || 'medium',
            target_level: progressRes.data?.engagement?.status === 'high_priority' ? 'Optimal' : 'Managed',
            current_controls_in_place: [],
            identified_gaps: [],
            business_impact_if_failed: healthData.detailed_analysis?.risk_assessment?.current_risk_level || 'Medium'
          };
        } catch (err) {
          initialStatuses[cId] = { status: 'not_implemented' };
        }
      });

      await Promise.all(syncPromises);
      setControlStatuses(initialStatuses);
    } catch (error) {
      console.error("[MapAssess] Sync error:", error);
    } finally {
      setIsContextSyncing(false);
    }
  };

  // 4. Fetch controls when engagement is selected
  useEffect(() => {
    const fetchControls = async () => {
      const effectiveEngagementId = engagementId || selectedEngagementId;
      if (effectiveEngagementId) {
        try {
          const response = await analystAPI.getEngagementControls(effectiveEngagementId);
          const controlList = response.data.controls || [];
          setControls(controlList);
          await fetchInitialContext(effectiveEngagementId, controlList);
        } catch (error) {
          console.error("Failed to fetch controls:", error);
        }
      }
    };
    fetchControls();
  }, [engagementId, selectedEngagementId]);

  // 5. Submission Logic (The 'Engine')
  const handleCompleteAssessment = async () => {
    const finalEngagementId = engagementId || selectedEngagementId || localStorage.getItem('currentEngagementId');

    if (!finalEngagementId) {
      toast({ title: "Error", description: "Please select an engagement.", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);

      // Determine filters for submission
      let controlEntries = Object.entries(controlStatuses).filter(([, s]) => s && s.status);

      // If we're on a single-control assessment route
      if (params.id && controlEntries.length === 0) {
        controlEntries = [[params.id, { ...formData, ...riskData, ...complianceGoals }]];
      }

      // if (controlEntries.length === 0) {
      //   toast({ title: "No Assessments", description: "Please assess at least one control.", variant: "destructive" });
      //   return;
      // }

      const promises = controlEntries.map(([controlId, statusData]) => {
        const payload = {
          control_id: controlId,
          implementation_status: statusData.status || formData.status,
          responses: {
            org_details: orgInfo,
            control_assessment: {
              status: statusData.status || formData.status,
              description: statusData.description || formData.description || `Assessment for ${orgInfo.name}`,
              current_controls_in_place: statusData.current_controls_in_place || formData.current_controls_in_place || [],
              identified_gaps: statusData.identified_gaps || formData.identified_gaps || []
            },
            risk_intelligence: {
              likelihood: statusData.likelihood || riskData.likelihood || 50,
              impact: statusData.impact || riskData.impact || 50,
              risk_assessment: statusData.risk_assessment || riskData.risk_assessment || 'medium',
              business_impact_if_failed: statusData.business_impact_if_failed || riskData.business_impact_if_failed || 'Medium'
            },
            compliance_goals: {
              target_level: statusData.target_level || complianceGoals.target_level || 'Managed'
            }
          },
          status: 'submitted'
        };
        return analystAPI.submitForm(finalEngagementId, payload);
      });

      await Promise.all(promises);

      toast({ title: "Assessment Submitted", description: "The Auditor can now review your work." });

      localStorage.removeItem('currentEngagementId');
      localStorage.removeItem('mapAssess_orgInfo');

      // setTimeout(() => {
      //   navigate(`/analyst/engagement/${finalEngagementId}`);
      // }, 1500);

    } catch (error) {
      console.error("Submission error:", error);
      toast({ title: "Error", description: "Submission failed", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  // Helpers
  const handleOrgInfoChange = (field, value) => setOrgInfo(prev => ({ ...prev, [field]: value }));
  const handleDataTypeToggle = (type) => {
    setOrgInfo(prev => {
      const currentTypes = prev.dataTypes || [];
      if (currentTypes.includes(type)) return { ...prev, dataTypes: currentTypes.filter(t => t !== type) };
      return { ...prev, dataTypes: [...currentTypes, type] };
    });
  };
  const handleControlStatusChange = (controlId, status) => {
    setControlStatuses(prev => ({
      ...prev,
      [controlId]: { ...prev[controlId], status: status }
    }));
  };

  if (loading && !isContextSyncing) {
    return <div className="min-h-screen flex items-center justify-center">Loading assessment data...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">

        {/* ── Auditor Revision Request Banner ── */}
        {auditorReview && (
          <div className="mb-6 border-l-4 border-orange-500 bg-orange-50 rounded-lg p-4 flex items-start gap-3 shadow-sm">
            <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-orange-800 text-sm mb-1">
                Revision Requested
                {auditorReview.auditor_name && (
                  <span className="font-normal ml-1">by {auditorReview.auditor_name}</span>
                )}
                {auditorReview.reviewed_at && (
                  <span className="font-normal text-orange-600 ml-2 text-xs">
                    · {new Date(auditorReview.reviewed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                )}
              </p>
              <p className="text-sm text-orange-700 leading-relaxed flex items-start gap-1">
                <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                {auditorReview.auditor_comments}
              </p>
              <p className="text-xs text-orange-500 mt-2">
                Please update your responses below and click <strong>Complete Assessment</strong> to resubmit.
              </p>
            </div>
          </div>
        )}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <Badge className="bg-blue-100 text-blue-800 border-blue-200">Phase 1: Map Assess</Badge>
                <Badge className="bg-green-100 text-green-800 border-green-200">Current State Form</Badge>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Current State Assessment Form</h1>
              <p className="text-lg text-gray-600">Complete this form to map your organization's current compliance state</p>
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
                  >Change</Button>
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

        <div className="mb-8">
          <div className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm border">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center space-x-3 ${currentStep >= step.id ? 'text-blue-600' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep > step.id ? 'bg-green-100 text-green-600' : currentStep === step.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                    {currentStep > step.id ? <CheckCircle className="h-5 w-5" /> : step.id}
                  </div>
                  <div className="hidden md:block">
                    <p className="font-medium">{step.title}</p>
                    <p className="text-xs">{step.description}</p>
                  </div>
                </div>
                {index < steps.length - 1 && <ArrowRight className="h-4 w-4 text-gray-400 mx-4" />}
              </div>
            ))}
          </div>
        </div>

        {!engagementId && !selectedEngagementId && assignedEngagements.length > 0 && (
          <Card className="mb-8 border-2 border-blue-300 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-blue-600" />
                <span>Select an Engagement</span>
              </CardTitle>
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
                      </div>
                      <Badge className="bg-blue-100 text-blue-800">{engagement.status}</Badge>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {(engagementId || selectedEngagementId) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Edit className="h-5 w-5 text-blue-600" />
                    <span>{steps[currentStep - 1]?.title}</span>
                  </CardTitle>
                  <CardDescription>{steps[currentStep - 1]?.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {currentStep === 1 && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Organization Name *</label>
                          <input
                            type="text"
                            value={orgInfo.name}
                            onChange={(e) => handleOrgInfoChange('name', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter organization name"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Industry *</label>
                          <select
                            value={orgInfo.industry}
                            onChange={(e) => handleOrgInfoChange('industry', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                            <option value="">Select industry</option>
                            <option value="financial">Financial Services</option>
                            <option value="healthcare">Healthcare</option>
                            <option value="technology">Technology</option>
                            <option value="retail">Retail</option>
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Employee Count *</label>
                          <select
                            value={orgInfo.employeeCount}
                            onChange={(e) => handleOrgInfoChange('employeeCount', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                            <option value="">Select range</option>
                            <option value="1-50">1-50 employees</option>
                            <option value="51-200">51-200 employees</option>
                            <option value="201-1000">201-1000 employees</option>
                            <option value="1000+">1000+ employees</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Geographic Presence *</label>
                          <select
                            value={orgInfo.geographicPresence}
                            onChange={(e) => handleOrgInfoChange('geographicPresence', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                            <option value="">Select presence</option>
                            <option value="local">Local</option>
                            <option value="national">National</option>
                            <option value="international">International</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Data Types Processed</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {['Personal Data', 'Financial Data', 'Health Records', 'Payment Card Data'].map((type) => (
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
                      <div className="bg-blue-50 p-4 rounded-lg flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-blue-900 mb-2">Current Security Controls</h3>
                          <p className="text-sm text-blue-700">Auto-populated with real-time health data.</p>
                        </div>
                        {isContextSyncing && <div className="text-xs font-semibold text-blue-600 animate-pulse">Syncing...</div>}
                      </div>
                      <div className="space-y-4">
                        {(params.id ? [{ control_id: params.id, control_name: 'Selected Requirement' }] : controls).map((control) => (
                          <div key={control.control_id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-900">{control.control_name}</span>
                              <select
                                className="text-xs border border-gray-300 rounded px-2 py-1"
                                value={params.id ? formData.status : (controlStatuses[control.control_id]?.status || 'not_implemented')}
                                onChange={(e) => {
                                  if (params.id) setFormData(prev => ({ ...prev, status: e.target.value }));
                                  else handleControlStatusChange(control.control_id, e.target.value);
                                }}
                              >
                                <option value="not_implemented">Not Implemented</option>
                                <option value="partially_implemented">Partially Implemented</option>
                                <option value="fully_implemented">Fully Implemented</option>
                                <option value="completed">Completed</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="space-y-6">
                      <div className="bg-orange-50 p-4 rounded-lg">
                        <h3 className="font-medium text-orange-900 mb-2">Risk Assessment Context</h3>
                        <p className="text-sm text-orange-700">Mapped from Risk Intelligence scores.</p>
                      </div>
                      <div className="space-y-6">
                        {(params.id ? [{ control_id: params.id, control_name: 'Selected Requirement' }] : controls).map((control) => {
                          const status = params.id ? riskData : (controlStatuses[control.control_id] || {});
                          return (
                            <div key={control.control_id} className="p-4 border rounded-lg bg-white shadow-sm">
                              <h4 className="text-sm font-semibold mb-3">{control.control_name}</h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                  <div className="flex justify-between items-center mb-1">
                                    <label className="text-xs text-gray-500">Likelihood</label>
                                    <span className="text-xs font-bold text-blue-600">{status.likelihood || 50}%</span>
                                  </div>
                                  <input
                                    type="range"
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                    value={status.likelihood || 50}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value);
                                      if (params.id) setRiskData(prev => ({ ...prev, likelihood: val }));
                                      else setControlStatuses(prev => ({
                                        ...prev,
                                        [control.control_id]: { ...prev[control.control_id], likelihood: val }
                                      }));
                                    }}
                                  />
                                </div>
                                <div>
                                  <div className="flex justify-between items-center mb-1">
                                    <label className="text-xs text-gray-500">Impact</label>
                                    <span className="text-xs font-bold text-red-600">{status.impact || 50}%</span>
                                  </div>
                                  <input
                                    type="range"
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
                                    value={status.impact || 50}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value);
                                      if (params.id) setRiskData(prev => ({ ...prev, impact: val }));
                                      else setControlStatuses(prev => ({
                                        ...prev,
                                        [control.control_id]: { ...prev[control.control_id], impact: val }
                                      }));
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {currentStep === 4 && (
                    <div className="space-y-6">
                      <div className="bg-green-50 p-4 rounded-lg">
                        <h3 className="font-medium text-green-900 mb-2">Compliance Maturity Goals</h3>
                        <p className="text-sm text-green-700">Target levels set by framework requirements.</p>
                      </div>
                      <div className="grid grid-cols-1 gap-4">
                        {(params.id ? [{ control_id: params.id, control_name: 'Selected Requirement' }] : controls).map((control) => (
                          <div key={control.control_id} className="flex items-center justify-between p-4 border rounded-lg">
                            <p className="text-sm font-medium">{control.control_name}</p>
                            <Badge variant="outline" className="border-green-600 text-green-600">
                              {params.id ? complianceGoals.target_level : (controlStatuses[control.control_id]?.target_level || 'Managed')}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-6 border-t mt-8">
                    <Button variant="outline" disabled={currentStep === 1} onClick={() => setCurrentStep(currentStep - 1)}>
                      Previous Step
                    </Button>
                    {currentStep < steps.length ? (
                      <Button className="bg-blue-600 text-white" onClick={() => setCurrentStep(currentStep + 1)}>
                        Next Step <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    ) : (
                      <Button className="bg-green-600 text-white" onClick={handleCompleteAssessment} disabled={submitting}>
                        {submitting ? 'Submitting...' : 'Complete Assessment'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader><CardTitle className="text-sm">Assessment Progress</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {steps.map((step) => (
                      <div key={step.id} className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${currentStep > step.id ? 'bg-green-500' : currentStep === step.id ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                        <span className={`text-sm ${currentStep >= step.id ? 'text-gray-900' : 'text-gray-500'}`}>{step.title}</span>
                      </div>
                    ))}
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