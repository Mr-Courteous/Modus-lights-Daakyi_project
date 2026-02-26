import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowRight, CheckCircle, AlertTriangle, MessageSquare,
  RefreshCw, FileText, Plus, ChevronRight, Building2, BarChart2,
  Target, ClipboardList, X, Zap, Layers, Save, HelpCircle, CheckCheck
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { useParams } from 'react-router-dom';
import { analystAPI } from '../../services/api';
import { useToast } from '../../hooks/use-toast';
import WorkflowChevron from '../common/WorkflowChevron';
import { fetchEngagementStatus } from '../../services/engagementStatus';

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

// ─── Steps ─────────────────────────────────────────────────────────────────────
const STEPS = [
  { id: 1, title: 'Org Info', icon: Building2, description: 'Organization details' },
  { id: 2, title: 'Control Status', icon: ClipboardList, description: 'Status of every control' },
  { id: 3, title: 'Risk Assessment', icon: BarChart2, description: 'Global risk settings' },
  { id: 4, title: 'Compliance Goals', icon: Target, description: 'Set targets & submit' },
];

// ─── Defaults ──────────────────────────────────────────────────────────────────
const defaultOrgInfo = { name: '', industry: '', employeeCount: '', geographicPresence: '', dataTypes: [] };
const defaultRiskData = { likelihood: 50, impact: 50, risk_assessment: 'medium', business_impact_if_failed: 'Potential compliance violation' };
const defaultCompliance = { target_level: 'Managed' };

