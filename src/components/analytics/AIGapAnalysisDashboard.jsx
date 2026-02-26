import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  TrendingUp,
  Brain,
  Target,
  BarChart3,
  Clock,
  DollarSign,
  Users,
  Shield,
  CheckCircle,
  RefreshCw,
  Filter,
  Download,
  Eye,
  ChevronRight,
  ChevronDown,
  Zap,
  Activity,
  FileText,
  Star,
  Tag,
  Calendar,
  Settings,
  ExternalLink,
  Layers,
  GitBranch,
  PieChart,
  Gauge,
  TrendingDown,
  Plus,
  Minus,
  Info,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Database,
  Package,
  Lock
} from 'lucide-react';

const AIGapAnalysisDashboard = () => {
  // Component state management
  const [gapAnalysisData, setGapAnalysisData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedFrameworks, setSelectedFrameworks] = useState([]);
  const [activeTab, setActiveTab] = useState('overview'); // overview, gaps, pathways, readiness
  const [severityFilter, setSeverityFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [expandedGap, setExpandedGap] = useState(null);
  const [complianceReadiness, setComplianceReadiness] = useState(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState(12); // months
  const [userRole, setUserRole] = useState('admin');

  // Framework mapping for display
  const frameworkLabels = {
    'iso_27001': 'ISO/IEC 27001:2022',
    'nist_csf': 'NIST CSF v2.0',
    'soc_2': 'SOC 2 Type II',
    'gdpr': 'GDPR',
    'hipaa': 'HIPAA',
    'pci_dss': 'PCI DSS v4.0'
  };

  // Severity color mapping
  const severityStyles = {
    critical: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: 'text-red-600' },
    high: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-800', icon: 'text-orange-600' },
    medium: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', icon: 'text-yellow-600' },
    low: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', icon: 'text-blue-600' },
    info: { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-800', icon: 'text-gray-600' }
  };

  // Initialize component
  useEffect(() => {
    // Set user role from authentication context
    const sessionData = localStorage.getItem('daakyi_session');
    if (sessionData) {
      try {
        const session = JSON.parse(sessionData);
        setUserRole(session.role || 'standard_user');
      } catch (e) {
        console.warn('Session parsing failed:', e);
      }
    }

    // Run initial analysis
    runGapAnalysis();
  }, []);

  // API Integration Functions
  const runGapAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('daakyi_token');
      if (!token) {
        setError('No authentication token found. Please log in again.');
        setLoading(false);
        return;
      }

      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/ai-gap-analysis/analyze`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            frameworks: selectedFrameworks,
            analysis_scope: 'comprehensive',
            include_cost_analysis: true,
            minimum_risk_threshold: 0.0,
            prioritize_by: 'risk_score'
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        setGapAnalysisData(data);
      } else {
        const errData = await response.json().catch(() => ({}));
        console.error('Gap analysis API error:', response.status, errData);
        setError(`Gap analysis failed: ${errData.detail || response.statusText}`);
      }
    } catch (err) {
      console.error('Gap analysis network error:', err);
      setError(`Network error: ${err.message}`);
    }
    setLoading(false);
  };

  // (mock data fallback removed — dashboard now uses only real API data)

  const fetchComplianceReadiness = async () => {
    try {
      const token = localStorage.getItem('daakyi_token');
      if (!token) return;

      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/ai-gap-analysis/predict-compliance`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            target_frameworks: selectedFrameworks,
            timeline_months: selectedTimeframe,
            available_budget: 200000,
            current_maturity_level: 'intermediate'
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        setComplianceReadiness(data);
      } else {
        console.error('Compliance readiness API error:', response.status);
      }
    } catch (err) {
      console.error('Compliance readiness network error:', err);
    }
  };

  // Component: Overview Dashboard
  const OverviewDashboard = () => {
    if (!gapAnalysisData) return null;

    return (
      <div className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Gaps</p>
                <p className="text-2xl font-bold text-gray-900">{gapAnalysisData.total_gaps_identified}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-600" />
            </div>
            <div className="mt-2">
              <p className="text-xs text-gray-500">
                {gapAnalysisData.gaps_by_severity.critical + gapAnalysisData.gaps_by_severity.high} require immediate attention
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Risk Score</p>
                <p className="text-2xl font-bold text-red-600">{gapAnalysisData.overall_risk_score.toFixed(1)}/10</p>
              </div>
              <Gauge className="w-8 h-8 text-red-600" />
            </div>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full"
                  style={{ width: `${gapAnalysisData.overall_risk_score * 10}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Remediation Timeline</p>
                <p className="text-2xl font-bold text-blue-600">{gapAnalysisData.estimated_remediation_timeline}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-600" />
            </div>
            <div className="mt-2">
              <p className="text-xs text-gray-500">Estimated completion time</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Investment</p>
                <p className="text-2xl font-bold text-green-600">
                  ${gapAnalysisData.gaps.reduce((sum, gap) => sum + (gap.estimated_cost || 0), 0).toLocaleString()}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
            <div className="mt-2">
              <p className="text-xs text-gray-500">Estimated remediation cost</p>
            </div>
          </div>
        </div>

        {/* Severity Breakdown Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Gap Severity Distribution</h3>
            <div className="space-y-3">
              {Object.entries(gapAnalysisData.gaps_by_severity).map(([severity, count]) => {
                const styles = severityStyles[severity];
                const total = gapAnalysisData.total_gaps_identified;
                const percentage = total > 0 ? (count / total) * 100 : 0;

                return (
                  <div key={severity} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-4 h-4 rounded ${styles.bg} ${styles.border} border mr-3`}></div>
                      <span className="capitalize font-medium text-gray-700">{severity}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${styles.bg.replace('50', '400')}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-600 w-8">{count}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Insights */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <Brain className="w-5 h-5 text-purple-600 mr-2" />
              <h3 className="text-lg font-bold text-gray-900">AI Insights</h3>
            </div>
            <div className="space-y-3">
              {gapAnalysisData.ai_insights.map((insight, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center mt-0.5">
                    <Zap className="w-3 h-3 text-purple-600" />
                  </div>
                  <p className="text-sm text-gray-700">{insight}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Component: Gap Details
  const GapDetails = () => {
    if (!gapAnalysisData?.gaps) return null;

    const filteredGaps = gapAnalysisData.gaps.filter(gap => {
      if (severityFilter !== 'all' && gap.severity !== severityFilter) return false;
      if (riskFilter !== 'all' && gap.risk_category !== riskFilter) return false;
      return true;
    });

    return (
      <div className="space-y-4">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-lg p-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filters:</span>
            </div>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="all">All Risk Categories</option>
              <option value="security">Security</option>
              <option value="compliance">Compliance</option>
              <option value="operational">Operational</option>
              <option value="financial">Financial</option>
            </select>

            <div className="ml-auto text-sm text-gray-500">
              Showing {filteredGaps.length} of {gapAnalysisData.gaps.length} gaps
            </div>
          </div>
        </div>

        {/* Gap Cards */}
        <div className="space-y-4">
          {filteredGaps.map(gap => {
            const styles = severityStyles[gap.severity];
            const isExpanded = expandedGap === gap.id;

            return (
              <div key={gap.id} className={`bg-white rounded-xl shadow-lg border-l-4 ${styles.border.replace('border-', 'border-l-')}`}>
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles.bg} ${styles.text}`}>
                          {gap.severity.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500">Risk Score: {gap.risk_score}/10</span>
                        <span className="text-xs text-gray-500">AI Confidence: {(gap.ai_confidence * 100).toFixed(0)}%</span>
                      </div>

                      <h4 className="text-lg font-bold text-gray-900 mb-2">{gap.title}</h4>
                      <p className="text-gray-600 mb-3">{gap.description}</p>

                      <div className="flex flex-wrap gap-2 mb-3">
                        {gap.affected_frameworks.map(framework => (
                          <span key={framework} className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                            {framework}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Effort:</span>
                          <span className="font-medium ml-1">{gap.estimated_effort_days} days</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Cost:</span>
                          <span className="font-medium ml-1">${gap.estimated_cost?.toLocaleString() || 'TBD'}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Controls:</span>
                          <span className="font-medium ml-1">{gap.missing_controls.length}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Dependencies:</span>
                          <span className="font-medium ml-1">{gap.dependencies.length}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setExpandedGap(isExpanded ? null : gap.id)}
                      className="ml-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Remediation Steps</h4>
                          <ol className="space-y-2">
                            {gap.remediation_steps.map((step, index) => (
                              <li key={index} className="flex items-start space-x-3">
                                <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-xs font-medium">
                                  {index + 1}
                                </span>
                                <span className="text-sm text-gray-700">{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Success Criteria</h4>
                          <ul className="space-y-2">
                            {gap.success_criteria.map((criteria, index) => (
                              <li key={index} className="flex items-start space-x-3">
                                <CheckCircle className="flex-shrink-0 w-4 h-4 text-green-600 mt-0.5" />
                                <span className="text-sm text-gray-700">{criteria}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Main render
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">AI Gap Analysis Dashboard</h1>
              <p className="text-purple-200 text-lg">ML-powered compliance gap detection & intelligent remediation planning</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={runGapAnalysis}
                disabled={loading}
                className="bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 flex items-center disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5 mr-2" />
                    Run Analysis
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'gaps', label: 'Gap Details', icon: AlertTriangle },
              { id: 'pathways', label: 'Remediation Pathways', icon: GitBranch },
              { id: 'readiness', label: 'Compliance Readiness', icon: Target }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error State */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-6 flex items-start space-x-3">
            <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-800 mb-1">Gap Analysis Error</h3>
              <p className="text-red-700 text-sm">{error}</p>
              <button
                onClick={runGapAnalysis}
                className="mt-3 bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition-colors"
              >
                Retry Analysis
              </button>
            </div>
          </div>
        )}

        {/* No Data State */}
        {!loading && !error && !gapAnalysisData && (
          <div className="text-center py-16">
            <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No Gap Analysis Data Yet</h3>
            <p className="text-gray-500 mb-4">Click "Run Analysis" to analyze your assigned engagements for compliance gaps.</p>
            <button
              onClick={runGapAnalysis}
              className="bg-purple-600 text-white px-6 py-2 rounded-xl font-semibold hover:bg-purple-700 transition-colors"
            >
              <Brain className="w-5 h-5 inline mr-2" />
              Run Analysis
            </button>
          </div>
        )}

        {activeTab === 'overview' && <OverviewDashboard />}
        {activeTab === 'gaps' && <GapDetails />}

        {activeTab === 'pathways' && (
          <div className="text-center py-12">
            <GitBranch className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Remediation Pathways</h3>
            <p className="text-gray-600">Smart remediation planning features coming in Sprint 2</p>
          </div>
        )}

        {activeTab === 'readiness' && (
          <div className="text-center py-12">
            <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Compliance Readiness</h3>
            <p className="text-gray-600">Predictive readiness scoring features coming in Sprint 2</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIGapAnalysisDashboard;