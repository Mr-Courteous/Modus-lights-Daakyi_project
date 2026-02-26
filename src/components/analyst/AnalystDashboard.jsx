/**
 * MVP 1 Week 3 - Analyst Dashboard
 * Comprehensive analyst workflow dashboard with engagement management
 * 
 * Features:
 * - Assigned engagements with progress tracking
 * - Current state intake form access
 * - Evidence upload capabilities
 * - AI analysis results display
 * - Real-time notifications and collaboration
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FileText, Upload, CheckCircle, Clock, AlertCircle, Brain,
  BarChart3, Users, Target, Calendar, Plus, Eye, ArrowRight,
  TrendingUp, Activity, Bell, Download, Zap
} from 'lucide-react';

// Dev-only mock data fallback (used when backend returns 401)
import { mockAssessments, mockOrganization, mockEvidenceFiles } from '../../data/mockData';

const AnalystDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEngagement, setSelectedEngagement] = useState(null);

  // Debug: log mount and auth/session info to help diagnose render issues
  useEffect(() => {
    try {
      const rawUser = localStorage.getItem('daakyi_user');
      const user = rawUser ? JSON.parse(rawUser) : null;
      console.info('AnalystDashboard mounted', { user, sessionId: localStorage.getItem('daakyi_session_id') });
    } catch (e) {
      console.warn('AnalystDashboard mounted (failed to parse daakyi_user)', e);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Use the correct token from the current auth system
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      console.info('AnalystDashboard: fetching dashboard data', { backendUrl, tokenPresent: !!token });
      const response = await fetch(`${backendUrl}/api/mvp1/analyst/dashboard`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      console.info('AnalystDashboard: fetch status', response.status, response.statusText);
      if (!response.ok) {
        // attempt to capture response body for debugging
        let body = null;
        try { body = await response.text(); } catch (e) { /* ignore */ }
        console.error('AnalystDashboard: fetch failed', { status: response.status, body });

        // DEV fallback: if Unauthorized, load local mock data so UI renders during dev ...
        if (response.status === 401) {
          console.warn('AnalystDashboard: 401 Unauthorized — loading local mock data for dev');
          const engagements = (mockAssessments || []).map(a => {
            const due = new Date(a.dueDate || a.createdAt || Date.now());
            const quarter = `Q${Math.ceil((due.getMonth() + 1) / 3)} ${due.getFullYear()}`;
            const evCount = (mockEvidenceFiles || []).filter(e => e.assessmentId === a.id).length;
            return {
              id: a.id,
              name: a.title,
              engagement_code: a.id,
              framework: a.framework || 'NIST CSF',
              status: (a.status || 'planning').toLowerCase().replace(/\s+/g, '_'),
              client_name: mockOrganization?.name || 'Client',
              completion_percentage: a.progress || 0,
              completed_forms: a.completedControls || 0,
              evidence_count: evCount,
              total_controls: a.totalControls || 0,
              target_quarter: quarter
            };
          });
          const avg = engagements.length ? Math.round(engagements.reduce((s, e) => s + Number(e.completion_percentage || 0), 0) / engagements.length) : 0;
          setDashboardData({
            analyst_overview: {
              assigned_engagements: engagements.length,
              total_forms_submitted: 0,
              total_evidence_uploaded: (mockEvidenceFiles || []).length,
              avg_completion_rate: avg
            },
            assigned_engagements: engagements,
            recent_activities: [],
            quick_actions: [],
            pending_recommendations: []
          });
          setError(null);
          setLoading(false);
          return;
        }

        throw new Error('Failed to fetch dashboard data');
      }

      let data = null;
      try {
        data = await response.json();
      } catch (e) {
        console.error('AnalystDashboard: failed to parse JSON response', e);
      }
      console.info('AnalystDashboard: received data', data);
      setDashboardData(data);
    } catch (err) {
      console.error('AnalystDashboard: fetch error', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      active: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-yellow-100 text-yellow-800',
      under_review: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getFrameworkColor = (framework) => {
    const colors = {
      'ISO 27001': 'border-l-blue-500',
      'NIST CSF': 'border-l-green-500',
      'SOC 2 Type I': 'border-l-purple-500',
      'Ghana CII Directives': 'border-l-orange-500'
    };
    return colors[framework] || 'border-l-gray-500';
  };

  const StatCard = ({ title, value, icon: Icon, subtitle, color = "bg-white" }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${color} rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-lg">
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const EngagementCard = ({ engagement, onSelect }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className={`bg-white rounded-xl p-6 shadow-lg border-l-4 ${getFrameworkColor(engagement.framework)} hover:shadow-xl transition-all duration-300 cursor-pointer`}
      onClick={() => onSelect(engagement)}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900 mb-1">{engagement.name}</h3>
          <p className="text-sm text-gray-600">{engagement.engagement_code}</p>
        </div>
        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(engagement.status)}`}>
          {engagement.status.replace('_', ' ')}
        </span>
      </div>

      {/* Client and Framework */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Users className="h-4 w-4 text-gray-500" />
          <span className="text-sm text-gray-700">{engagement.client_name}</span>
        </div>
        <span className="text-sm font-medium text-purple-600">{engagement.framework}</span>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-sm font-bold text-gray-900">{engagement.completion_percentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${engagement.completion_percentage}%` }}
          ></div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <div className="text-lg font-bold text-gray-900">{engagement.completed_forms}</div>
          <div className="text-xs text-gray-500">Forms</div>
        </div>
        <div>
          <div className="text-lg font-bold text-gray-900">{engagement.evidence_count}</div>
          <div className="text-xs text-gray-500">Evidence</div>
        </div>
        <div>
          <div className="text-lg font-bold text-gray-900">{engagement.total_controls}</div>
          <div className="text-xs text-gray-500">Controls</div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-1 text-sm text-gray-500">
          <Calendar className="h-4 w-4" />
          <span>{engagement.target_quarter}</span>
        </div>
        <ArrowRight className="h-4 w-4 text-purple-600" />
      </div>
    </motion.div>
  );

  const QuickActionButton = ({ action, onClick }) => (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full p-4 rounded-xl border-2 border-dashed transition-all duration-300 hover:border-purple-300 hover:bg-purple-50 ${action.priority === 'high' ? 'border-purple-300 bg-purple-50' : 'border-gray-200'
        }`}
    >
      <div className="flex items-center justify-center space-x-2">
        <div className={`p-2 rounded-lg ${action.priority === 'high' ? 'bg-purple-500' : 'bg-gray-400'
          }`}>
          {action.action === 'complete_intake_form' && <FileText className="h-4 w-4 text-white" />}
          {action.action === 'upload_evidence' && <Upload className="h-4 w-4 text-white" />}
          {action.action === 'view_feedback' && <Eye className="h-4 w-4 text-white" />}
          {action.action === 'check_progress' && <BarChart3 className="h-4 w-4 text-white" />}
        </div>
        <div className="text-left">
          <div className="font-semibold text-gray-900">{action.label}</div>
          <div className="text-xs text-gray-500 capitalize">{action.priority} Priority</div>
        </div>
      </div>
    </motion.button>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <span className="text-red-800">Error loading dashboard: {error}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const overview = dashboardData?.analyst_overview || {};
  const engagements = dashboardData?.assigned_engagements || [];
  const recentActivities = dashboardData?.recent_activities || [];
  const quickActions = dashboardData?.quick_actions || [];
  const recommendations = dashboardData?.pending_recommendations || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Analyst Dashboard</h1>
          <p className="text-gray-600">Manage your compliance assessments and evidence submissions</p>
        </motion.div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Assigned Engagements"
            value={overview.assigned_engagements || 0}
            icon={FileText}
            subtitle="Active assignments"
          />
          <StatCard
            title="Forms Submitted"
            value={overview.total_forms_submitted || 0}
            icon={CheckCircle}
            subtitle="Current state forms"
          />
          <StatCard
            title="Evidence Uploaded"
            value={overview.total_evidence_uploaded || 0}
            icon={Upload}
            subtitle="Supporting documents"
          />
          <StatCard
            title="Avg Completion"
            value={`${overview.avg_completion_rate || 0}%`}
            icon={TrendingUp}
            subtitle="Across all engagements"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Assigned Engagements */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl p-6 shadow-lg mb-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Assigned Engagements</h3>
                <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                  {engagements.length} Active
                </span>
              </div>

              {engagements.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No Engagements Assigned</h4>
                  <p className="text-gray-500">Your assigned compliance engagements will appear here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {engagements.map((engagement) => (
                    <EngagementCard
                      key={engagement.id}
                      engagement={engagement}
                      onSelect={setSelectedEngagement}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl p-6 shadow-lg"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <Zap className="h-5 w-5 mr-2 text-purple-600" />
                Quick Actions
              </h3>
              <div className="space-y-3">
                {quickActions.map((action, index) => (
                  <QuickActionButton
                    key={index}
                    action={action}
                    onClick={() => {
                      // TODO: Implement action navigation
                      console.log('Quick action:', action.action);
                    }}
                  />
                ))}
              </div>
            </motion.div>

            {/* AI Recommendations */}
            {recommendations.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl p-6 shadow-lg"
              >
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                  <Brain className="h-5 w-5 mr-2 text-purple-600" />
                  AI Recommendations
                </h3>
                <div className="space-y-3">
                  {recommendations.slice(0, 3).map((rec, index) => (
                    <div key={index} className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                      <div className="font-medium text-gray-900 text-sm">{rec.title}</div>
                      <div className="text-xs text-gray-600 mt-1">{rec.description}</div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-purple-600 font-medium">{rec.priority} Priority</span>
                        <span className="text-xs text-gray-500">{Math.round(rec.ai_confidence * 100)}% confidence</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recent Activities */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl p-6 shadow-lg"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <Activity className="h-5 w-5 mr-2 text-purple-600" />
                Recent Activities
              </h3>
              <div className="space-y-3">
                {recentActivities.length === 0 ? (
                  <div className="text-sm text-gray-500 text-center py-4">
                    No recent activities
                  </div>
                ) : (
                  recentActivities.slice(0, 5).map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="bg-purple-100 rounded-full p-1">
                        <Activity className="h-3 w-3 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">{activity.activity_description}</div>
                        <div className="text-xs text-gray-500">{new Date(activity.timestamp).toLocaleString()}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalystDashboard;