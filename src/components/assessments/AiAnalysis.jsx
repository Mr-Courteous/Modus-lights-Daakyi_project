import React, { useState, useEffect, useCallback } from 'react';
import {
  Bot, TrendingUp, Target, AlertTriangle, CheckCircle,
  Eye, Upload, Play, FileText, ClipboardList, RefreshCw,
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Card, CardContent, CardDescription,
  CardHeader, CardTitle
} from '../ui/card';
import { analystAPI, aiGapAnalysisAPI } from '../../services/api';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '../ui/select';

// ─── status label helpers ────────────────────────────────────────────────────
const FORM_STATUS = {
  submitted: { label: 'Submitted', color: 'bg-green-100  text-green-800  border-green-200' },
  draft: { label: 'Draft', color: 'bg-gray-100   text-gray-700   border-gray-200' },
  needs_revision: { label: 'Needs Revision', color: 'bg-red-100    text-red-800    border-red-200' },
  approved: { label: 'Approved', color: 'bg-blue-100   text-blue-800   border-blue-200' },
};
const formStatus = (s) =>
  FORM_STATUS[s] || { label: s || 'Unknown', color: 'bg-gray-100 text-gray-700 border-gray-200' };

const AiAnalysis = () => {
  const [analysisStatus, setAnalysisStatus] = useState('ready');
  const [analysisResults, setAnalysisResults] = useState(null);
  const [error, setError] = useState(null);

  const [engagements, setEngagements] = useState([]);
  const [selectedEngagementId, setSelectedEngagementId] = useState('');
  const [engagementsLoading, setEngagementsLoading] = useState(true);
  const [engagementsError, setEngagementsError] = useState(null);

  // Evidence docs
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [documentsError, setDocumentsError] = useState(null);

  // Intake forms
  const [intakeForms, setIntakeForms] = useState([]);
  const [formsLoading, setFormsLoading] = useState(false);
  const [formsError, setFormsError] = useState(null);

  // ── fetch engagement list ──────────────────────────────────────────────────
  useEffect(() => {
    const fetchEngagements = async () => {
      setEngagementsLoading(true);
      setEngagementsError(null);
      try {
        const response = await analystAPI.getDashboard();
        if (response.data?.assigned_engagements) {
          setEngagements(response.data.assigned_engagements);
          const savedId = localStorage.getItem('currentEngagementId');
          const first = response.data.assigned_engagements[0]?.id;
          setSelectedEngagementId(
            savedId && response.data.assigned_engagements.some(e => e.id === savedId)
              ? savedId
              : first || ''
          );
        }
      } catch {
        setEngagementsError('Failed to fetch assigned engagements.');
      } finally {
        setEngagementsLoading(false);
      }
    };
    fetchEngagements();
  }, []);

  // ── fetch docs + forms whenever engagement changes ─────────────────────────
  const fetchEvidenceAndForms = useCallback(async (engId) => {
    if (!engId) {
      setUploadedFiles([]);
      setIntakeForms([]);
      return;
    }

    // Evidence docs
    setDocumentsLoading(true);
    setDocumentsError(null);
    analystAPI.getEngagementEvidence(engId)
      .then(r => setUploadedFiles(Array.isArray(r.data?.evidence_files) ? r.data.evidence_files : []))
      .catch(() => { setDocumentsError('Failed to fetch uploaded documents.'); setUploadedFiles([]); })
      .finally(() => setDocumentsLoading(false));

    // Intake forms
    setFormsLoading(true);
    setFormsError(null);
    analystAPI.getIntakeForms(engId)
      .then(r => setIntakeForms(Array.isArray(r.data?.intake_forms) ? r.data.intake_forms : []))
      .catch(() => { setFormsError('Failed to fetch intake forms.'); setIntakeForms([]); })
      .finally(() => setFormsLoading(false));
  }, []);

  useEffect(() => {
    setAnalysisStatus('ready');
    setAnalysisResults(null);
    setError(null);
    fetchEvidenceAndForms(selectedEngagementId);
  }, [selectedEngagementId, fetchEvidenceAndForms]);

  // ── run analysis ───────────────────────────────────────────────────────────
  const runTokuroAnalysis = async () => {
    if (!selectedEngagementId) {
      setError('Please select an engagement first.');
      return;
    }
    setAnalysisStatus('processing');
    setError(null);
    try {
      // 1. Trigger the proactive background analysis for all items in the engagement
      await aiGapAnalysisAPI.analyzeEngagement(selectedEngagementId);

      // 2. Fetch the summarized gap analysis results for display
      const response = await aiGapAnalysisAPI.analyzeGaps({
        engagement_id: selectedEngagementId,
        analysis_scope: 'comprehensive',
        include_cost_analysis: true,
        minimum_risk_threshold: 0.0,
        prioritize_by: 'risk_score',
      });

      if (response.data?.success) {
        setAnalysisResults(response.data);
        setAnalysisStatus('completed');
      } else {
        throw new Error('Analysis failed to complete successfully');
      }
    } catch (err) {
      console.error('AI Analysis failed:', err);
      setError('Failed to run Tokuro AI analysis. Please try again.');
      setAnalysisStatus('ready');
    }
  };

  // ── total items queued for analysis ───────────────────────────────────────
  const totalItems = uploadedFiles.length + intakeForms.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">

        {/* ── Page Header ──────────────────────────────────────────────────── */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                  Phase 2: Map (AI Analysis)
                </Badge>
                <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                  <Bot className="h-3 w-3 mr-1" /> Powered by Tokuro AI
                </Badge>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Tokuro AI Analysis &amp; Maturity Scoring
              </h1>
              <p className="text-lg text-gray-600 mb-4">
                DAAKYI's proprietary AI engine — analyses both uploaded documents
                and submitted intake forms for complete compliance coverage
              </p>

              {/* Engagement Selector */}
              <div className="max-w-md bg-white p-4 rounded-xl shadow-sm border border-purple-100">
                <label className="block text-sm font-semibold text-purple-900 mb-2 flex items-center">
                  <Target className="h-4 w-4 mr-2" />
                  Select Engagement for AI Processing
                </label>
                {engagementsLoading ? (
                  <div className="text-purple-600 text-sm py-2">Loading assigned engagements...</div>
                ) : engagementsError ? (
                  <div className="text-red-600 text-sm py-2">{engagementsError}</div>
                ) : (
                  <Select
                    value={selectedEngagementId}
                    onValueChange={(value) => {
                      setSelectedEngagementId(value);
                      localStorage.setItem('currentEngagementId', value);
                    }}
                  >
                    <SelectTrigger className="w-full bg-gray-50 border-purple-100 focus:ring-purple-500">
                      <SelectValue placeholder="Choose an engagement..." />
                    </SelectTrigger>
                    <SelectContent>
                      {engagements.map((eng) => (
                        <SelectItem key={eng.id} value={eng.id}>
                          <div className="flex flex-col">
                            <span className="font-medium">{eng.name}</span>
                            <span className="text-xs text-gray-500">{eng.framework} • {eng.client_name}</span>
                          </div>
                        </SelectItem>
                      ))}
                      {engagements.length === 0 && (
                        <SelectItem value="none" disabled>No assignments found</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                )}

                <Button
                  className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => {
                    setAnalysisStatus('ready');
                    setAnalysisResults(null);
                    setError(null);
                    fetchEvidenceAndForms(selectedEngagementId);
                  }}
                  disabled={!selectedEngagementId}
                >
                  <RefreshCw className="h-4 w-4 mr-2" /> Reload Content
                </Button>
              </div>
            </div>

            {/* Run / status badge */}
            <div className="flex items-center space-x-3">
              {analysisStatus === 'ready' && (
                <Button
                  onClick={runTokuroAnalysis}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-8 h-12 rounded-xl shadow-lg shadow-purple-200 transition-all hover:scale-105 active:scale-95"
                  disabled={!selectedEngagementId}
                >
                  <Play className="h-5 w-5 mr-2" /> Run Tokuro AI Analysis
                </Button>
              )}
              {analysisStatus === 'processing' && (
                <Badge className="bg-orange-100 text-orange-800 border-orange-200 animate-pulse">
                  Tokuro AI Processing...
                </Badge>
              )}
              {analysisStatus === 'completed' && (
                <Badge className="bg-green-100 text-green-800 border-green-200">
                  Tokuro AI Complete
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* ── Error ──────────────────────────────────────────────────────────── */}
        {error && (
          <Card className="mb-8 bg-red-50 border-red-200">
            <CardContent className="p-4 flex items-center space-x-3 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              <p>{error}</p>
            </CardContent>
          </Card>
        )}

        {/* ── Processing State ───────────────────────────────────────────────── */}
        {analysisStatus === 'processing' && (
          <Card className="mb-8 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600" />
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Tokuro AI Processing</h3>
                    <p className="text-gray-600">
                      Analysing {uploadedFiles.length} document{uploadedFiles.length !== 1 ? 's' : ''} and{' '}
                      {intakeForms.length} intake form{intakeForms.length !== 1 ? 's' : ''} across compliance frameworks…
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-purple-600">GPT-4 Powered</p>
                  <p className="text-xs text-gray-500">Est. completion: 30 seconds</p>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>Analysis Progress</span>
                  <span>78%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-1000"
                    style={{ width: '78%' }}
                  />
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Processing intake forms and evidence documents…
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ── Results ───────────────────────────────────────────────────────── */}
        {analysisStatus === 'completed' && analysisResults && (
          <>
            {/* KPI cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-700">Tokuro AI Score</p>
                      <p className="text-3xl font-bold text-blue-900">
                        {Math.round((10 - analysisResults.overall_risk_score) * 10)}%
                      </p>
                      <p className="text-xs text-blue-600">
                        {analysisResults.overall_risk_score < 3 ? 'Advanced' : analysisResults.overall_risk_score < 6 ? 'Intermediate' : 'Basic'} Level
                      </p>
                    </div>
                    <Target className="h-12 w-12 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-50 to-green-100">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-700">Frameworks Analyzed</p>
                      <p className="text-3xl font-bold text-green-900">{analysisResults.frameworks_analyzed.length}</p>
                      <p className="text-xs text-green-600">Total Frameworks</p>
                    </div>
                    <CheckCircle className="h-12 w-12 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-orange-100">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-orange-700">Total Gaps</p>
                      <p className="text-3xl font-bold text-orange-900">{analysisResults.total_gaps_identified}</p>
                      <p className="text-xs text-orange-600">{analysisResults.gaps_by_severity.critical} Critical</p>
                    </div>
                    <AlertTriangle className="h-12 w-12 text-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-700">Risk Score</p>
                      <p className="text-3xl font-bold text-purple-900">{analysisResults.overall_risk_score}</p>
                      <p className="text-xs text-purple-600">Scale of 0-10</p>
                    </div>
                    <Bot className="h-12 w-12 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Framework Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-blue-600" />
                    <span>Tokuro AI Gaps by Framework</span>
                  </CardTitle>
                  <CardDescription>Gaps identified from documents and intake forms</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {analysisResults.frameworks_analyzed.map((framework) => {
                      const frameworkGaps = analysisResults.gaps.filter(g => g.affected_frameworks.includes(framework));
                      const maxRisk = frameworkGaps.length > 0 ? Math.max(...frameworkGaps.map(g => g.risk_score)) : 0;
                      return (
                        <div key={framework} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <h3 className="font-medium text-gray-900">{framework}</h3>
                              <Badge className={
                                maxRisk < 3
                                  ? 'bg-green-100 text-green-800 border-green-200'
                                  : maxRisk < 7
                                    ? 'bg-orange-100 text-orange-800 border-orange-200'
                                    : 'bg-red-100 text-red-800 border-red-200'
                              }>
                                {frameworkGaps.length} Gaps
                              </Badge>
                            </div>
                            <span className="text-sm text-gray-600">Peak Risk: {maxRisk}/10</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all duration-500 ${maxRisk < 3 ? 'bg-green-500' : maxRisk < 7 ? 'bg-orange-500' : 'bg-red-500'
                                }`}
                              style={{ width: `${(maxRisk / 10) * 100}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                    {analysisResults.frameworks_analyzed.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        No frameworks identified in the analysis.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* AI Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    <span>Tokuro AI Insights</span>
                  </CardTitle>
                  <CardDescription>AI-generated insights from documents and intake forms</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysisResults.ai_insights.map((insight, i) => (
                      <div key={i} className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start space-x-3">
                        <Bot className="h-5 w-5 text-blue-600 mt-0.5" />
                        <p className="text-sm text-blue-900 font-medium">{insight}</p>
                      </div>
                    ))}
                    <div className="pt-4 border-t border-gray-100">
                      <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                        <AlertTriangle className="h-4 w-4 mr-2 text-orange-500" />
                        Top Identified Gaps
                      </h4>
                      <div className="space-y-3">
                        {analysisResults.gaps.slice(0, 3).map((gap, i) => (
                          <div key={i} className="p-3 bg-red-50 border border-red-100 rounded-md">
                            <div className="flex items-center justify-between mb-1">
                              <h5 className="text-xs font-bold text-red-900">{gap.title}</h5>
                              <Badge className={
                                gap.severity === 'critical' ? 'bg-red-600' :
                                  gap.severity === 'high' ? 'bg-orange-600' : 'bg-yellow-600'
                              }>
                                {gap.severity}
                              </Badge>
                            </div>
                            <p className="text-[10px] text-red-800 line-clamp-2">{gap.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Remediation Pathways */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bot className="h-5 w-5 text-purple-600" />
                  <span>Tokuro AI Remediation Pathways</span>
                </CardTitle>
                <CardDescription>Strategic remediation plans for identified compliance gaps</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {analysisResults.remediation_pathways.map((pathway, i) => (
                    <div key={i} className="p-5 bg-white border border-purple-100 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900">{pathway.name}</h3>
                        <Badge className="bg-purple-600 text-white">Impact: {pathway.risk_reduction_score}/10</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">{pathway.description}</p>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-medium text-gray-500">
                          <span>Effort: {pathway.total_effort_days} Days</span>
                          <span>Prob: {Math.round(pathway.success_probability * 100)}%</span>
                        </div>
                        <div className="border-t pt-3">
                          <h4 className="text-xs font-bold text-purple-700 mb-2 uppercase tracking-wider">Plan Highlights:</h4>
                          <ul className="space-y-2">
                            {pathway.phases.slice(0, 2).map((phase, pIdx) => (
                              <li key={pIdx} className="text-xs text-gray-700 flex items-start">
                                <span className="mr-2 text-purple-500 font-bold">P{phase.phase}:</span>
                                <span>{phase.name} ({phase.duration_days}d)</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                  {analysisResults.remediation_pathways.length === 0 && (
                    <div className="col-span-2 text-center py-10 bg-gray-50 rounded-lg border border-dashed text-gray-500">
                      No specific remediation pathways generated yet.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* ── Ready State: Documents + Intake Forms ─────────────────────────── */}
        {analysisStatus === 'ready' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

            {/* Evidence Documents */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2 text-base">
                  <Upload className="h-5 w-5 text-blue-600" />
                  <span>Evidence Documents</span>
                  {!documentsLoading && (
                    <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs ml-auto">
                      {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''}
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  Uploaded documents queued for Tokuro AI analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                {documentsLoading ? (
                  <div className="flex items-center gap-2 py-6 text-purple-600 text-sm">
                    <RefreshCw className="h-4 w-4 animate-spin" /> Loading documents…
                  </div>
                ) : documentsError ? (
                  <div className="text-red-600 text-sm py-2">{documentsError}</div>
                ) : uploadedFiles.length === 0 ? (
                  <div className="py-8 text-center text-gray-400">
                    <FileText className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">No documents uploaded for this engagement.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {uploadedFiles.map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <div className="flex items-center space-x-3 min-w-0">
                          <FileText className="h-7 w-7 text-blue-500 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 text-sm truncate">{file.filename || file.name}</p>
                            <p className="text-xs text-gray-500">
                              {file.size ? `${(file.size / 1024 / 1024).toFixed(2)} MB · ` : ''}
                              Ready for AI analysis
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-purple-100 text-purple-800 border-purple-200 shrink-0">Tokuro Ready</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Intake Forms */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2 text-base">
                  <ClipboardList className="h-5 w-5 text-purple-600" />
                  <span>Intake Forms</span>
                  {!formsLoading && (
                    <Badge className="bg-purple-100 text-purple-800 border-purple-200 text-xs ml-auto">
                      {intakeForms.length} form{intakeForms.length !== 1 ? 's' : ''}
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  Submitted control assessments included in AI analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                {formsLoading ? (
                  <div className="flex items-center gap-2 py-6 text-purple-600 text-sm">
                    <RefreshCw className="h-4 w-4 animate-spin" /> Loading intake forms…
                  </div>
                ) : formsError ? (
                  <div className="text-red-600 text-sm py-2">{formsError}</div>
                ) : intakeForms.length === 0 ? (
                  <div className="py-8 text-center text-gray-400">
                    <ClipboardList className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">No intake forms submitted for this engagement.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {intakeForms.map((form, i) => {
                      const meta = formStatus(form.status);
                      const conf = form.ai_confidence_score;
                      return (
                        <div key={form.id || i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                          <div className="flex items-center space-x-3 min-w-0">
                            <ClipboardList className="h-7 w-7 text-purple-500 shrink-0" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-xs font-mono text-purple-600">{form.control_id || '—'}</span>
                              </div>
                              <p className="font-medium text-gray-900 text-sm truncate">
                                {form.control_title || form.control_id || 'Unnamed Control'}
                              </p>
                              {conf != null && (
                                <p className="text-xs text-gray-500">
                                  AI confidence: {Math.round(parseFloat(conf) * 100)}%
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <Badge className={`${meta.color} text-xs`}>{meta.label}</Badge>
                            <Badge className="bg-purple-100 text-purple-800 border-purple-200 text-xs">Tokuro Ready</Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

          </div>
        )}

        {/* Summary bar above the Run button area */}
        {analysisStatus === 'ready' && selectedEngagementId && (
          <Card className="mb-6 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-gray-700">
                <Bot className="h-5 w-5 text-purple-600" />
                <span>
                  <strong className="text-gray-900">{totalItems}</strong> item{totalItems !== 1 ? 's' : ''} ready for Tokuro AI:{' '}
                  <strong>{uploadedFiles.length}</strong> document{uploadedFiles.length !== 1 ? 's' : ''} +{' '}
                  <strong>{intakeForms.length}</strong> intake form{intakeForms.length !== 1 ? 's' : ''}
                </span>
              </div>
              <Button
                onClick={runTokuroAnalysis}
                className="bg-purple-600 hover:bg-purple-700 text-white"
                disabled={!selectedEngagementId}
              >
                <Play className="h-4 w-4 mr-2" /> Run Analysis
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ── Next Step ─────────────────────────────────────────────────────── */}
        {analysisStatus === 'completed' && (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-1">Tokuro AI Analysis Complete</h3>
                  <p className="text-gray-600">
                    {uploadedFiles.length} document{uploadedFiles.length !== 1 ? 's' : ''} and{' '}
                    {intakeForms.length} intake form{intakeForms.length !== 1 ? 's' : ''} analysed.
                    Ready for human review and validation.
                  </p>
                </div>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Eye className="h-4 w-4 mr-2" /> Proceed to Review State
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
};

export default AiAnalysis;