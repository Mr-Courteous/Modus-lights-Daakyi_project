import React, { useState, useEffect, useCallback } from 'react';
import {
  Edit, ArrowRight, CheckCircle, AlertCircle, AlertTriangle,
  MessageSquare, RefreshCw, FileText, Plus, ChevronRight,
  Building2, BarChart2, Target, ClipboardList, X
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { useParams } from 'react-router-dom';
import { analystAPI } from '../../services/api';
import { useToast } from '../../hooks/use-toast';

// ─── Status helpers ────────────────────────────────────────────────────────────
const STATUS_STYLES = {
  submitted: { label: 'Submitted', cls: 'bg-blue-100   text-blue-800   border-blue-200' },
  approved: { label: 'Approved', cls: 'bg-green-100  text-green-800  border-green-200' },
  requires_revision: { label: 'Needs Revision', cls: 'bg-orange-100 text-orange-800 border-orange-200' },
  rejected: { label: 'Rejected', cls: 'bg-red-100    text-red-800    border-red-200' },
  draft: { label: 'Draft', cls: 'bg-gray-100   text-gray-600   border-gray-200' },
  pending_ai_analysis: { label: 'AI Processing', cls: 'bg-purple-100 text-purple-800 border-purple-200' },
};
const statusStyle = (s) => STATUS_STYLES[s] || STATUS_STYLES.draft;

// ─── Step definitions ──────────────────────────────────────────────────────────
const STEPS = [
  { id: 1, title: 'Org Info', icon: Building2, description: 'Organization details' },
  { id: 2, title: 'Control Status', icon: ClipboardList, description: 'Security controls' },
  { id: 3, title: 'Risk Assessment', icon: BarChart2, description: 'Identify risks' },
  { id: 4, title: 'Compliance Goals', icon: Target, description: 'Set targets' },
];

// ─── Default form state ────────────────────────────────────────────────────────
const defaultFormData = { status: 'not_implemented', description: '', current_controls_in_place: [], identified_gaps: [] };
const defaultRiskData = { likelihood: 50, impact: 50, risk_assessment: 'medium', business_impact_if_failed: 'Potential violation' };
const defaultCompliance = { target_level: 'Managed' };
const defaultOrgInfo = { name: '', industry: '', employeeCount: '', geographicPresence: '', dataTypes: [] };

// ══════════════════════════════════════════════════════════════════════════════
const MapAssess = () => {
  const params = useParams();
  const { toast } = useToast();

  // ── Engagement selection ───────────────────────────────────────────────────
  const [assignedEngagements, setAssignedEngagements] = useState([]);
  const [selectedEng, setSelectedEng] = useState(null); // full engagement object
  const [showEngPicker, setShowEngPicker] = useState(false);

  // ── Intake form list (for selected engagement) ─────────────────────────────
  const [intakeForms, setIntakeForms] = useState([]);
  const [formsLoading, setFormsLoading] = useState(false);
  const [selectedFormId, setSelectedFormId] = useState(null); // currently open form id

  // ── 4-step wizard state ────────────────────────────────────────────────────
  const [currentStep, setCurrentStep] = useState(1);
  const [orgInfo, setOrgInfo] = useState(defaultOrgInfo);
  const [formData, setFormData] = useState(defaultFormData);
  const [riskData, setRiskData] = useState(defaultRiskData);
  const [complianceGoals, setComplianceGoals] = useState(defaultCompliance);
  const [formLoading, setFormLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ── Auditor revision banner ────────────────────────────────────────────────
  const [auditorReview, setAuditorReview] = useState(null);

  // ── Loader ─────────────────────────────────────────────────────────────────
  const [pageLoading, setPageLoading] = useState(true);

  // ── 1. Load assigned engagements on mount ──────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const res = await analystAPI.getDashboard();
        const list = res.data?.assigned_engagements || [];
        setAssignedEngagements(list);

        // Auto-select from URL / localStorage
        const stored = localStorage.getItem('currentEngagementId');
        const urlId = params.engagement_id || params.engagementId;
        const targetId = urlId || stored;
        if (targetId) {
          const found = list.find(e => e.id === targetId);
          if (found) selectEngagement(found, false);
        }
      } catch (err) {
        console.error('MapAssess: failed to load engagements', err);
      } finally {
        setPageLoading(false);
      }
    };
    load();
  }, []);

  // ── 2. Load intake forms whenever engagement changes ───────────────────────
  const loadIntakeForms = useCallback(async (engId) => {
    if (!engId) return;
    setFormsLoading(true);
    setIntakeForms([]);
    setSelectedFormId(null);
    setAuditorReview(null);
    resetWizard();
    try {
      const res = await analystAPI.getIntakeForms(engId);
      setIntakeForms(res.data?.intake_forms || []);
    } catch (err) {
      console.error('MapAssess: failed to load intake forms', err);
    } finally {
      setFormsLoading(false);
    }
  }, []);

  // ── 3. Open an existing intake form ───────────────────────────────────────
  const openForm = async (form) => {
    const engId = selectedEng?.id;
    if (!engId) return;
    setSelectedFormId(form.id);
    setAuditorReview(null);
    setCurrentStep(1);
    setFormLoading(true);
    try {
      const res = await analystAPI.getIntakeForm(engId, form.control_id);
      const data = res.data;
      const ef = data?.existing_form || {};
      const review = data?.auditor_review;

      // Populate wizard fields from stored form data
      const responses = ef.responses || {};
      const orgDetails = responses.org_details || {};
      const controlAssess = responses.control_assessment || {};
      const riskIntel = responses.risk_intelligence || {};
      const compGoals = responses.compliance_goals || {};

      setOrgInfo({
        name: orgDetails.name || '',
        industry: orgDetails.industry || '',
        employeeCount: orgDetails.employeeCount || '',
        geographicPresence: orgDetails.geographicPresence || '',
        dataTypes: orgDetails.dataTypes || [],
      });
      setFormData({
        status: controlAssess.status || ef.implementation_status || 'not_implemented',
        description: controlAssess.description || ef.implementation_description || '',
        current_controls_in_place: controlAssess.current_controls_in_place || ef.current_controls_in_place || [],
        identified_gaps: controlAssess.identified_gaps || ef.identified_gaps || [],
      });
      setRiskData({
        likelihood: riskIntel.likelihood || 50,
        impact: riskIntel.impact || 50,
        risk_assessment: riskIntel.risk_assessment || 'medium',
        business_impact_if_failed: riskIntel.business_impact_if_failed || 'Potential violation',
      });
      setComplianceGoals({
        target_level: compGoals.target_level || ef.target_level || 'Managed',
      });

      // Show auditor revision banner if applicable
      if (review?.status === 'requires_revision' && review?.auditor_comments) {
        setAuditorReview(review);
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Could not load form data.', variant: 'destructive' });
    } finally {
      setFormLoading(false);
    }
  };

  // ── 4. Reset wizard to blank ───────────────────────────────────────────────
  const resetWizard = () => {
    setOrgInfo(defaultOrgInfo);
    setFormData(defaultFormData);
    setRiskData(defaultRiskData);
    setComplianceGoals(defaultCompliance);
    setCurrentStep(1);
    setAuditorReview(null);
  };

  // ── 5. Select engagement ───────────────────────────────────────────────────
  const selectEngagement = (eng, shouldSave = true) => {
    setSelectedEng(eng);
    if (shouldSave) localStorage.setItem('currentEngagementId', eng.id);
    setShowEngPicker(false);
    loadIntakeForms(eng.id);
  };

  // ── 6. Submit / resubmit ───────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!selectedEng?.id) {
      toast({ title: 'Error', description: 'Please select an engagement.', variant: 'destructive' });
      return;
    }

    // Determine control id — from open form or URL param
    const openForm = intakeForms.find(f => f.id === selectedFormId);
    const controlId = openForm?.control_id || params.id;
    if (!controlId) {
      toast({ title: 'Error', description: 'No control selected. Please open or create a form.', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        control_id: controlId,
        implementation_status: formData.status,
        responses: {
          org_details: orgInfo,
          control_assessment: { ...formData },
          risk_intelligence: { ...riskData },
          compliance_goals: { ...complianceGoals },
        },
        status: 'submitted',
      };
      await analystAPI.submitForm(selectedEng.id, payload);
      toast({ title: 'Submitted ✓', description: 'The Auditor can now review your submission.' });
      setAuditorReview(null);
      // Refresh the form list to reflect new status
      await loadIntakeForms(selectedEng.id);
    } catch (err) {
      console.error('Submission error:', err);
      toast({ title: 'Error', description: 'Could not submit. Please try again.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const handleDataTypeToggle = (type) => {
    setOrgInfo(prev => {
      const cur = prev.dataTypes || [];
      return { ...prev, dataTypes: cur.includes(type) ? cur.filter(t => t !== type) : [...cur, type] };
    });
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  if (pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <RefreshCw className="h-8 w-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Page Header + Engagement Switcher ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">Phase 1: Map Assess</Badge>
              <Badge className="bg-green-100 text-green-800 border-green-200">Current State Form</Badge>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Current State Assessment</h1>
            <p className="text-sm text-gray-500 mt-0.5">Select an engagement, open a form, and complete your assessment.</p>
          </div>

          {/* Engagement selector */}
          <div className="flex items-center gap-3 flex-wrap">
            {selectedEng ? (
              <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 shadow-sm">
                <Building2 className="h-4 w-4 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500 leading-none">Engagement</p>
                  <p className="text-sm font-semibold text-gray-900 leading-tight">{selectedEng.name}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-1 text-blue-600 hover:text-blue-800 px-2 py-0 h-auto text-xs"
                  onClick={() => setShowEngPicker(true)}
                >
                  Switch
                </Button>
              </div>
            ) : (
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => setShowEngPicker(true)}
              >
                <Building2 className="h-4 w-4 mr-2" /> Select Engagement
              </Button>
            )}
          </div>
        </div>

        {/* ── Engagement Picker Modal ── */}
        {showEngPicker && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
              <div className="flex items-center justify-between p-5 border-b">
                <h2 className="text-base font-semibold text-gray-900">Select Engagement</h2>
                <button onClick={() => setShowEngPicker(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-5 space-y-2 max-h-96 overflow-y-auto">
                {assignedEngagements.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-6">No engagements assigned.</p>
                ) : (
                  assignedEngagements.map((eng) => {
                    const isActive = selectedEng?.id === eng.id;
                    return (
                      <button
                        key={eng.id}
                        onClick={() => selectEngagement(eng)}
                        className={`w-full text-left p-4 rounded-lg border transition-all duration-150 flex items-center justify-between group ${isActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                          }`}
                      >
                        <div>
                          <p className={`font-semibold text-sm ${isActive ? 'text-blue-700' : 'text-gray-900 group-hover:text-blue-600'}`}>
                            {eng.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">{eng.client_name} · {eng.framework}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={`text-xs ${statusStyle(eng.status).cls}`}>
                            {statusStyle(eng.status).label}
                          </Badge>
                          {isActive && <CheckCircle className="h-4 w-4 text-blue-600" />}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── No engagement selected ── */}
        {!selectedEng && (
          <Card className="border-2 border-dashed border-blue-200 bg-blue-50">
            <CardContent className="p-12 text-center">
              <Building2 className="h-12 w-12 text-blue-400 mx-auto mb-3" />
              <h3 className="font-semibold text-blue-900 mb-1">No Engagement Selected</h3>
              <p className="text-sm text-blue-600 mb-4">Choose an engagement above to view and edit your intake forms.</p>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setShowEngPicker(true)}>
                Select Engagement
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ── Main layout: forms list + wizard ── */}
        {selectedEng && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

            {/* ─── LEFT: Forms List sidebar ─────────────────────────────────── */}
            <div className="lg:col-span-1 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-700">
                  Intake Forms
                  {intakeForms.length > 0 && (
                    <span className="ml-1.5 text-xs font-normal text-gray-400">({intakeForms.length})</span>
                  )}
                </h2>
                <button
                  title="Refresh forms list"
                  onClick={() => loadIntakeForms(selectedEng.id)}
                  className="text-gray-400 hover:text-blue-600 transition-colors"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${formsLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {/* New blank form button */}
              <button
                onClick={() => { setSelectedFormId(null); resetWizard(); }}
                className={`w-full flex items-center gap-2 p-3 rounded-lg border-2 border-dashed text-sm transition-all ${selectedFormId === null && !formsLoading
                  ? 'border-blue-400 bg-blue-50 text-blue-700 font-medium'
                  : 'border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50'
                  }`}
              >
                <Plus className="h-4 w-4 shrink-0" />
                New Assessment Form
              </button>

              {/* Loading skeleton */}
              {formsLoading && (
                <div className="space-y-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
                  ))}
                </div>
              )}

              {/* Forms list */}
              {!formsLoading && intakeForms.length === 0 && (
                <div className="py-8 text-center">
                  <FileText className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">No forms yet. Create one →</p>
                </div>
              )}

              {!formsLoading && intakeForms.map((form) => {
                const isOpen = selectedFormId === form.id;
                const ss = statusStyle(form.status);
                return (
                  <button
                    key={form.id}
                    onClick={() => openForm(form)}
                    className={`w-full text-left p-3 rounded-lg border transition-all duration-150 ${isOpen
                      ? 'border-blue-500 bg-blue-50 shadow-sm'
                      : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm'
                      }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-mono font-semibold truncate ${isOpen ? 'text-blue-700' : 'text-gray-700'}`}>
                          {form.control_id || 'Unknown Control'}
                        </p>
                        {form.control_title && (
                          <p className="text-xs text-gray-500 truncate mt-0.5">{form.control_title}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1.5">
                          <Badge className={`text-[10px] px-1.5 py-0 ${ss.cls}`}>{ss.label}</Badge>
                          {form.completion_percentage > 0 && (
                            <span className="text-[10px] text-gray-400">{Math.round(form.completion_percentage)}%</span>
                          )}
                        </div>
                        {form.status === 'requires_revision' && (
                          <p className="text-[10px] text-orange-600 mt-1 flex items-center gap-0.5">
                            <AlertTriangle className="h-2.5 w-2.5" /> Needs your attention
                          </p>
                        )}
                      </div>
                      <ChevronRight className={`h-4 w-4 mt-0.5 shrink-0 transition-colors ${isOpen ? 'text-blue-500' : 'text-gray-300'}`} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ─── RIGHT: 4-step wizard ─────────────────────────────────────── */}
            <div className="lg:col-span-3 space-y-4">

              {/* Auditor Revision Banner */}
              {auditorReview && (
                <div className="border-l-4 border-orange-500 bg-orange-50 rounded-lg p-4 flex items-start gap-3 shadow-sm">
                  <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-orange-800 text-sm mb-1">
                      Revision Requested
                      {auditorReview.auditor_name && (
                        <span className="font-normal ml-1 text-orange-700">by {auditorReview.auditor_name}</span>
                      )}
                      {auditorReview.reviewed_at && (
                        <span className="font-normal text-orange-500 ml-2 text-xs">
                          · {new Date(auditorReview.reviewed_at).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric'
                          })}
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-orange-700 leading-relaxed flex items-start gap-1">
                      <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                      {auditorReview.auditor_comments}
                    </p>
                    <p className="text-xs text-orange-500 mt-2">
                      Update your responses below and click <strong>Submit Assessment</strong> to resubmit.
                    </p>
                  </div>
                </div>
              )}

              {/* Form loading state */}
              {formLoading ? (
                <Card>
                  <CardContent className="p-12 flex flex-col items-center gap-3 text-gray-400">
                    <RefreshCw className="h-7 w-7 animate-spin" />
                    <p className="text-sm">Loading form data…</p>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  {/* Step progress bar */}
                  <div className="border-b border-gray-100 px-6 py-4">
                    <div className="flex items-center gap-1">
                      {STEPS.map((step, idx) => {
                        const Icon = step.icon;
                        const done = currentStep > step.id;
                        const active = currentStep === step.id;
                        return (
                          <React.Fragment key={step.id}>
                            <button
                              onClick={() => setCurrentStep(step.id)}
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${active ? 'bg-blue-600 text-white shadow-sm'
                                : done ? 'bg-green-100 text-green-700'
                                  : 'text-gray-400 hover:bg-gray-100'
                                }`}
                            >
                              {done
                                ? <CheckCircle className="h-3.5 w-3.5" />
                                : <Icon className="h-3.5 w-3.5" />
                              }
                              <span className="hidden sm:inline">{step.title}</span>
                            </button>
                            {idx < STEPS.length - 1 && (
                              <div className={`flex-1 h-0.5 ${currentStep > step.id ? 'bg-green-300' : 'bg-gray-200'}`} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      {React.createElement(STEPS[currentStep - 1].icon, { className: 'h-4 w-4 text-blue-600' })}
                      {STEPS[currentStep - 1].title}
                    </CardTitle>
                    <CardDescription>{STEPS[currentStep - 1].description}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-6">

                    {/* ── Step 1: Org Info ── */}
                    {currentStep === 1 && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Organization Name</label>
                            <input
                              type="text"
                              value={orgInfo.name}
                              onChange={e => setOrgInfo(p => ({ ...p, name: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Acme Corp"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Industry</label>
                            <select
                              value={orgInfo.industry}
                              onChange={e => setOrgInfo(p => ({ ...p, industry: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">Select industry</option>
                              <option value="financial">Financial Services</option>
                              <option value="healthcare">Healthcare</option>
                              <option value="technology">Technology</option>
                              <option value="retail">Retail</option>
                              <option value="manufacturing">Manufacturing</option>
                              <option value="government">Government</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Employee Count</label>
                            <select
                              value={orgInfo.employeeCount}
                              onChange={e => setOrgInfo(p => ({ ...p, employeeCount: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">Select range</option>
                              <option value="1-50">1 – 50</option>
                              <option value="51-200">51 – 200</option>
                              <option value="201-1000">201 – 1 000</option>
                              <option value="1000+">1 000+</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Geographic Presence</label>
                            <select
                              value={orgInfo.geographicPresence}
                              onChange={e => setOrgInfo(p => ({ ...p, geographicPresence: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">Select</option>
                              <option value="local">Local</option>
                              <option value="national">National</option>
                              <option value="international">International</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-2">Data Types Processed</label>
                          <div className="flex flex-wrap gap-3">
                            {['Personal Data', 'Financial Data', 'Health Records', 'Payment Card Data', 'IP / Trade Secrets'].map(type => (
                              <label key={type} className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  className="rounded border-gray-300"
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

                    {/* ── Step 2: Control Status ── */}
                    {currentStep === 2 && (
                      <div className="space-y-5">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Implementation Status</label>
                          <select
                            value={formData.status}
                            onChange={e => setFormData(p => ({ ...p, status: e.target.value }))}
                            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="not_implemented">Not Implemented</option>
                            <option value="partially_implemented">Partially Implemented</option>
                            <option value="fully_implemented">Fully Implemented</option>
                            <option value="completed">Completed</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Implementation Description</label>
                          <textarea
                            rows={3}
                            value={formData.description}
                            onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                            placeholder="Describe how this control is currently implemented…"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Current Controls in Place <span className="text-gray-400">(one per line)</span>
                          </label>
                          <textarea
                            rows={3}
                            value={(formData.current_controls_in_place || []).join('\n')}
                            onChange={e => setFormData(p => ({
                              ...p,
                              current_controls_in_place: e.target.value.split('\n').filter(Boolean)
                            }))}
                            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                            placeholder="Firewall policy&#10;MFA enforcement&#10;…"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Identified Gaps <span className="text-gray-400">(one per line)</span>
                          </label>
                          <textarea
                            rows={3}
                            value={(formData.identified_gaps || []).join('\n')}
                            onChange={e => setFormData(p => ({
                              ...p,
                              identified_gaps: e.target.value.split('\n').filter(Boolean)
                            }))}
                            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                            placeholder="No encryption at rest&#10;Missing patch management&#10;…"
                          />
                        </div>
                      </div>
                    )}

                    {/* ── Step 3: Risk Assessment ── */}
                    {currentStep === 3 && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <label className="text-xs font-medium text-gray-600">Likelihood</label>
                              <span className="text-sm font-bold text-blue-600">{riskData.likelihood}%</span>
                            </div>
                            <input
                              type="range" min={0} max={100}
                              value={riskData.likelihood}
                              onChange={e => setRiskData(p => ({ ...p, likelihood: +e.target.value }))}
                              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                            <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                              <span>Low</span><span>High</span>
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <label className="text-xs font-medium text-gray-600">Impact</label>
                              <span className="text-sm font-bold text-red-600">{riskData.impact}%</span>
                            </div>
                            <input
                              type="range" min={0} max={100}
                              value={riskData.impact}
                              onChange={e => setRiskData(p => ({ ...p, impact: +e.target.value }))}
                              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-500"
                            />
                            <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                              <span>Low</span><span>High</span>
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Risk Level</label>
                            <select
                              value={riskData.risk_assessment}
                              onChange={e => setRiskData(p => ({ ...p, risk_assessment: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="low">Low</option>
                              <option value="medium">Medium</option>
                              <option value="high">High</option>
                              <option value="critical">Critical</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Business Impact if Failed</label>
                            <input
                              type="text"
                              value={riskData.business_impact_if_failed}
                              onChange={e => setRiskData(p => ({ ...p, business_impact_if_failed: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g. Regulatory fine, data breach…"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ── Step 4: Compliance Goals ── */}
                    {currentStep === 4 && (
                      <div className="space-y-5">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Target Maturity Level</label>
                          <select
                            value={complianceGoals.target_level}
                            onChange={e => setComplianceGoals(p => ({ ...p, target_level: e.target.value }))}
                            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="Initial">Initial</option>
                            <option value="Managed">Managed</option>
                            <option value="Defined">Defined</option>
                            <option value="Quantitatively Managed">Quantitatively Managed</option>
                            <option value="Optimal">Optimal</option>
                          </select>
                        </div>

                        {/* Summary card */}
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Submission Summary</p>
                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                            <span className="text-gray-400">Control Status</span>
                            <span className="font-medium capitalize">{formData.status.replace(/_/g, ' ')}</span>
                            <span className="text-gray-400">Risk Level</span>
                            <span className="font-medium capitalize">{riskData.risk_assessment}</span>
                            <span className="text-gray-400">Likelihood / Impact</span>
                            <span className="font-medium">{riskData.likelihood}% / {riskData.impact}%</span>
                            <span className="text-gray-400">Target Maturity</span>
                            <span className="font-medium">{complianceGoals.target_level}</span>
                            <span className="text-gray-400">Organization</span>
                            <span className="font-medium">{orgInfo.name || '—'}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ── Navigation ── */}
                    <div className="flex items-center justify-between pt-4 border-t">
                      <Button
                        variant="outline"
                        disabled={currentStep === 1}
                        onClick={() => setCurrentStep(s => s - 1)}
                      >
                        Previous
                      </Button>

                      {currentStep < STEPS.length ? (
                        <Button
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                          onClick={() => setCurrentStep(s => s + 1)}
                        >
                          Next <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                      ) : (
                        <Button
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={handleSubmit}
                          disabled={submitting}
                        >
                          {submitting ? (
                            <><RefreshCw className="h-4 w-4 mr-2 animate-spin" />Submitting…</>
                          ) : (
                            <><CheckCircle className="h-4 w-4 mr-2" />Submit Assessment</>
                          )}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default MapAssess;