// ══════════════════════════════════════════════════════════════════════════════
const MapAssess = () => {
  const params = useParams();
  const { toast } = useToast();

  // ── Engagement ────────────────────────────────────────────────────────────
  const [assignedEngagements, setAssignedEngagements] = useState([]);
  const [selectedEng, setSelectedEng] = useState(null);
  const [showEngPicker, setShowEngPicker] = useState(false);
  const [engStatus, setEngStatus] = useState(null);

  // ── Controls list (all controls for the engagement) ───────────────────────
  const [engControls, setEngControls] = useState([]);
  const [controlsLoading, setControlsLoading] = useState(false);

  // ── Per-control status map (for "Map All" mode) ───────────────────────────
  // Shape: { [control_id]: { status, description, current_controls_in_place, identified_gaps } }
  const [controlStatuses, setControlStatuses] = useState({});

  // ── Intake forms sidebar ──────────────────────────────────────────────────
  const [intakeForms, setIntakeForms] = useState([]);
  const [formsLoading, setFormsLoading] = useState(false);
  const [selectedFormId, setSelectedFormId] = useState(null);

  // ── Single-form edit state (when clicking an existing form) ───────────────
  const [editMode, setEditMode] = useState(false); // false = bulk/new, true = single edit
  const [editControlId, setEditControlId] = useState('');
  const [orgInfo, setOrgInfo] = useState(defaultOrgInfo);
  const [riskData, setRiskData] = useState(defaultRiskData);
  const [complianceGoals, setComplianceGoals] = useState(defaultCompliance);
  const [singleFormData, setSingleFormData] = useState({
    status: 'not_implemented', description: '', current_controls_in_place: [], identified_gaps: []
  });

  // ── Wizard step ───────────────────────────────────────────────────────────
  const [currentStep, setCurrentStep] = useState(1);

  // ── Loading / submission ──────────────────────────────────────────────────
  const [pageLoading, setPageLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitProgress, setSubmitProgress] = useState({ done: 0, total: 0 });

  // ── Auditor review banner ─────────────────────────────────────────────────
  const [auditorReview, setAuditorReview] = useState(null);

  // ════════════════════════════════════════════════════════════════════════════
  // 1. Boot: load engagements
  useEffect(() => {
    const load = async () => {
      try {
        const res = await analystAPI.getDashboard();
        const list = res.data?.assigned_engagements || [];
        setAssignedEngagements(list);

        const stored = localStorage.getItem('currentEngagementId');
        const urlId = params.engagement_id || params.engagementId;
        const targetId = urlId || stored;
        if (targetId) {
          const found = list.find(e => e.id === targetId);
          if (found) doSelectEngagement(found, false);
        }
      } catch (err) {
        console.error('MapAssess: engagement load failed', err);
      } finally {
        setPageLoading(false);
      }
    };
    load();
  }, []);

  // ════════════════════════════════════════════════════════════════════════════
  // 2. When engagement changes → fetch controls + forms
  const loadEngagementData = useCallback(async (engId) => {
    if (!engId) return;

    // Controls
    setControlsLoading(true);
    try {
      const res = await analystAPI.getEngagementControls(engId);
      const ctls = res.data?.controls || [];
      setEngControls(ctls);
      // Initialise per-control status map with defaults
      const init = {};
      ctls.forEach(c => {
        init[c.control_id] = {
          status: 'not_implemented',
          description: '',
          current_controls_in_place: [],
          identified_gaps: [],
        };
      });
      setControlStatuses(init);
    } catch { setEngControls([]); }
    finally { setControlsLoading(false); }

    // Forms sidebar
    loadIntakeForms(engId);
  }, []);

  // ════════════════════════════════════════════════════════════════════════════
  // 3. Load intake forms
  const loadIntakeForms = useCallback(async (engId) => {
    if (!engId) return;
    setFormsLoading(true);
    try {
      const res = await analystAPI.getIntakeForms(engId);
      setIntakeForms(res.data?.intake_forms || []);
    } catch { /* silent */ }
    finally { setFormsLoading(false); }
  }, []);

  // ════════════════════════════════════════════════════════════════════════════
  // 4. Select engagement
  const doSelectEngagement = (eng, shouldSave = true) => {
    setSelectedEng(eng);
    if (shouldSave) localStorage.setItem('currentEngagementId', eng.id);
    setShowEngPicker(false);
    resetBulkWizard();
    loadEngagementData(eng.id);
    // fetch engagement status for chevron
    (async () => {
      try {
        const s = await fetchEngagementStatus(eng.id);
        setEngStatus(s);
      } catch (err) {
        console.warn('MapAssess: failed to fetch engagement status', err);
        setEngStatus(null);
      }
    })();
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 5. Reset back to bulk/new mode
  const resetBulkWizard = () => {
    setEditMode(false);
    setSelectedFormId(null);
    setEditControlId('');
    setCurrentStep(1);
    setOrgInfo(defaultOrgInfo);
    setRiskData(defaultRiskData);
    setComplianceGoals(defaultCompliance);
    setAuditorReview(null);
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 6. Open an existing form (single-edit mode)
  const openForm = async (form) => {
    const engId = selectedEng?.id;
    if (!engId) return;
    setSelectedFormId(form.id);
    setEditControlId(form.control_id || '');
    setEditMode(true);
    setCurrentStep(1);
    setAuditorReview(null);
    setFormLoading(true);
    try {
      const res = await analystAPI.getIntakeForm(engId, form.control_id);
      const data = res.data;
      const ef = data?.existing_form || {};
      const rev = data?.auditor_review;

      const resp = ef.responses || {};
      const od = resp.org_details || {};
      const ca = resp.control_assessment || {};
      const ri = resp.risk_intelligence || {};
      const cg = resp.compliance_goals || {};

      setOrgInfo({
        name: od.name || '', industry: od.industry || '',
        employeeCount: od.employeeCount || '', geographicPresence: od.geographicPresence || '',
        dataTypes: od.dataTypes || [],
      });
      setSingleFormData({
        status: ca.status || ef.implementation_status || 'not_implemented',
        description: ca.description || ef.implementation_description || '',
        current_controls_in_place: ca.current_controls_in_place || ef.current_controls_in_place || [],
        identified_gaps: ca.identified_gaps || ef.identified_gaps || [],
      });
      setRiskData({
        likelihood: ri.likelihood ?? 50,
        impact: ri.impact ?? 50,
        risk_assessment: ri.risk_assessment || 'medium',
        business_impact_if_failed: ri.business_impact_if_failed || 'Potential violation',
      });
      setComplianceGoals({ target_level: cg.target_level || ef.target_level || 'Managed' });

      if (rev?.status === 'requires_revision' && rev?.auditor_comments) setAuditorReview(rev);
    } catch {
      toast({ title: 'Error', description: 'Could not load form data.', variant: 'destructive' });
    } finally {
      setFormLoading(false);
    }
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 7a. Submit ALL controls at once (bulk / Map All mode)
  const handleBulkSubmit = async () => {
    if (!selectedEng?.id) {
      toast({ title: 'Error', description: 'Please select an engagement.', variant: 'destructive' });
      return;
    }
    if (!orgInfo.name) {
      toast({ title: 'Validation', description: 'Please fill in the Organization Name on Step 1 first.', variant: 'destructive' });
      setCurrentStep(1);
      return;
    }

    const entries = Object.entries(controlStatuses).filter(([, v]) => v?.status);
    if (entries.length === 0) {
      toast({ title: 'No controls', description: 'No controls are available to submit.', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    setSubmitProgress({ done: 0, total: entries.length });
    const ts = new Date().toISOString();
    let successCount = 0;
    let failCount = 0;

    for (const [controlId, statusData] of entries) {
      try {
        const payload = {
          control_id: controlId,
          implementation_status: statusData.status,
          responses: {
            org_details: { ...orgInfo },
            control_assessment: {
              status: statusData.status,
              description: statusData.description || `Bulk assessment submitted ${ts}`,
              current_controls_in_place: statusData.current_controls_in_place || [],
              identified_gaps: statusData.identified_gaps || [],
            },
            risk_intelligence: { ...riskData },
            compliance_goals: { ...complianceGoals },
          },
          status: 'submitted',
        };
        await analystAPI.submitForm(selectedEng.id, payload);
        successCount++;
      } catch {
        failCount++;
      }
      setSubmitProgress(p => ({ ...p, done: p.done + 1 }));
    }

    setSubmitting(false);
    if (successCount > 0) {
      toast({
        title: `✓ ${successCount} control${successCount !== 1 ? 's' : ''} submitted`,
        description: failCount > 0 ? `${failCount} failed – check the sidebar.` : 'The Auditor can now review all submissions.',
      });
    } else {
      toast({ title: 'Submission failed', description: 'No controls were submitted. Please try again.', variant: 'destructive' });
    }
    await loadIntakeForms(selectedEng.id);
    resetBulkWizard();
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 7b. Submit single-edit form
  const handleSingleSubmit = async () => {
    if (!selectedEng?.id || !editControlId) {
      toast({ title: 'Error', description: 'No control selected.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        control_id: editControlId,
        implementation_status: singleFormData.status,
        responses: {
          org_details: { ...orgInfo },
          control_assessment: { ...singleFormData },
          risk_intelligence: { ...riskData },
          compliance_goals: { ...complianceGoals },
        },
        status: 'submitted',
      };
      await analystAPI.submitForm(selectedEng.id, payload);
      toast({ title: 'Submitted ✓', description: 'The Auditor can now review your submission.' });
      setAuditorReview(null);
      await loadIntakeForms(selectedEng.id);
    } catch {
      toast({ title: 'Error', description: 'Could not submit. Please try again.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  // ════════════════════════════════════════════════════════════════════════════
  // Helpers
  const handleDataTypeToggle = (type) => {
    setOrgInfo(prev => {
      const cur = prev.dataTypes || [];
      return { ...prev, dataTypes: cur.includes(type) ? cur.filter(t => t !== type) : [...cur, type] };
    });
  };

  const setCtrlStatus = (controlId, field, value) => {
    setControlStatuses(prev => ({
      ...prev,
      [controlId]: { ...prev[controlId], [field]: value },
    }));
  };

  // ── Group controls by category ──────────────────────────────────────────
  const groupedControls = engControls.reduce((acc, c) => {
    const cat = c.control_category || 'General';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(c);
    return acc;
  }, {});

  const mappedCount = intakeForms.length;
  const pendingCount = engControls.length - mappedCount;

  // ══════════════════════════════════════════════════════════════════════════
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

        {/* ── Page header ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">Phase 1: Map Assess</Badge>
              <Badge className="bg-green-100 text-green-800 border-green-200">Current State Form</Badge>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Current State Assessment</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Map all controls at once, or click any form in the sidebar to edit individually.
            </p>
          </div>

          {/* Engagement pill */}
          <div className="flex items-center gap-3 flex-wrap">
            {selectedEng ? (
              <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 shadow-sm">
                <Building2 className="h-4 w-4 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500 leading-none">Engagement</p>
                  <p className="text-sm font-semibold text-gray-900 leading-tight">{selectedEng.name}</p>
                </div>
                <Button size="sm" variant="ghost"
                  className="ml-1 text-blue-600 hover:text-blue-800 px-2 py-0 h-auto text-xs"
                  onClick={() => setShowEngPicker(true)}>
                  Switch
                </Button>
              </div>
            ) : (
              <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setShowEngPicker(true)}>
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
                ) : assignedEngagements.map(eng => {
                  const isActive = selectedEng?.id === eng.id;
                  return (
                    <button key={eng.id} onClick={() => doSelectEngagement(eng)}
                      className={`w-full text-left p-4 rounded-lg border transition-all duration-150 flex items-center justify-between group ${isActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'}`}>
                      <div>
                        <p className={`font-semibold text-sm ${isActive ? 'text-blue-700' : 'text-gray-900 group-hover:text-blue-600'}`}>{eng.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{eng.client_name} · {eng.framework}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-xs ${statusStyle(eng.status).cls}`}>{statusStyle(eng.status).label}</Badge>
                        {isActive && <CheckCircle className="h-4 w-4 text-blue-600" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            {/* Chevron showing mapping progress / steps */}
            {selectedEng && (
              <div className="mt-4">
                <WorkflowChevron
                  stages={[ ...STEPS.map(s => s.title), 'Submit' ]}
                  activeIndex={(() => {
                    if (engStatus) {
                      if (engStatus.completion_percentage === 100) return STEPS.length; // Submit/complete
                      if (engStatus.inAuditorStage) return 4; // map to a later index
                      if (engStatus.aiRun) return 3;
                      if (engStatus.documentsFound) return 2;
                      if (engStatus.formsFound) return 1;
                    }
                    return Math.max(0, Math.min(STEPS.length - 1, currentStep - 1));
                  })()}
                />
              </div>
            )}
          </div>
        )}

        {/* ── No engagement ── */}
        {!selectedEng && (
          <Card className="border-2 border-dashed border-blue-200 bg-blue-50">
            <CardContent className="p-12 text-center">
              <Building2 className="h-12 w-12 text-blue-400 mx-auto mb-3" />
              <h3 className="font-semibold text-blue-900 mb-1">No Engagement Selected</h3>
              <p className="text-sm text-blue-600 mb-4">Choose an engagement above to begin mapping.</p>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setShowEngPicker(true)}>
                Select Engagement
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ── Main 2-column layout ── */}
        {selectedEng && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

            {/* ─── LEFT sidebar: forms list ──────────────────────────────── */}
            <div className="lg:col-span-1 space-y-3">

              {/* Stats row */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-white border border-gray-200 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-green-600">{mappedCount}</p>
                  <p className="text-[10px] text-gray-500 leading-tight">Mapped</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-orange-500">{pendingCount > 0 ? pendingCount : 0}</p>
                  <p className="text-[10px] text-gray-500 leading-tight">Pending</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-700">
                  Intake Forms
                  {intakeForms.length > 0 && (
                    <span className="ml-1.5 text-xs font-normal text-gray-400">({intakeForms.length})</span>
                  )}
                </h2>
                <button
                  title="Refresh" onClick={() => loadIntakeForms(selectedEng.id)}
                  className="text-gray-400 hover:text-blue-600 transition-colors">
                  <RefreshCw className={`h-3.5 w-3.5 ${formsLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {/* New / Map All button */}
              <button
                onClick={resetBulkWizard}
                className={`w-full flex items-center gap-2 p-3 rounded-lg border-2 border-dashed text-sm transition-all ${!editMode && selectedFormId === null
                  ? 'border-blue-400 bg-blue-50 text-blue-700 font-medium'
                  : 'border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50'
                  }`}
              >
                <Layers className="h-4 w-4 shrink-0" />
                Map All Controls
              </button>

              {/* Loading skeleton */}
              {formsLoading && (
                <div className="space-y-2">
                  {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />)}
                </div>
              )}

              {!formsLoading && intakeForms.length === 0 && (
                <div className="py-8 text-center">
                  <FileText className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">No forms yet. Use "Map All Controls" →</p>
                </div>
              )}

              {!formsLoading && intakeForms.map(form => {
                const isOpen = selectedFormId === form.id;
                const ss = statusStyle(form.status);
                return (
                  <button
                    key={form.id} onClick={() => openForm(form)}
                    className={`w-full text-left p-3 rounded-lg border transition-all duration-150 ${isOpen
                      ? 'border-blue-500 bg-blue-50 shadow-sm'
                      : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm'
                      }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-mono font-semibold truncate ${isOpen ? 'text-blue-700' : 'text-gray-700'}`}>
                          {form.control_id || 'Unknown'}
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
                            <AlertTriangle className="h-2.5 w-2.5" /> Needs attention
                          </p>
                        )}
                      </div>
                      <ChevronRight className={`h-4 w-4 mt-0.5 shrink-0 ${isOpen ? 'text-blue-500' : 'text-gray-300'}`} />
                    </div>
                  </button>
                );
              })}

              {/* Tips card */}
              <Card className="border border-gray-100 shadow-none">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5" /> Tips
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-1.5 text-[11px] text-gray-500">
                  <p>• Use <strong>Map All Controls</strong> to bulk-submit every control in one go with AI baselines.</p>
                  <p>• Click any form in the list to edit it individually.</p>
                  <p>• Forms marked "Needs Revision" have auditor feedback.</p>
                </CardContent>
              </Card>
            </div>

            {/* ─── RIGHT: wizard ─────────────────────────────────────────── */}
            <div className="lg:col-span-3 space-y-4">

              {/* Auditor revision banner (single-edit mode) */}
              {editMode && auditorReview && (
                <div className="border-l-4 border-orange-500 bg-orange-50 rounded-lg p-4 flex items-start gap-3 shadow-sm">
                  <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-orange-800 text-sm mb-1">
                      Revision Requested
                      {auditorReview.auditor_name && <span className="font-normal ml-1 text-orange-700">by {auditorReview.auditor_name}</span>}
                    </p>
                    <p className="text-sm text-orange-700 leading-relaxed flex items-start gap-1">
                      <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                      {auditorReview.auditor_comments}
                    </p>
                  </div>
                </div>
              )}

              {/* Mode badge */}
              <div className="flex items-center gap-2">
                {editMode ? (
                  <>
                    <Badge className="bg-orange-100 text-orange-800 border-orange-200">Editing: {editControlId}</Badge>
                    <button onClick={resetBulkWizard} className="text-xs text-gray-500 hover:text-blue-600 underline">
                      ← Back to Map All
                    </button>
                  </>
                ) : (
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200 flex items-center gap-1">
                    <Layers className="h-3 w-3" />
                    Bulk Mode — mapping {engControls.length} control{engControls.length !== 1 ? 's' : ''}
                  </Badge>
                )}
              </div>

              {/* Form loading */}
              {formLoading ? (
                <Card>
                  <CardContent className="p-12 flex flex-col items-center gap-3 text-gray-400">
                    <RefreshCw className="h-7 w-7 animate-spin" />
                    <p className="text-sm">Loading form data…</p>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  {/* Step progress */}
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
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${active ? 'bg-blue-600 text-white shadow-sm' : done ? 'bg-green-100 text-green-700' : 'text-gray-400 hover:bg-gray-100'}`}
                            >
                              {done ? <CheckCircle className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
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

                    {/* ══ STEP 1: Org Info ════════════════════════════════════ */}
                    {currentStep === 1 && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Organization Name *</label>
                            <input type="text" value={orgInfo.name}
                              onChange={e => setOrgInfo(p => ({ ...p, name: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                              placeholder="Acme Corp" />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Industry</label>
                            <select value={orgInfo.industry}
                              onChange={e => setOrgInfo(p => ({ ...p, industry: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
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
                            <select value={orgInfo.employeeCount}
                              onChange={e => setOrgInfo(p => ({ ...p, employeeCount: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                              <option value="">Select range</option>
                              <option value="1-50">1 – 50</option>
                              <option value="51-200">51 – 200</option>
                              <option value="201-1000">201 – 1 000</option>
                              <option value="1000+">1 000+</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Geographic Presence</label>
                            <select value={orgInfo.geographicPresence}
                              onChange={e => setOrgInfo(p => ({ ...p, geographicPresence: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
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
                                <input type="checkbox" className="rounded border-gray-300"
                                  checked={(orgInfo.dataTypes || []).includes(type)}
                                  onChange={() => handleDataTypeToggle(type)} />
                                <span className="text-sm text-gray-700">{type}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ══ STEP 2 – BULK MODE: all controls with status dropdowns ═ */}
                    {currentStep === 2 && !editMode && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600">
                            Set the implementation status for each control. You can add descriptions optionally.
                          </p>
                          {/* Quick-set all button */}
                          <Button size="sm" variant="outline"
                            onClick={() => {
                              const updated = {};
                              Object.keys(controlStatuses).forEach(id => {
                                updated[id] = { ...controlStatuses[id], status: 'partially_implemented' };
                              });
                              setControlStatuses(updated);
                            }}
                          >
                            Set all → Partial
                          </Button>
                        </div>

                        {controlsLoading && (
                          <div className="space-y-2">
                            {[1, 2, 3].map(i => <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />)}
                          </div>
                        )}

                        {!controlsLoading && engControls.length === 0 && (
                          <div className="py-8 text-center text-gray-400 text-sm">
                            No controls found for this engagement.
                          </div>
                        )}

                        {!controlsLoading && Object.entries(groupedControls).map(([category, categoryControls]) => (
                          <div key={category} className="border border-gray-200 rounded-xl overflow-hidden">
                            <div className="bg-gray-50 border-b border-gray-200 px-4 py-2.5">
                              <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide">{category}</h4>
                              <p className="text-[10px] text-gray-400">{categoryControls.length} control{categoryControls.length !== 1 ? 's' : ''}</p>
                            </div>
                            <div className="divide-y divide-gray-100">
                              {categoryControls.map(ctrl => {
                                const cs = controlStatuses[ctrl.control_id] || {};
                                return (
                                  <div key={ctrl.control_id} className="px-4 py-3 space-y-2">
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="min-w-0 flex-1">
                                        <p className="text-xs font-mono font-semibold text-gray-700">{ctrl.control_id}</p>
                                        <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{ctrl.control_name}</p>
                                      </div>
                                      <select
                                        value={cs.status || 'not_implemented'}
                                        onChange={e => setCtrlStatus(ctrl.control_id, 'status', e.target.value)}
                                        className="shrink-0 text-xs border border-gray-300 rounded-lg px-2 py-1.5 focus:ring-1 focus:ring-blue-500 bg-white"
                                      >
                                        <option value="not_implemented">Not Implemented</option>
                                        <option value="partially_implemented">Partially Implemented</option>
                                        <option value="fully_implemented">Fully Implemented</option>
                                        <option value="completed">Completed</option>
                                      </select>
                                    </div>
                                    <textarea
                                      rows={1}
                                      value={cs.description || ''}
                                      onChange={e => setCtrlStatus(ctrl.control_id, 'description', e.target.value)}
                                      placeholder="Optional note…"
                                      className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-blue-400 resize-none text-gray-600 placeholder-gray-300"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* ══ STEP 2 – SINGLE EDIT MODE ══════════════════════════ */}
                    {currentStep === 2 && editMode && (
                      <div className="space-y-5">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Implementation Status</label>
                          <select value={singleFormData.status}
                            onChange={e => setSingleFormData(p => ({ ...p, status: e.target.value }))}
                            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                            <option value="not_implemented">Not Implemented</option>
                            <option value="partially_implemented">Partially Implemented</option>
                            <option value="fully_implemented">Fully Implemented</option>
                            <option value="completed">Completed</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                          <textarea rows={3} value={singleFormData.description}
                            onChange={e => setSingleFormData(p => ({ ...p, description: e.target.value }))}
                            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                            placeholder="Describe how this control is currently implemented…" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Current Controls in Place <span className="text-gray-400">(one per line)</span>
                          </label>
                          <textarea rows={3}
                            value={(singleFormData.current_controls_in_place || []).join('\n')}
                            onChange={e => setSingleFormData(p => ({ ...p, current_controls_in_place: e.target.value.split('\n').filter(Boolean) }))}
                            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                            placeholder="Firewall policy&#10;MFA enforcement&#10;…" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Identified Gaps <span className="text-gray-400">(one per line)</span>
                          </label>
                          <textarea rows={3}
                            value={(singleFormData.identified_gaps || []).join('\n')}
                            onChange={e => setSingleFormData(p => ({ ...p, identified_gaps: e.target.value.split('\n').filter(Boolean) }))}
                            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                            placeholder="No encryption at rest&#10;Missing patch management&#10;…" />
                        </div>
                      </div>
                    )}

                    {/* ══ STEP 3: Risk Assessment ═════════════════════════════ */}
                    {currentStep === 3 && (
                      <div className="space-y-6">
                        {!editMode && (
                          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700 flex items-start gap-2">
                            <Zap className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                            These global risk settings will be applied to all {engControls.length} controls in the bulk submission.
                          </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <label className="text-xs font-medium text-gray-600">Likelihood</label>
                              <span className="text-sm font-bold text-blue-600">{riskData.likelihood}%</span>
                            </div>
                            <input type="range" min={0} max={100} value={riskData.likelihood}
                              onChange={e => setRiskData(p => ({ ...p, likelihood: +e.target.value }))}
                              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                            <div className="flex justify-between text-[10px] text-gray-400 mt-0.5"><span>Low</span><span>High</span></div>
                          </div>
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <label className="text-xs font-medium text-gray-600">Impact</label>
                              <span className="text-sm font-bold text-red-600">{riskData.impact}%</span>
                            </div>
                            <input type="range" min={0} max={100} value={riskData.impact}
                              onChange={e => setRiskData(p => ({ ...p, impact: +e.target.value }))}
                              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-500" />
                            <div className="flex justify-between text-[10px] text-gray-400 mt-0.5"><span>Low</span><span>High</span></div>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Risk Level</label>
                            <select value={riskData.risk_assessment}
                              onChange={e => setRiskData(p => ({ ...p, risk_assessment: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                              <option value="low">Low</option>
                              <option value="medium">Medium</option>
                              <option value="high">High</option>
                              <option value="critical">Critical</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Business Impact if Failed</label>
                            <input type="text" value={riskData.business_impact_if_failed}
                              onChange={e => setRiskData(p => ({ ...p, business_impact_if_failed: e.target.value }))}
                              className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g. Regulatory fine, data breach…" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ══ STEP 4: Compliance Goals + Summary ═════════════════ */}
                    {currentStep === 4 && (
                      <div className="space-y-5">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Target Maturity Level</label>
                          <select value={complianceGoals.target_level}
                            onChange={e => setComplianceGoals(p => ({ ...p, target_level: e.target.value }))}
                            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                            <option value="Initial">Initial</option>
                            <option value="Managed">Managed</option>
                            <option value="Defined">Defined</option>
                            <option value="Quantitatively Managed">Quantitatively Managed</option>
                            <option value="Optimal">Optimal</option>
                          </select>
                        </div>

                        {/* Summary */}
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Submission Summary</p>
                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                            {!editMode && (
                              <>
                                <span className="text-gray-400">Controls to submit</span>
                                <span className="font-semibold text-blue-600">{engControls.length}</span>
                              </>
                            )}
                            {editMode && (
                              <>
                                <span className="text-gray-400">Control</span>
                                <span className="font-mono font-semibold">{editControlId}</span>
                              </>
                            )}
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

                        {/* Bulk progress bar */}
                        {submitting && !editMode && (
                          <div className="space-y-2">
                            <div className="flex justify-between text-xs text-gray-500">
                              <span>Submitting controls…</span>
                              <span>{submitProgress.done} / {submitProgress.total}</span>
                            </div>
                            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-2 bg-blue-600 rounded-full transition-all duration-300"
                                style={{ width: `${submitProgress.total > 0 ? (submitProgress.done / submitProgress.total) * 100 : 0}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ── Navigation ── */}
                    <div className="flex items-center justify-between pt-4 border-t">
                      <Button variant="outline" disabled={currentStep === 1}
                        onClick={() => setCurrentStep(s => s - 1)}>
                        Previous
                      </Button>

                      {currentStep < STEPS.length ? (
                        <Button
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                          onClick={() => {
                            if (currentStep === 1 && !orgInfo.name) {
                              toast({ title: 'Required', description: 'Please enter your organization name first.', variant: 'destructive' });
                              return;
                            }
                            setCurrentStep(s => s + 1);
                          }}
                        >
                          Next <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                      ) : (
                        <Button
                          className={`text-white ${editMode ? 'bg-green-600 hover:bg-green-700' : 'bg-purple-600 hover:bg-purple-700'}`}
                          onClick={editMode ? handleSingleSubmit : handleBulkSubmit}
                          disabled={submitting}
                        >
                          {submitting ? (
                            <><RefreshCw className="h-4 w-4 mr-2 animate-spin" />{editMode ? 'Submitting…' : `Submitting ${submitProgress.done}/${submitProgress.total}…`}</>
                          ) : editMode ? (
                            <><CheckCircle className="h-4 w-4 mr-2" />Submit Assessment</>
                          ) : (
                            <><Save className="h-4 w-4 mr-2" />Submit All {engControls.length} Controls</>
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