import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, FileText, Clock, User, CheckCircle, XCircle, 
  AlertTriangle, MessageSquare, Download, Eye, ThumbsUp, ThumbsDown,
  MoreVertical, Calendar, Tag, Users, TrendingUp, Activity, 
  Upload, Star, Award, Target, BarChart3, RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../notifications/NotificationSystem';
import BulkEvidenceUpload from './BulkEvidenceUpload';
import EvidenceAuditTrail from './EvidenceAuditTrail';

const EvidenceReviewerDashboard = () => {
  const { user } = useAuth();
  const { 
    notifyEvidenceApproved, 
    notifyEvidenceRejected, 
    notifyRevisionRequired,
    notifyBulkOperationCompleted 
  } = useNotifications();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [evidenceItems, setEvidenceItems] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState({});
  const [pendingReviews, setPendingReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [userRole, setUserRole] = useState('reviewer'); // assessor, validator, reviewer
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [showAuditTrail, setShowAuditTrail] = useState(false);
  const [selectedEvidenceForAudit, setSelectedEvidenceForAudit] = useState(null);

  const pageSize = 10;

  useEffect(() => {
    fetchDashboardData();
    fetchPendingReviews();
    // Determine user role from user object or context
    if (user?.role) {
      setUserRole(user.role.toLowerCase());
    }
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('daakyi_session_id');
      
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL || ''}/api/evidence-lifecycle/evidence/dashboard/summary`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setDashboardSummary(data);
      } else {
        // Fallback to mock data
        setDashboardSummary(getMockDashboardSummary());
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setDashboardSummary(getMockDashboardSummary());
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingReviews = async () => {
    try {
      const token = localStorage.getItem('daakyi_session_id');
      
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL || ''}/api/evidence-lifecycle/evidence/dashboard/pending-reviews?limit=20`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setPendingReviews(data);
      } else {
        setPendingReviews(getMockPendingReviews());
      }
    } catch (error) {
      console.error('Error fetching pending reviews:', error);
      setPendingReviews(getMockPendingReviews());
    }
  };

  const getMockDashboardSummary = () => ({
    total_evidence: 245,
    pending_review: 18,
    in_review: 12,
    approved: 195,
    rejected: 8,
    requires_revision: 12,
    quality_metrics: {
      average_quality_score: 78.5,
      auto_approval_rate: 42.0,
      expert_review_rate: 15.0,
      average_review_time_hours: 18.5
    },
    recent_activity: [
      {
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        activity: 'Evidence approved',
        evidence_name: 'Access Control Policy v2.1',
        reviewer: 'Sarah Wilson',
        quality_score: 89.5
      },
      {
        timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
        activity: 'Bulk operation completed',
        details: '15 evidence items approved',
        initiated_by: user?.name || 'Current User'
      },
      {
        timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        activity: 'Evidence requires revision',
        evidence_name: 'Incident Response Procedure',
        reviewer: 'Mike Chen',
        quality_score: 65.2
      }
    ],
    workflow_performance: {
      average_time_to_approval_hours: 22.5,
      approval_rate: 79.6,
      revision_rate: 4.9,
      rejection_rate: 3.3
    }
  });

  const getMockPendingReviews = () => [
    {
      evidence_id: 'ev-001',
      evidence_name: 'Data Encryption Standards v3.0',
      assessment_name: 'Q1 2025 NIST CSF Assessment',
      control_id: 'PR.DS-1',
      submitted_by: 'John Smith',
      submitted_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      priority: 'high',
      estimated_quality_score: 82.0,
      requires_expert_review: false,
      file_type: 'PDF',
      file_size_mb: 2.1,
      status: 'pending_review'
    },
    {
      evidence_id: 'ev-002',
      evidence_name: 'Network Security Configuration',
      assessment_name: 'ISO 27001 Compliance Check',
      control_id: 'A.13.1.1',
      submitted_by: 'Alice Johnson',
      submitted_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      priority: 'medium',
      estimated_quality_score: 75.5,
      requires_expert_review: true,
      file_type: 'DOCX',
      file_size_mb: 1.8,
      status: 'in_review'
    },
    {
      evidence_id: 'ev-003',
      evidence_name: 'Backup and Recovery Procedures',
      assessment_name: 'SOC 2 Type II Preparation',
      control_id: 'CC6.1',
      submitted_by: 'Mike Chen',
      submitted_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      priority: 'urgent',
      estimated_quality_score: 68.0,
      requires_expert_review: true,
      file_type: 'PDF',
      file_size_mb: 3.4,
      status: 'requires_revision'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-50 border-green-200';
      case 'in_review': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'pending_review': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'requires_revision': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'rejected': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getQualityScoreColor = (score) => {
    if (score >= 85) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays}d ago`;
    if (diffHours > 0) return `${diffHours}h ago`;
    return 'Just now';
  };

  const handleEvidenceAction = async (evidenceId, action, comments = '') => {
    try {
      const token = localStorage.getItem('daakyi_session_id');
      
      if (action === 'approve' || action === 'reject' || action === 'request_revision') {
        // Create review
        const reviewData = {
          review_outcome: action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'requires_revision',
          quality_rating: action === 'approve' ? 4 : 3,
          completeness_rating: action === 'approve' ? 4 : 3,
          relevance_rating: 4,
          review_comments: comments || `Evidence ${action}d by reviewer`,
          improvements_needed: action !== 'approve' ? ['Address reviewer feedback'] : [],
          additional_evidence_needed: []
        };

        const response = await fetch(
          `${process.env.REACT_APP_BACKEND_URL || ''}/api/evidence-lifecycle/evidence/${evidenceId}/reviews`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(reviewData)
          }
        );

        if (response.ok) {
          console.log(`Evidence ${action}d successfully`);
          
          // Find the evidence item to get its name
          const evidenceItem = pendingReviews.find(item => item.evidence_id === evidenceId);
          const evidenceName = evidenceItem?.evidence_name || 'Evidence';
          
          // Send appropriate notification
          if (action === 'approve') {
            notifyEvidenceApproved(evidenceName, user?.name || 'Reviewer');
          } else if (action === 'reject') {
            notifyEvidenceRejected(evidenceName, user?.name || 'Reviewer', 'Please review feedback and resubmit');
          } else if (action === 'request_revision') {
            notifyRevisionRequired(evidenceName, user?.name || 'Reviewer', ['Address reviewer comments']);
          }
          
          fetchPendingReviews(); // Refresh the list
        }
      }
    } catch (error) {
      console.error(`Error ${action}ing evidence:`, error);
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedItems.length === 0) return;

    try {
      const token = localStorage.getItem('daakyi_session_id');
      
      const bulkData = {
        operation_type: `bulk_${action}`,
        evidence_ids: selectedItems,
        operation_parameters: {}
      };

      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL || ''}/api/evidence-lifecycle/evidence/bulk-operation`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(bulkData)
        }
      );

      if (response.ok) {
        console.log(`Bulk ${action} initiated successfully`);
        
        // Send notification for bulk operation
        notifyBulkOperationCompleted(
          `Bulk ${action}`,
          selectedItems.length,
          0 // Assuming all successful for demo
        );
        
        setSelectedItems([]);
        fetchPendingReviews(); // Refresh the list
      }
    } catch (error) {
      console.error(`Error performing bulk ${action}:`, error);
      
      // Send notification for failed bulk operation
      notifyBulkOperationCompleted(
        `Bulk ${action}`,
        0,
        selectedItems.length
      );
    }
  };

  const getRoleSpecificTabs = () => {
    const baseTabs = [
      { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
      { id: 'pending', label: 'Pending Reviews', icon: <Clock className="w-4 h-4" /> }
    ];

    switch (userRole) {
      case 'assessor':
        return [
          ...baseTabs,
          { id: 'upload', label: 'Upload Evidence', icon: <Upload className="w-4 h-4" /> },
          { id: 'my_submissions', label: 'My Submissions', icon: <FileText className="w-4 h-4" /> }
        ];
      case 'validator':
        return [
          ...baseTabs,
          { id: 'validation_queue', label: 'Validation Queue', icon: <CheckCircle className="w-4 h-4" /> },
          { id: 'flagged_items', label: 'Flagged Items', icon: <AlertTriangle className="w-4 h-4" /> }
        ];
      case 'reviewer':
      default:
        return [
          ...baseTabs,
          { id: 'review_queue', label: 'Review Queue', icon: <Eye className="w-4 h-4" /> },
          { id: 'completed_reviews', label: 'Completed Reviews', icon: <Award className="w-4 h-4" /> }
        ];
    }
  };

  const renderDashboardOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">Total Evidence</p>
              <p className="text-3xl font-bold text-slate-900">{dashboardSummary.total_evidence || 0}</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-green-600">+12% from last month</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">Pending Review</p>
              <p className="text-3xl font-bold text-orange-600">{dashboardSummary.pending_review || 0}</p>
            </div>
            <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <AlertTriangle className="w-4 h-4 text-orange-500 mr-1" />
            <span className="text-orange-600">Requires attention</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">Approved</p>
              <p className="text-3xl font-bold text-green-600">{dashboardSummary.approved || 0}</p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Target className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-green-600">
              {dashboardSummary.workflow_performance?.approval_rate || 0}% approval rate
            </span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">Avg Quality Score</p>
              <p className="text-3xl font-bold text-purple-600">
                {dashboardSummary.quality_metrics?.average_quality_score || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
              <Star className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Activity className="w-4 h-4 text-purple-500 mr-1" />
            <span className="text-purple-600">Quality trending up</span>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Workflow Performance</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Average Review Time</span>
              <span className="text-sm font-medium text-slate-900">
                {dashboardSummary.quality_metrics?.average_review_time_hours || 0}h
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Auto-Approval Rate</span>
              <span className="text-sm font-medium text-slate-900">
                {dashboardSummary.quality_metrics?.auto_approval_rate || 0}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Expert Review Rate</span>
              <span className="text-sm font-medium text-slate-900">
                {dashboardSummary.quality_metrics?.expert_review_rate || 0}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Revision Rate</span>
              <span className="text-sm font-medium text-slate-900">
                {dashboardSummary.workflow_performance?.revision_rate || 0}%
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {(dashboardSummary.recent_activity || []).slice(0, 5).map((activity, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-900">
                    <span className="font-medium">{activity.activity}</span>
                    {activity.evidence_name && (
                      <span className="text-slate-600"> - {activity.evidence_name}</span>
                    )}
                    {activity.details && (
                      <span className="text-slate-600"> - {activity.details}</span>
                    )}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <p className="text-xs text-slate-500">
                      {formatTimeAgo(activity.timestamp)}
                    </p>
                    {activity.quality_score && (
                      <span className={`text-xs font-medium ${getQualityScoreColor(activity.quality_score)}`}>
                        Score: {activity.quality_score}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPendingReviews = () => (
    <div className="space-y-6">
      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm p-4 border border-slate-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search evidence..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending_review">Pending Review</option>
              <option value="in_review">In Review</option>
              <option value="requires_revision">Needs Revision</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="all">All Priority</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedItems.length > 0 && (
        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-purple-900">
              {selectedItems.length} item(s) selected
            </span>
            <div className="flex space-x-2">
              <button
                onClick={() => handleBulkAction('approve')}
                className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors duration-150"
              >
                Bulk Approve
              </button>
              <button
                onClick={() => handleBulkAction('reject')}
                className="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors duration-150"
              >
                Bulk Reject
              </button>
              <button
                onClick={() => setSelectedItems([])}
                className="px-3 py-1 bg-slate-600 text-white text-sm rounded-md hover:bg-slate-700 transition-colors duration-150"
              >
                Clear Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evidence Table */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedItems(pendingReviews.map(item => item.evidence_id));
                      } else {
                        setSelectedItems([]);
                      }
                    }}
                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300 rounded"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Evidence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Assessment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Quality Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Submitted
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {pendingReviews.map((item) => (
                <tr key={item.evidence_id} className="hover:bg-slate-50 transition-colors duration-150">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(item.evidence_id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedItems([...selectedItems, item.evidence_id]);
                        } else {
                          setSelectedItems(selectedItems.filter(id => id !== item.evidence_id));
                        }
                      }}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300 rounded"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center mr-3">
                        <FileText className="w-5 h-5 text-slate-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900">{item.evidence_name}</div>
                        <div className="text-sm text-slate-500">
                          {item.file_type} • {item.file_size_mb}MB • {item.control_id}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-slate-900">{item.assessment_name}</div>
                    <div className="text-sm text-slate-500">by {item.submitted_by}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                      {item.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(item.priority)}`}>
                      {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="flex-1 bg-slate-200 rounded-full h-2 mr-2">
                        <div
                          className={`h-2 rounded-full ${
                            item.estimated_quality_score >= 85 ? 'bg-green-500' :
                            item.estimated_quality_score >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${item.estimated_quality_score}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-medium ${getQualityScoreColor(item.estimated_quality_score)}`}>
                        {item.estimated_quality_score}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {formatTimeAgo(item.submitted_at)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => console.log('View evidence:', item.evidence_id)}
                        className="p-2 text-slate-400 hover:text-blue-600 transition-colors duration-150"
                        title="View Evidence"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      
                      <button
                        onClick={() => {
                          setSelectedEvidenceForAudit(item);
                          setShowAuditTrail(true);
                        }}
                        className="p-2 text-slate-400 hover:text-purple-600 transition-colors duration-150"
                        title="View Audit Trail"
                      >
                        <Activity className="w-4 h-4" />
                      </button>
                      
                      <button
                        onClick={() => handleEvidenceAction(item.evidence_id, 'approve')}
                        className="p-2 text-slate-400 hover:text-green-600 transition-colors duration-150"
                        title="Approve"
                      >
                        <ThumbsUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEvidenceAction(item.evidence_id, 'reject')}
                        className="p-2 text-slate-400 hover:text-red-600 transition-colors duration-150"
                        title="Reject"
                      >
                        <ThumbsDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => console.log('Add comment:', item.evidence_id)}
                        className="p-2 text-slate-400 hover:text-purple-600 transition-colors duration-150"
                        title="Add Comment"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pendingReviews.length === 0 && (
          <div className="px-6 py-12 text-center">
            <CheckCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-500 text-lg mb-2">All caught up!</p>
            <p className="text-slate-400">No evidence items pending review</p>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-1/3 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 rounded-lg"></div>
              ))}
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 bg-slate-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Evidence Review Dashboard</h1>
            <p className="text-slate-600">
              {userRole === 'assessor' && 'Upload and manage evidence for assessments'}
              {userRole === 'validator' && 'Review and validate evidence submissions'}
              {userRole === 'reviewer' && 'Review and approve evidence items'}
            </p>
          </div>
          <button
            onClick={fetchDashboardData}
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 mb-6">
          <div className="border-b border-slate-200">
            <nav className="-mb-px flex space-x-8">
              {getRoleSpecificTabs().map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group inline-flex items-center py-4 px-6 border-b-2 font-medium text-sm transition-colors duration-150 ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {tab.icon}
                  <span className="ml-2">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'dashboard' && renderDashboardOverview()}
          {activeTab === 'pending' && renderPendingReviews()}
          {activeTab === 'upload' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">Upload Evidence</h3>
                    <p className="text-slate-600">Upload evidence files to support assessment controls</p>
                  </div>
                  <button
                    onClick={() => setShowBulkUpload(true)}
                    className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Bulk Upload
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-50 rounded-lg p-4 text-center">
                    <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <h4 className="font-medium text-slate-900 mb-1">Single Upload</h4>
                    <p className="text-sm text-slate-600 mb-3">Upload individual evidence files</p>
                    <button className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm hover:bg-slate-50 transition-colors duration-150">
                      Choose File
                    </button>
                  </div>
                  
                  <div className="bg-slate-50 rounded-lg p-4 text-center">
                    <Target className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <h4 className="font-medium text-slate-900 mb-1">Control-Specific</h4>
                    <p className="text-sm text-slate-600 mb-3">Upload evidence for specific controls</p>
                    <button className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm hover:bg-slate-50 transition-colors duration-150">
                      Select Control
                    </button>
                  </div>
                  
                  <div className="bg-slate-50 rounded-lg p-4 text-center">
                    <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <h4 className="font-medium text-slate-900 mb-1">Templates</h4>
                    <p className="text-sm text-slate-600 mb-3">Use evidence templates</p>
                    <button className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm hover:bg-slate-50 transition-colors duration-150">
                      Browse Templates
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'my_submissions' && (
            <div className="bg-white rounded-lg shadow-sm p-8 text-center border border-slate-200">
              <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">My Submissions</h3>
              <p className="text-slate-600 mb-4">Your evidence submissions tracker coming soon</p>
            </div>
          )}
          {(activeTab === 'validation_queue' || activeTab === 'review_queue') && renderPendingReviews()}
        </div>
      </div>

      {/* Evidence Audit Trail Modal */}
      <EvidenceAuditTrail
        isOpen={showAuditTrail}
        onClose={() => {
          setShowAuditTrail(false);
          setSelectedEvidenceForAudit(null);
        }}
        evidenceId={selectedEvidenceForAudit?.evidence_id}
        evidenceName={selectedEvidenceForAudit?.evidence_name}
      />

      {/* Bulk Evidence Upload Modal */}
      <BulkEvidenceUpload
        isOpen={showBulkUpload}
        onClose={() => {
          setShowBulkUpload(false);
          fetchDashboardData(); // Refresh dashboard after upload
        }}
        assessmentId={null}
        controlId={null}
      />
    </div>
  );
};

export default EvidenceReviewerDashboard;