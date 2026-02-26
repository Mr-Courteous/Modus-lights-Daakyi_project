import React, { useEffect, useState, useCallback } from 'react';
import {
  FileText, Download, Share, TrendingUp, AlertTriangle,
  CheckCircle, BarChart3, Clock, RefreshCw, ChevronRight,
  ArrowLeft, Layers,
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Card, CardContent, CardDescription,
  CardHeader, CardTitle
} from '../ui/card';
import { analystAPI, auditorAPI } from '../../services/api';

// ─── Status helpers ───────────────────────────────────────────────────────────
const STATUS_META = {
  ai_verified: { label: 'AI Verified', color: 'bg-green-100  text-green-800  border-green-200' },
  pending: { label: 'Pending Review', color: 'bg-blue-100   text-blue-800   border-blue-200' },
  pending_ai_analysis: { label: 'Processing', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  approved: { label: 'Approved', color: 'bg-green-100  text-green-800  border-green-200' },
  requires_revision: { label: 'Needs Revision', color: 'bg-red-100    text-red-800    border-red-200' },
  under_review: { label: 'Under Review', color: 'bg-purple-100 text-purple-800 border-purple-200' },
};
const statusMeta = (s) =>
  STATUS_META[s] || { label: s || 'Unknown', color: 'bg-gray-100 text-gray-800 border-gray-200' };

// ─── tiny helpers ─────────────────────────────────────────────────────────────
const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

// ─── Component ────────────────────────────────────────────────────────────────
const AssessmentReport = () => {
  // ── state ──────────────────────────────────────────────────────────────────
  const [dashboard, setDashboard] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedEng, setSelectedEng] = useState(null);   // engagement object
  const [findings, setFindings] = useState([]);
  const [loadingFindings, setLoadingFindings] = useState(false);
  const [findingsError, setFindingsError] = useState(null);

  // ── fetch engagement list ──────────────────────────────────────────────────
  const fetchList = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoadingList(true);
    setListError(null);
    try {
      const res = await analystAPI.getDashboard();
      setDashboard(res.data);
    } catch (err) {
      console.error('AssessmentReport list error:', err);
      setListError('Failed to load engagements. Please try again.');
    } finally {
      setLoadingList(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchList(); }, [fetchList]);

  // ── fetch findings for selected engagement ─────────────────────────────────
  const openEngagement = async (eng) => {
    setSelectedEng(eng);
    setFindings([]);
    setFindingsError(null);
    setLoadingFindings(true);
    try {
      const res = await auditorAPI.getFindings(eng.id);
      setFindings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('AssessmentReport findings error:', err);
      setFindingsError('Failed to load findings for this engagement.');
    } finally {
      setLoadingFindings(false);
    }
  };

  const closeDetail = () => {
    setSelectedEng(null);
    setFindings([]);
    setFindingsError(null);
  };

  // ── derived ────────────────────────────────────────────────────────────────
  const engagements = dashboard?.assigned_engagements || [];
  const overview = dashboard?.analyst_overview || {};

  // Detail-level stats
  const totalF = findings.length;
  const verified = findings.filter(f => f.status === 'ai_verified').length;
  const processing = findings.filter(f => f.status === 'pending_ai_analysis').length;
  const needsAttn = findings.filter(f => ['pending', 'under_review', 'requires_revision'].includes(f.status)).length;
  const avgConf = totalF
    ? Math.round(findings.reduce((s, f) => s + (f.aiConfidence || 0), 0) / totalF)
    : 0;

  // ── loading / error guards ─────────────────────────────────────────────────
  if (loadingList) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mx-auto mb-3" />
          <p className="text-gray-600 font-medium">Loading your engagements…</p>
        </div>
      </div>
    );
  }

  if (listError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md w-full border-red-200">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="h-10 w-10 text-red-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Failed to Load</h3>
            <p className="text-sm text-gray-600 mb-4">{listError}</p>
            <Button onClick={() => fetchList()} className="bg-blue-600 hover:bg-blue-700 text-white">
              <RefreshCw className="h-4 w-4 mr-2" /> Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // DETAIL VIEW
  // ══════════════════════════════════════════════════════════════════════════
  if (selectedEng) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-5xl mx-auto">

          {/* Back + header */}
          <div className="mb-6">
            <button
              onClick={closeDetail}
              className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 mb-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to all engagements
            </button>

            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge className="bg-green-100 text-green-800 border-green-200">Phase 4: Report</Badge>
                  <Badge className="bg-gray-100 text-gray-700 border-gray-200 font-mono text-xs">
                    {selectedEng.engagement_code}
                  </Badge>
                </div>
                <h1 className="text-2xl font-bold text-gray-900">{selectedEng.name}</h1>
                <p className="text-gray-500 text-sm mt-0.5">
                  {selectedEng.client_name} · {selectedEng.framework}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  className="border-gray-300"
                  onClick={() => openEngagement(selectedEng)}
                  disabled={loadingFindings}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loadingFindings ? 'animate-spin' : ''}`} />
                  {loadingFindings ? 'Loading…' : 'Refresh'}
                </Button>
                <Button variant="outline" className="border-gray-300">
                  <Share className="h-4 w-4 mr-2" /> Share
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Download className="h-4 w-4 mr-2" /> Export PDF
                </Button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4 flex items-center gap-3">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-blue-500 transition-all duration-500"
                  style={{ width: `${selectedEng.completion_percentage}%` }}
                />
              </div>
              <span className="text-sm text-gray-600 shrink-0">
                {selectedEng.completion_percentage}% complete
              </span>
            </div>
          </div>

          {/* KPI pills */}
          {!loadingFindings && !findingsError && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                { icon: TrendingUp, value: `${avgConf}%`, label: 'Avg Confidence', color: 'text-green-600' },
                { icon: CheckCircle, value: verified, label: 'AI Verified', color: 'text-blue-600' },
                { icon: AlertTriangle, value: needsAttn, label: 'Needs Attention', color: 'text-orange-500' },
                { icon: Clock, value: processing, label: 'Processing', color: 'text-yellow-500' },
              ].map(({ icon: Icon, value, label, color }) => (
                <Card key={label}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <Icon className={`h-6 w-6 shrink-0 ${color}`} />
                    <div>
                      <div className="text-xl font-bold text-gray-900">{value}</div>
                      <div className="text-xs text-gray-500">{label}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Findings */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Layers className="h-5 w-5 text-blue-600" />
                AI Findings &amp; Review State
              </CardTitle>
              <CardDescription>
                {totalF} finding{totalF !== 1 ? 's' : ''} from intake forms and evidence analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingFindings ? (
                <div className="py-12 flex flex-col items-center gap-3 text-gray-400">
                  <RefreshCw className="h-7 w-7 animate-spin" />
                  <p className="text-sm">Fetching AI findings…</p>
                </div>
              ) : findingsError ? (
                <div className="py-8 text-center">
                  <AlertTriangle className="h-8 w-8 text-red-400 mx-auto mb-2" />
                  <p className="text-sm text-red-500">{findingsError}</p>
                  <Button
                    variant="outline"
                    className="mt-3 border-gray-300 text-sm"
                    onClick={() => openEngagement(selectedEng)}
                  >
                    Retry
                  </Button>
                </div>
              ) : findings.length === 0 ? (
                <div className="py-10 text-center text-gray-500">
                  <FileText className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No findings recorded for this engagement yet.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {findings.map((finding, idx) => {
                    const meta = statusMeta(finding.status);
                    return (
                      <div
                        key={finding.id || idx}
                        className="flex items-start justify-between p-3.5 rounded-lg border border-gray-100 bg-gray-50 hover:bg-white hover:shadow-sm transition-all"
                      >
                        <div className="flex-1 min-w-0 mr-4">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <span className="text-xs font-mono text-blue-600">
                              {finding.control_id || '—'}
                            </span>
                            {finding.source_type && (
                              <span className="text-xs text-gray-400 capitalize">
                                ({finding.source_type.replace(/_/g, ' ')})
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-800 font-medium">
                            {finding.control_name || finding.description || 'No description'}
                          </p>
                          {finding.recommendation &&
                            finding.recommendation !== finding.description && (
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                                <span className="font-semibold">Rec:</span>{' '}
                                {finding.recommendation}
                              </p>
                            )}
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <Badge className={`${meta.color} text-xs`}>{meta.label}</Badge>
                          {finding.aiConfidence > 0 && (
                            <span className="text-xs text-gray-400">
                              {finding.aiConfidence}% conf.
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // LIST VIEW (default)
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-green-100 text-green-800 border-green-200">Phase 4: Report</Badge>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">AI Review Summary</Badge>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Assessment Report</h1>
            <p className="text-gray-500 mt-1">
              Select an engagement below to view its AI review state and findings.
            </p>
          </div>
          <Button
            variant="outline"
            className="border-gray-300 mt-1"
            onClick={() => fetchList(true)}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>

        {/* Overall summary strip */}
        {Object.keys(overview).length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {[
              { label: 'Engagements', value: overview.assigned_engagements || 0 },
              { label: 'Forms Submitted', value: overview.total_forms_submitted || 0 },
              { label: 'Evidence Files', value: overview.total_evidence_uploaded || 0 },
              { label: 'Avg Completion', value: `${overview.avg_completion_rate || 0}%` },
            ].map(({ label, value }) => (
              <Card key={label}>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-gray-900">{value}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Engagement cards */}
        {engagements.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center text-gray-400">
              <BarChart3 className="h-12 w-12 mx-auto mb-3" />
              <p className="font-medium text-gray-500">No engagements assigned to your account yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {engagements.map((eng) => {
              const meta = statusMeta(eng.status);
              return (
                <Card
                  key={eng.id}
                  className="cursor-pointer hover:shadow-md hover:border-blue-200 transition-all duration-200 group"
                  onClick={() => openEngagement(eng)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      {/* Left info */}
                      <div className="flex-1 min-w-0 mr-4">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold text-gray-900 text-base group-hover:text-blue-700 transition-colors">
                            {eng.name}
                          </span>
                          <span className="text-xs font-mono text-gray-400">
                            {eng.engagement_code}
                          </span>
                          <Badge className={`${meta.color} text-xs`}>{meta.label}</Badge>
                        </div>
                        <p className="text-sm text-gray-500 mb-3">
                          {eng.client_name} · {eng.framework}
                        </p>

                        {/* Inline stats */}
                        <div className="flex items-center gap-5 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <FileText className="h-3.5 w-3.5" />
                            {eng.completed_forms} / {eng.total_controls} controls
                          </span>
                          <span className="flex items-center gap-1">
                            <Layers className="h-3.5 w-3.5" />
                            {eng.evidence_count} evidence file{eng.evidence_count !== 1 ? 's' : ''}
                          </span>
                        </div>

                        {/* Progress bar */}
                        <div className="mt-3 flex items-center gap-3">
                          <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full transition-all duration-500 ${eng.completion_percentage >= 80
                                  ? 'bg-green-500'
                                  : eng.completion_percentage >= 40
                                    ? 'bg-blue-500'
                                    : 'bg-orange-400'
                                }`}
                              style={{ width: `${eng.completion_percentage}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500 shrink-0">
                            {eng.completion_percentage}%
                          </span>
                        </div>
                      </div>

                      {/* Right CTA */}
                      <div className="shrink-0 flex flex-col items-end gap-2">
                        <div className="flex items-center gap-1.5 text-blue-600 text-sm font-medium group-hover:gap-2.5 transition-all">
                          View Findings <ChevronRight className="h-4 w-4" />
                        </div>
                        <span className="text-xs text-gray-400">
                          {eng.target_quarter}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default AssessmentReport;