import React, { useState, useEffect, useCallback } from 'react';
import AnalystSubmissionReviewer from '../auditor/AnalystSubmissionReviewer';
import {
  Eye, CheckCircle, XCircle, MessageSquare, User,
  AlertTriangle, Loader2, RefreshCw, ClipboardList,
  FileText, BarChart3, ChevronDown, ChevronUp, Bot, Building2
} from 'lucide-react';
import WorkflowChevron from '../common/WorkflowChevron';
import { fetchEngagementStatus } from '../../services/engagementStatus';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Card, CardContent, CardDescription,
  CardHeader, CardTitle,
} from '../ui/card';
import { useToast } from '../../hooks/use-toast';
import { useAuth } from '../../context/AuthContext';
import {
  auditorAPI, analystAPI, advancedAiAPI, aiGapAnalysisAPI,
} from '../../services/api';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

// ─── Status display helpers ───────────────────────────────────────────────────
const STATUS_CFG = {
  ai_verified: { label: 'AI Verified', cls: 'bg-green-100  text-green-800  border-green-200', icon: CheckCircle },
  approved: { label: 'Approved', cls: 'bg-green-100  text-green-800  border-green-200', icon: CheckCircle },
  pending: { label: 'Needs Validation', cls: 'bg-orange-100 text-orange-800 border-orange-200', icon: AlertTriangle },
  pending_ai_analysis: { label: 'AI Processing', cls: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: Loader2 },
  rejected: { label: 'Rejected', cls: 'bg-red-100    text-red-800    border-red-200', icon: XCircle },
  gap_found: { label: 'Gap Found', cls: 'bg-red-100    text-red-800    border-red-200', icon: AlertTriangle },
};
const statusCfg = (s) =>
  STATUS_CFG[s] || { label: s || 'Unknown', cls: 'bg-gray-100 text-gray-700 border-gray-200', icon: AlertTriangle };

const SEVERITY_CFG = {
  Critical: 'bg-red-500 text-white border-red-600',
  High: 'bg-orange-500 text-white border-orange-600',
  Medium: 'bg-blue-500 text-white border-blue-600',
  Low: 'bg-green-500 text-white border-green-600',
};
const severityCfg = (s) => SEVERITY_CFG[s] || 'bg-gray-500 text-white border-gray-600';

// ─── Confidence bar ───────────────────────────────────────────────────────────
const ConfidenceBar = ({ value }) => {
  const pct = Math.min(100, Math.max(0, value || 0));
  const color = pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-blue-500' : 'bg-orange-400';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs font-semibold shrink-0 ${pct >= 80 ? 'text-green-700' : pct >= 50 ? 'text-blue-700' : 'text-orange-700'}`}>
        {pct}%
      </span>
    </div>
  );
};

// ─── Expandable finding card ──────────────────────────────────────────────────
const FindingCard = ({ gap, onValidate, onReview }) => {
  const [expanded, setExpanded] = useState(false);
  const cfg = statusCfg(gap.status);
  const Icon = cfg.icon;
  const isIntakeForm = gap.source_type === 'intake_form';
  const aiDetails = gap.ai_details || {};
  const keyFindings = aiDetails.key_findings || aiDetails.keyFindings || [];
  const mappedCtls = aiDetails.mapped_controls || aiDetails.mappedControls || [];
  const frameworks = aiDetails.compliance_frameworks || aiDetails.complianceFrameworks || [];

  return (
    <div className={`rounded-lg border transition-all duration-200 ${gap.status === 'approved' || gap.status === 'ai_verified'
      ? 'bg-green-50 border-green-200'
      : gap.status === 'rejected' || gap.status === 'gap_found'
        ? 'bg-red-50 border-red-200 opacity-80'
        : gap.status === 'pending_ai_analysis'
          ? 'bg-amber-50 border-amber-200'
          : 'bg-white border-gray-200 shadow-sm hover:shadow-md'
      }`}>

      {/* ── Card top row ── */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">

          {/* Source icon + title */}
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className={`p-2 rounded-lg shrink-0 ${isIntakeForm ? 'bg-purple-100' : 'bg-blue-100'}`}>
              {isIntakeForm
                ? <ClipboardList className="h-5 w-5 text-purple-600" />
                : <FileText className="h-5 w-5 text-blue-600" />}
            </div>

            <div className="min-w-0 flex-1">
              {/* Control ID + framework */}
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                {gap.control_id && (
                  <span className="text-xs font-mono text-purple-600">{gap.control_id}</span>
                )}
                {gap.framework && (
                  <span className="text-xs text-gray-400">{gap.framework}</span>
                )}
              </div>
              {/* Title */}
              <h3 className="font-semibold text-gray-900 leading-tight">
                {gap.control_name || gap.filename || gap.control || 'Untitled Item'}
              </h3>
              {/* Subtitle */}
              <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
                {isIntakeForm ? 'Intake Form' : 'Evidence File'}
                <span>•</span>
                {gap.analyst_name && <span className="flex items-center gap-1"><User className="h-3 w-3" /> {gap.analyst_name}</span>}
                <span>•</span>
                {gap.last_updated ? new Date(gap.last_updated).toLocaleDateString() : 'Recently submitted'}
              </p>
            </div>
          </div>

          {/* Status badge + expand toggle */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <div className="flex items-center gap-2">
              {gap.severity && (
                <Badge className={`${severityCfg(gap.severity)} text-[10px] uppercase font-bold border rounded px-1.5 py-0`}>
                  {gap.severity}
                </Badge>
              )}
              <Badge className={`${cfg.cls} flex items-center gap-1 text-xs`}>
                <Icon className={`h-3 w-3 ${gap.status === 'pending_ai_analysis' ? 'animate-spin' : ''}`} />
                {cfg.label}
              </Badge>
            </div>
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors"
            >
              {expanded ? <><ChevronUp className="h-3 w-3" />Less</> : <><ChevronDown className="h-3 w-3" />Details</>}
            </button>
          </div>
        </div>

        {/* Confidence + quick summary always visible */}
        <div className="mt-3 pl-11">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-gray-500 shrink-0 w-28">AI Confidence:</span>
            <ConfidenceBar value={gap.aiConfidence} />
          </div>
          {/* First line of description */}
          <p className="text-sm text-gray-700 line-clamp-2 mt-1">
            {gap.description || gap.gap_summary || gap.analyst_description || 'No summary available.'}
          </p>
        </div>
      </div>

      {/* ── Expanded detail ── */}
      {expanded && (
        <div className="border-t border-gray-100 px-4 pb-4 pt-3 pl-[3.5rem] space-y-4">

          {/* Form Responses (for intake forms) */}
          {isIntakeForm && gap.form_responses && Object.keys(gap.form_responses).length > 0 && (
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <FileText className="h-3 w-3" /> Analyst Form Responses
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
                {Object.entries(gap.form_responses).map(([key, val]) => {
                  if (typeof val === 'object' && val !== null) {
                    // Handle nested sections
                    return Object.entries(val).map(([subK, subV]) => (
                      <div key={`${key}-${subK}`} className="text-xs">
                        <span className="text-gray-500 font-medium block capitalize">{subK.replace(/_/g, ' ')}:</span>
                        <span className="text-gray-900">{typeof subV === 'string' ? subV : JSON.stringify(subV)}</span>
                      </div>
                    ));
                  }
                  return (
                    <div key={key} className="text-xs">
                      <span className="text-gray-500 font-medium block capitalize">{key.replace(/_/g, ' ')}:</span>
                      <span className="text-gray-900">{typeof val === 'string' ? val : JSON.stringify(val)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Analyst description (for intake forms) */}
          {gap.analyst_description && gap.analyst_description !== gap.description && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Analyst Summary Notes
              </p>
              <p className="text-sm text-gray-700 bg-gray-50 rounded p-2.5 border border-gray-100">
                {gap.analyst_description}
              </p>
            </div>
          )}

          {/* AI Assessment */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              AI Assessment
            </p>
            <div className={`text-sm rounded p-2.5 border ${gap.status === 'pending'
              ? 'bg-orange-50 text-orange-900 border-orange-100'
              : 'bg-blue-50 text-blue-900 border-blue-100'
              }`}>
              <p className="leading-relaxed">
                {aiDetails.assessment_summary
                  || aiDetails.compliance_assessment
                  || gap.description
                  || gap.gap_summary
                  || 'No AI assessment available yet.'}
              </p>
              {gap.recommendation && gap.recommendation !== gap.description && (
                <p className="mt-2 pt-2 border-t border-blue-100 text-xs">
                  <strong>Recommendation:</strong>{' '}{gap.recommendation}
                  {gap.status === 'pending_ai_analysis' && (
                    <span className="ml-1 text-yellow-700 italic">(Analyst-provided — AI pending)</span>
                  )}
                </p>
              )}
            </div>
          </div>

          {/* AI Key Findings */}
          {keyFindings.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Key Findings
              </p>
              <ul className="space-y-1">
                {keyFindings.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-blue-400 mt-1 shrink-0">•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Mapped Controls */}
          {mappedCtls.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Mapped Controls
              </p>
              <div className="flex flex-wrap gap-1.5">
                {mappedCtls.map((c, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 rounded bg-purple-50 border border-purple-200 text-purple-700 font-mono">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Compliance Frameworks */}
          {frameworks.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Compliance Frameworks
              </p>
              <div className="flex flex-wrap gap-1.5">
                {frameworks.map((fw, i) => (
                  <Badge key={i} className="bg-gray-100 text-gray-700 border-gray-200 text-xs">{fw}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Ghana / International cross-references */}
          {(aiDetails.ghana_priority || aiDetails.international_standards?.length > 0) && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              {aiDetails.ghana_priority && (
                <div>
                  <p className="font-semibold text-gray-500 uppercase tracking-wide mb-0.5">Ghana Priority</p>
                  <p className="text-gray-700">{aiDetails.ghana_priority}</p>
                </div>
              )}
              {aiDetails.international_standards?.length > 0 && (
                <div>
                  <p className="font-semibold text-gray-500 uppercase tracking-wide mb-0.5">International Standards</p>
                  <p className="text-gray-700 font-mono">{aiDetails.international_standards.join(', ')}</p>
                </div>
              )}
            </div>
          )}

          {/* Processing note */}
          {gap.status === 'pending_ai_analysis' && (
            <div className="flex items-center gap-2 text-xs text-yellow-700 italic">
              <Loader2 className="h-3 w-3 animate-spin" />
              AI processing in queue — review analyst notes above while waiting
            </div>
          )}
        </div>
      )}


      {/* ── Action row ── */}
      <div className={`px-4 py-2.5 border-t flex flex-wrap gap-2 justify-end ${gap.status === 'pending_ai_analysis' ? 'border-amber-100' : 'border-gray-100'
        }`}>
        {gap.status === 'pending' && (
          <>
            <Button
              variant="outline" size="sm"
              onClick={() => onValidate(gap.id, 'rejected')}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              Flag Gap
            </Button>
            <Button
              size="sm"
              onClick={() => onValidate(gap.id, 'ai_verified')}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              Verify
            </Button>
            <Button
              size="sm"
              onClick={() => onValidate(gap.id, 'gap_found')}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              Kick-off Remediation
            </Button>
          </>
        )}
        <Button
          size="sm" variant="secondary"
          className="bg-blue-600 hover:bg-blue-700 text-white"
          onClick={() => onReview(gap.id)}
        >
          <Eye className="h-3.5 w-3.5 mr-1" /> Review Analysis
        </Button>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════════════════════════
const ReviewState = () => {
  const [selectedTab, setSelectedTab] = useState('all-reviews');
  const [showReviewerModal, setShowReviewerModal] = useState(false);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [findingsLoading, setFindingsLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [approveAllLoading, setApproveAllLoading] = useState(false);
  const [reportGenerating, setReportGenerating] = useState(false);
  const [gaps, setGaps] = useState([]);
  const [error, setError] = useState(null);
  const [engagements, setEngagements] = useState([]);
  const [selectedEngagementId, setSelectedEngagementId] = useState('');
  const [engStatus, setEngStatus] = useState(null);
  const [comment, setComment] = useState('');
  const { toast } = useToast();
  const { user } = useAuth();

  // ── Fetch engagements by role ────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const role = (user.role || '').toLowerCase();
        let list = [];

        if (role === 'analyst') {
          const res = await analystAPI.getDashboard();
          list = (res.data?.assigned_engagements || []).map(e => ({
            id: e.id,
            name: e.name || e.engagement_code || e.id,
            client_name: e.client_name,
            framework: e.framework,
            completion_percentage: e.completion_percentage,
          }));
        } else {
          const res = await auditorAPI.getDashboard();
          const rawList = res.data?.engagement_insights?.engagements
            || res.data?.pending_reviews?.map(r => ({
              id: r.engagement_id,
              name: r.engagement_name || r.engagement_id,
            }))
            || [];
          // Deduplicate
          const seen = new Set();
          list = rawList.filter(e => e.id && !seen.has(e.id) && seen.add(e.id));
        }

        setEngagements(list);
        if (list.length > 0) setSelectedEngagementId(list[0].id);
      } catch (err) {
        console.error('Engagements fetch error:', err);
        setError('Unable to load engagements.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [user]);

  // ── Fetch findings whenever engagement changes ───────────────────────────
  const loadFindings = useCallback(async (engId) => {
    if (!engId) return;
    setFindingsLoading(true);
    setError(null);
    setGaps([]);
    try {
      const res = await auditorAPI.getFindings(engId);
      const data = Array.isArray(res.data) ? res.data : [];
      const eng = engagements.find(e => e.id === engId);
      const enriched = data.map(f => ({
        ...f,
        _engagementId: engId,
        _engagementName: eng?.name || engId,
      }));
      setGaps(enriched);
      if (enriched.length === 0) {
        setError('No findings recorded for this engagement yet.');
      }
    } catch (err) {
      console.error('Findings fetch error:', err);
      setError('Unable to load findings.');
    } finally {
      setFindingsLoading(false);
    }
  }, [engagements]);

  useEffect(() => {
    loadFindings(selectedEngagementId);
    // also fetch engagement-level status for chevron
    let mounted = true;
    (async () => {
      if (!selectedEngagementId) {
        if (mounted) setEngStatus(null);
        return;
      }
      try {
        const s = await fetchEngagementStatus(selectedEngagementId);
        if (mounted) setEngStatus(s);
      } catch (err) {
        console.warn('Could not fetch engagement status', err);
        if (mounted) setEngStatus(null);
      }
    })();
    return () => { mounted = false; };
  }, [selectedEngagementId, loadFindings]);

  // ── Validate a single gap ────────────────────────────────────────────────
  const handleValidation = async (gapId, newStatus) => {
    const gap = gaps.find(g => g.id === gapId);
    setGaps(prev => prev.map(g => g.id === gapId ? { ...g, status: newStatus } : g));
    try {
      await auditorAPI.validateGap({
        gap_id: gapId,
        status: newStatus,
        comments: `${newStatus} for ${gap?.control || gapId}`,
      });
      if ((newStatus === 'rejected' || newStatus === 'gap_found') && gap) {
        const u = JSON.parse(localStorage.getItem('daakyi_user') || '{}');
        await advancedAiAPI.overrideConfidence({
          analysis_id: gap.id,
          control_id: gap.control,
          old_confidence: parseFloat(gap.aiConfidence) / 100 || 0.9,
          new_confidence: 0.0,
          reason: 'Manual rejection in Review State',
          user_id: u.id || 'unknown',
          framework_id: gap.framework_id || 'unknown_framework',
          control_family: gap.control_family || 'unknown_family',
          control_objective: gap.control_objective || 'unknown_objective',
          control_statement: gap.control_statement || gap.recommendation || 'no_statement',
        });
      }
      toast({
        title: newStatus === 'approved' || newStatus === 'ai_verified' ? 'Verified' : 'Flagged',
        description: `Status updated for ${gap?.control_name || gap?.control || gapId}`,
        variant: newStatus === 'rejected' || newStatus === 'gap_found' ? 'destructive' : 'default',
      });
    } catch {
      // Revert on error
      setGaps(prev => prev.map(g => g.id === gapId ? { ...g, status: gap?.status || 'pending' } : g));
      toast({ title: 'Error', description: 'Could not save decision. Please retry.', variant: 'destructive' });
    }
  };

  const handleAnalyzeEngagement = async () => {
    if (!selectedEngagementId) return;
    setAnalyzing(true);
    try {
      const res = await aiGapAnalysisAPI.analyzeEngagement(selectedEngagementId);
      toast({
        title: 'Analysis Complete',
        description: res.data.message || 'The AI has finished analyzing all items.',
      });
      loadFindings(selectedEngagementId);
    } catch (err) {
      console.error('Analysis error:', err);
      toast({
        title: 'Analysis Failed',
        description: 'AI could not process items at this time.',
        variant: 'destructive',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleApproveAll = async () => {
    const pending = gaps.filter(g => g.status === 'pending');
    if (pending.length === 0) return;
    setApproveAllLoading(true);
    toast({ title: 'Processing…', description: `Approving ${pending.length} items…` });
    try {
      const results = await Promise.allSettled(pending.map(g =>
        auditorAPI.validateGap({ gap_id: g.id, status: 'approved', comments: 'Batch approval' })
      ));

      const failures = results.filter(r => r.status === 'rejected');
      if (failures.length === 0) {
        setGaps(prev => prev.map(g => g.status === 'pending' ? { ...g, status: 'approved' } : g));
        toast({ title: 'Done', description: 'All pending items approved.' });
      } else {
        // Reload findings to reflect partial updates
        await loadFindings(selectedEngagementId);
        toast({ title: 'Partial Success', description: `${pending.length - failures.length} approved, ${failures.length} failed.`, variant: 'warning' });
      }
    } catch (err) {
      console.error('Approve all error:', err);
      toast({ title: 'Error', description: 'Batch approval failed.', variant: 'destructive' });
    } finally {
      setApproveAllLoading(false);
    }
  };

  // ── Derived stats ────────────────────────────────────────────────────────
  const visibleGaps = gaps.filter(g => g._engagementId === selectedEngagementId);
  const approvedCount = visibleGaps.filter(g => ['approved', 'ai_verified'].includes(g.status)).length;
  const pendingCount = visibleGaps.filter(g => g.status === 'pending').length;
  const pendingAiCount = visibleGaps.filter(g => g.status === 'pending_ai_analysis').length;
  const rejectedCount = visibleGaps.filter(g => ['rejected', 'gap_found'].includes(g.status)).length;
  const analysedGaps = visibleGaps.filter(g => g.status !== 'pending_ai_analysis');
  const avgConfidence = analysedGaps.length > 0
    ? Math.round(analysedGaps.reduce((a, g) => a + (parseFloat(g.aiConfidence) || 0), 0) / analysedGaps.length)
    : 0;
  const healthScore = visibleGaps.length > 0
    ? Math.round((approvedCount / visibleGaps.length) * 100)
    : 0;

  const TABS = [
    { id: 'all-reviews', label: 'All Reviews', count: visibleGaps.length },
    { id: 'gap-analysis', label: 'Critical Gaps', count: pendingCount + pendingAiCount },
    { id: 'pending-ai', label: 'Awaiting AI', count: pendingAiCount },
    { id: 'ai-mappings', label: 'AI Verified', count: approvedCount },
    { id: 'flagged', label: 'Flagged / Gaps', count: rejectedCount },
  ];

  const tabFilter = (g) => {
    if (selectedTab === 'all-reviews') return true;
    if (selectedTab === 'gap-analysis') return g.status === 'pending' || g.status === 'pending_ai_analysis';
    if (selectedTab === 'pending-ai') return g.status === 'pending_ai_analysis';
    if (selectedTab === 'ai-mappings') return g.status === 'ai_verified' || g.status === 'approved';
    if (selectedTab === 'flagged') return g.status === 'rejected' || g.status === 'gap_found';
    return true;
  };

  const STATUS_ORDER = { pending: 0, pending_ai_analysis: 1, ai_verified: 2, approved: 3, rejected: 4, gap_found: 4 };
  const displayedGaps = visibleGaps.filter(tabFilter).sort((a, b) =>
    (STATUS_ORDER[a.status] ?? 5) - (STATUS_ORDER[b.status] ?? 5)
  );

  const selectedEng = engagements.find(e => e.id === selectedEngagementId);

  // ── Loading state ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600 mb-4" />
        <p className="text-gray-600 font-medium">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">

      {/* Modal */}
      {showReviewerModal && (
        <AnalystSubmissionReviewer
          engagementId={selectedEngagementId}
          submissionId={selectedSubmissionId}
          onClose={() => { setShowReviewerModal(false); setSelectedSubmissionId(null); }}
          onReload={() => loadFindings(selectedEngagementId)}
        />
      )}

      <div className="max-w-7xl mx-auto">

        {/* ── Error Banner ── */}
        {error && (
          <div className="mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-500 text-yellow-800 rounded flex items-center justify-between">
            <div><AlertTriangle className="inline-block mr-2 h-4 w-4" />{error}</div>
            <Button size="sm" variant="outline" onClick={() => loadFindings(selectedEngagementId)}>
              <RefreshCw className="h-3.5 w-3.5 mr-1" /> Retry
            </Button>
          </div>
        )}

        {/* ── Page Header ── */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-blue-100 text-blue-800 border-blue-200">Phase 3: Review State</Badge>
                <Badge className="bg-green-100 text-green-800 border-green-200">Human Validation</Badge>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">
                Gap Review &amp; Remediation Validation
              </h1>
              <p className="text-gray-600">
                Review AI-analysed intake forms and evidence — validate, verify or flag each finding
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                AI Confidence: {avgConfidence}%
              </Badge>

              {/* Engagement selector */}
              <Select
                value={selectedEngagementId}
                onValueChange={(value) => {
                  setSelectedEngagementId(value);
                  setError(null);
                }}
              >
                <SelectTrigger className="w-[280px] bg-white border-gray-300 shadow-sm flex items-center gap-2 h-12 px-4 rounded-lg">
                  <Building2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <div className="flex flex-col items-start overflow-hidden">
                    <span className="text-[10px] text-gray-500 leading-none">Engagement</span>
                    <SelectValue placeholder="Select engagement" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {engagements.length === 0 ? (
                    <SelectItem value="none" disabled>No engagements found</SelectItem>
                  ) : (
                    engagements.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        <div className="flex flex-col">
                          <span className="font-medium text-sm">{e.name || e.id}</span>
                          {e.client_name && (
                            <span className="text-[10px] text-gray-500">{e.client_name} • {e.framework}</span>
                          )}
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                className="border-gray-300"
                onClick={() => loadFindings(selectedEngagementId)}
                disabled={findingsLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-1.5 ${findingsLoading ? 'animate-spin' : ''}`} />
                {findingsLoading ? 'Loading…' : 'Refresh'}
              </Button>

              <Button
                onClick={handleAnalyzeEngagement}
                disabled={analyzing || !selectedEngagementId}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {analyzing ? (
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                ) : (
                  <Bot className="h-4 w-4 mr-1.5" />
                )}
                Run Tokuro AI Analysis
              </Button>

              <Button
                onClick={handleApproveAll}
                disabled={pendingCount === 0 || approveAllLoading}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle className="h-4 w-4 mr-1.5" /> Approve All Pending
              </Button>
            </div>
          </div>
        </div>

        {/* ── Engagement Summary Strip ── */}
        {selectedEng && (
          <Card className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <BarChart3 className="h-6 w-6 text-blue-600" />
                  <div>
                    <h2 className="font-semibold text-gray-900">{selectedEng.name}</h2>
                    <p className="text-xs text-gray-500">
                      {selectedEng.client_name && `${selectedEng.client_name} · `}
                      {selectedEng.framework}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm text-gray-600">
                  <span><strong className="text-gray-900">{visibleGaps.length}</strong> total findings</span>
                  <span><strong className="text-green-700">{approvedCount}</strong> verified</span>
                  <span><strong className="text-orange-600">{pendingCount}</strong> need review</span>
                  <span><strong className="text-yellow-600">{pendingAiCount}</strong> pending AI</span>
                  {selectedEng.completion_percentage !== undefined && (
                    <span><strong className="text-blue-700">{selectedEng.completion_percentage}%</strong> complete</span>
                  )}
                </div>
              </div>
            </CardContent>
            {/* Chevron showing engagement stages derived from backend */}
            <div className="px-4 pb-4">
              <WorkflowChevron
                stages={['Planning', 'Intake', 'Evidence', 'Analysis', 'Auditor Review', 'Completed']}
                activeIndex={(() => {
                  const s = engStatus;
                  if (!s) return 0;
                  if (s.completion_percentage === 100) return 5;
                  if (s.inAuditorStage) return 4;
                  if (s.aiRun) return 3;
                  if (s.documentsFound) return 2;
                  if (s.formsFound) return 1;
                  return 0;
                })()}
              />
            </div>
          </Card>
        )}

        {/* ── Tabs ── */}
        <div className="mb-6">
          <div className="flex items-center gap-1 bg-white p-1 rounded-lg shadow-sm border overflow-x-auto">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${selectedTab === tab.id
                  ? 'bg-blue-100 text-blue-800 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                  }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <Badge className={`ml-2 text-xs ${tab.id === 'gap-analysis' && tab.count > 0
                    ? 'bg-red-100 text-red-800'
                    : tab.id === 'flagged'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-blue-100 text-blue-800'
                    }`}>
                    {tab.count}
                  </Badge>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Main content ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left: Findings list (2/3 width) */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  {selectedTab === 'gap-analysis'
                    ? <AlertTriangle className="h-5 w-5 text-red-600" />
                    : <CheckCircle className="h-5 w-5 text-blue-600" />}
                  {TABS.find(t => t.id === selectedTab)?.label}
                </CardTitle>
                <CardDescription>
                  {displayedGaps.length === 0
                    ? 'No items match this filter.'
                    : `${displayedGaps.length} finding${displayedGaps.length !== 1 ? 's' : ''} — click "Details" to expand any item`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {findingsLoading ? (
                  <div className="py-12 flex flex-col items-center gap-3 text-gray-400">
                    <Loader2 className="h-7 w-7 animate-spin" />
                    <p className="text-sm">Loading findings…</p>
                  </div>
                ) : displayedGaps.length === 0 ? (
                  <div className="py-10 text-center text-gray-500">
                    <ClipboardList className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">No findings here yet.</p>
                    <p className="text-sm mt-1">
                      {selectedEngagementId
                        ? 'Submissions will appear as analysts submit intake forms and evidence.'
                        : 'Please select an engagement above.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {displayedGaps.map(gap => (
                      <FindingCard
                        key={gap.id}
                        gap={gap}
                        onValidate={handleValidation}
                        onReview={(id) => { setSelectedSubmissionId(id); setShowReviewerModal(true); }}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right: Summary + Collaboration (1/3 width) */}
          <div className="space-y-4">

            {/* Stat cards */}
            {[
              { label: 'Verified / Approved', value: approvedCount, bg: 'bg-green-50 border-green-100', vCls: 'text-green-700' },
              { label: 'Pending Review', value: pendingCount, bg: 'bg-orange-50 border-orange-100', vCls: 'text-orange-700' },
              { label: 'Awaiting AI', value: pendingAiCount, bg: 'bg-amber-50 border-amber-100', vCls: 'text-amber-700' },
              { label: 'Flagged / Gaps', value: rejectedCount, bg: 'bg-red-50 border-red-100', vCls: 'text-red-700' },
            ].map(({ label, value, bg, vCls }) => (
              <div key={label} className={`rounded-lg border p-4 text-center ${bg}`}>
                <div className={`text-2xl font-bold ${vCls}`}>{value}</div>
                <p className="text-xs text-gray-600 mt-0.5">{label}</p>
              </div>
            ))}

            {/* Health score */}
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Review Health Score</p>
                <div className={`text-3xl font-bold ${healthScore >= 70 ? 'text-green-700' : healthScore >= 40 ? 'text-blue-700' : 'text-orange-600'}`}>
                  {healthScore}%
                </div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${healthScore >= 70 ? 'bg-green-500' : healthScore >= 40 ? 'bg-blue-500' : 'bg-orange-400'}`}
                    style={{ width: `${healthScore}%` }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Collaboration Notes */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <MessageSquare className="h-4 w-4 text-blue-600" />
                  Collaboration Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 rounded-lg bg-purple-50 border border-purple-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                      <User className="h-3 w-3" /> AI Assistant
                    </span>
                    <span className="text-xs text-gray-400">System</span>
                  </div>
                  <p className="text-xs text-gray-700">
                    {visibleGaps.length > 0
                      ? `${visibleGaps.length} findings loaded for this engagement. ${pendingCount > 0 ? `${pendingCount} require human validation.` : 'All findings have been reviewed.'}`
                      : 'No findings yet for this engagement.'}
                  </p>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder="Add a validation note…"
                      className="flex-1 px-2.5 py-1.5 border border-gray-300 rounded-md text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-2.5">
                      <MessageSquare className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Generate Report CTA */}
            <Card className={`${pendingCount === 0 ? 'border-blue-200 bg-blue-50' : 'border-gray-200'}`}>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 text-sm mb-1">
                  {pendingCount === 0 ? '✅ Ready for Report' : `${pendingCount} gaps still need review`}
                </h3>
                <p className="text-xs text-gray-600 mb-3">
                  {pendingCount === 0
                    ? 'All findings have been reviewed. You can generate the final report.'
                    : 'Complete all pending reviews before generating the final report.'}
                </p>
                <Button
                  className={`w-full text-white text-sm ${pendingCount === 0 ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400 cursor-not-allowed'}`}
                  disabled={pendingCount > 0 || reportGenerating}
                  onClick={async () => {
                    if (pendingCount > 0) return;
                    // generate final report for this engagement
                    setReportGenerating(true);
                    try {
                      const token = localStorage.getItem('daakyi_token') || localStorage.getItem('authToken') || localStorage.getItem('daakyi_session_id');
                      const body = {
                        name: `Final Report - ${selectedEng?.name || selectedEngagementId}`,
                        description: `Final engagement report for ${selectedEng?.name || selectedEngagementId}`,
                        assessment_id: selectedEngagementId,
                        report_type: 'assessment_summary',
                        report_format: 'pdf',
                        template_id: null,
                        include_tokuro_ai: true,
                        include_executive_summary: true,
                        include_remediation_plan: true,
                        custom_branding: {}
                      };

                      const resp = await fetch(`${process.env.REACT_APP_BACKEND_URL || ''}/api/reports/generate`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          ...(token ? { Authorization: `Bearer ${token}` } : {}),
                        },
                        body: JSON.stringify(body)
                      });

                      if (!resp.ok) {
                        const txt = await resp.text();
                        console.error('Report generation failed:', txt);
                        toast({ title: 'Error', description: 'Report generation failed.', variant: 'destructive' });
                        return;
                      }

                      const data = await resp.json();
                      const reportId = data.report_id;
                      toast({ title: 'Report Generation Started', description: 'Your report is being prepared. This may take up to 60 seconds…' });

                      // Poll /api/reports/{reportId}/status until completed
                      let isReady = false;
                      let attempts = 0;
                      const maxAttempts = 30; // poll every 2s, max 60s total

                      while (!isReady && attempts < maxAttempts) {
                        await new Promise(resolve => setTimeout(resolve, 2000));
                        attempts++;

                        try {
                          const statusResp = await fetch(
                            `${process.env.REACT_APP_BACKEND_URL || ''}/api/reports/${reportId}/status`,
                            { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } }
                          );

                          if (statusResp.ok) {
                            const statusData = await statusResp.json();
                            if (statusData.status === 'completed') {
                              isReady = true;
                              // Trigger authenticated download via fetch (preserve Authorization header)
                              try {
                                const downloadResp = await fetch(
                                  `${process.env.REACT_APP_BACKEND_URL || ''}/api/reports/${reportId}/download`,
                                  { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } }
                                );

                                if (!downloadResp.ok) {
                                  const txt = await downloadResp.text();
                                  throw new Error(txt || 'Failed to download report');
                                }

                                const blob = await downloadResp.blob();
                                const url = window.URL.createObjectURL(blob);
                                const link = document.createElement('a');
                                link.href = url;
                                link.download = `Final_Report_${selectedEngagementId}.pdf`;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                                window.URL.revokeObjectURL(url);

                                toast({ title: '✅ Report Ready', description: 'Your PDF report has been downloaded.' });
                              } catch (dlErr) {
                                console.error('Download failed:', dlErr);
                                toast({ title: 'Download Error', description: dlErr.message || 'Could not download report.', variant: 'destructive' });
                              }
                            } else if (statusData.status === 'failed') {
                              throw new Error(statusData.error_message || 'Report generation failed on the server.');
                            }
                          }
                        } catch (pollErr) {
                          if (pollErr.message && pollErr.message.includes('failed on the server')) throw pollErr;
                          // Network hiccup – keep polling
                          console.warn(`Poll attempt ${attempts} failed:`, pollErr);
                        }
                      }

                      if (!isReady) {
                        toast({
                          title: 'Still Generating',
                          description: 'The report is taking longer than expected. Check back in the reports section shortly.',
                          variant: 'default'
                        });
                      }

                    } catch (err) {
                      console.error('Generate final report error:', err);
                      toast({ title: 'Error', description: err.message || 'Could not generate report.', variant: 'destructive' });
                    } finally {
                      setReportGenerating(false);
                    }
                  }}
                >
                  {reportGenerating ? <RefreshCw className="h-4 w-4 mr-1.5 animate-spin" /> : <Eye className="h-4 w-4 mr-1.5" />}
                  {reportGenerating ? 'Generating Report...' : 'Generate Final Report'}
                </Button>
              </CardContent>
            </Card>

          </div>
        </div>

      </div>
    </div>
  );
};

export default ReviewState;