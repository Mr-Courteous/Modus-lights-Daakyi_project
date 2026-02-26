import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auditorAPI } from '../../services/api';
import {
  Eye,
  MessageSquare,
  CheckCircle,
  AlertTriangle,
  Clock,
  FileText,
  Star,
  TrendingUp,
  Users,
  Activity,
  Calendar,
  Filter
} from 'lucide-react';

const AuditorDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('week');

  useEffect(() => {
    fetchDashboardData();
  }, [selectedTimeframe]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const response = await auditorAPI.getDashboard();
      if (response.data) {
        setDashboardData(response.data);
      } else {
        throw new Error('No data received');
      }
    } catch (err) {
      console.error('Error fetching auditor dashboard:', err);
      setError(err.message || 'Failed to load dashboard data. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (actionId) => {
    // Find action details from dashboard data
    const action = dashboardData?.quick_actions?.find(a => a.action_id === actionId);

    if (action && action.action_type === 'navigation' && action.action_data?.route) {
      navigate(action.action_data.route);
    } else {
      console.log('Quick action triggered:', actionId);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      critical: 'text-red-600 bg-red-50 border-red-200',
      high: 'text-orange-600 bg-orange-50 border-orange-200',
      medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      low: 'text-green-600 bg-green-50 border-green-200'
    };
    return colors[priority] || colors.medium;
  };

  const getFeedbackTypeColor = (type) => {
    const colors = {
      approved: 'text-green-600 bg-green-50',
      rejected: 'text-red-600 bg-red-50',
      requires_revision: 'text-yellow-600 bg-yellow-50'
    };
    return colors[type] || colors.requires_revision;
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));

    if (diffHours < 24) {
      return `${diffHours}h ago`;
    }
    return `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading auditor dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Failed to Load Dashboard</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors font-medium w-full"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Auditor Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Review analyst submissions and provide expert guidance
              </p>
            </div>

            {/* DAAKYI AI Enhancement Banner */}
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2">
                <Star className="h-4 w-4" />
                <span className="text-sm font-medium">DAAKYI AI</span>
                <span className="bg-white bg-opacity-20 text-xs px-2 py-1 rounded">
                  AUDIT REVIEW
                </span>
              </div>

              <select
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="day">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
              <p className="text-yellow-800">
                Using demo data. Backend connection: {error}
              </p>
            </div>
          </div>
        )}

        {/* Overview Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Reviews</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">
                  {dashboardData?.auditor_overview?.total_pending_reviews || 0}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">
                Avg. review time: {dashboardData?.auditor_overview?.average_review_time_days || 0} days
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed This Week</p>
                <p className="text-3xl font-bold text-green-600 mt-1">
                  {dashboardData?.auditor_overview?.completed_this_week || 0}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-green-600 font-medium">
                +{dashboardData?.auditor_overview?.review_velocity || 0}% from last week
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg. Compliance Score</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">
                  {dashboardData?.auditor_overview?.avg_compliance_score || 0}%
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">
                Across {dashboardData?.auditor_overview?.active_engagements || 0} engagements
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Review Velocity</p>
                <p className="text-3xl font-bold text-indigo-600 mt-1">
                  {dashboardData?.auditor_overview?.review_velocity || 0}
                </p>
              </div>
              <div className="bg-indigo-100 p-3 rounded-lg">
                <Activity className="h-6 w-6 text-indigo-600" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-sm text-gray-500">
                Reviews per week
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Pending Reviews */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Pending Reviews
                </h2>
                <button className="text-purple-600 hover:text-purple-700 font-medium text-sm flex items-center">
                  <Filter className="h-4 w-4 mr-1" />
                  Filter
                </button>
              </div>
            </div>

            <div className="p-6">
              {dashboardData?.pending_reviews?.length > 0 ? (
                <div className="space-y-4">
                  {dashboardData.pending_reviews.map((review, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-gray-900">
                              {review.engagement_name}
                            </h3>
                            <span className={`px-2 py-1 rounded text-xs font-medium border ${getPriorityColor(review.priority)}`}>
                              {review.priority?.toUpperCase()}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                            <div>Analyst: {review.analyst_name}</div>
                            <div>Control: {review.control_id}</div>
                            <div>Framework: {review.framework}</div>
                            <div>Submitted: {formatTimeAgo(review.submitted_date)}</div>
                          </div>

                          <div className="flex items-center space-x-4">
                            <div className="flex items-center text-sm text-gray-600">
                              <Star className="h-4 w-4 text-yellow-500 mr-1" />
                              AI Confidence: {review.ai_confidence}%
                            </div>
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center">
                            <Eye className="h-4 w-4 mr-1" />
                            Review
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Reviews</h3>
                  <p className="text-gray-600">
                    All submissions have been reviewed. Great work!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  {dashboardData?.quick_actions?.map((action, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickAction(action.action_id)}
                      className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">{action.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{action.description}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(action.priority)}`}>
                          {action.priority?.toUpperCase()}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Feedback */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900">Recent Feedback</h2>
              </div>
              <div className="p-6">
                {dashboardData?.recent_feedback?.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.recent_feedback.map((feedback, index) => (
                      <div key={index} className="border-l-4 border-purple-400 pl-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">
                            {feedback.analyst_name}
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getFeedbackTypeColor(feedback.feedback_type)}`}>
                            {feedback.feedback_type?.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          Control: {feedback.control_id}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {formatTimeAgo(feedback.created_date)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 text-sm">No recent feedback</p>
                  </div>
                )}
              </div>
            </div>

            {/* Analyst Performance */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900">Analyst Performance</h2>
              </div>
              <div className="p-6">
                {dashboardData?.analyst_submissions?.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.analyst_submissions.map((analyst, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-medium text-gray-900">
                            {analyst.analyst_name}
                          </span>
                          <span className="text-sm text-gray-600">
                            {analyst.avg_ai_confidence}% AI confidence
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="text-gray-600">
                            Total: <span className="font-medium">{analyst.total_submissions}</span>
                          </div>
                          <div className="text-green-600">
                            Approved: <span className="font-medium">{analyst.approved}</span>
                          </div>
                          <div className="text-yellow-600">
                            Pending: <span className="font-medium">{analyst.pending_review}</span>
                          </div>
                          <div className="text-orange-600">
                            Revision: <span className="font-medium">{analyst.requires_revision}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 text-sm">No analyst data available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuditorDashboard;