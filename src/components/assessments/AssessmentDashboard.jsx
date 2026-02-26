import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, MoreVertical, Clock, Users, CheckCircle, AlertCircle, Eye, Edit, Trash2 } from 'lucide-react';
import AssessmentModal from './AssessmentModal';

const AssessmentDashboard = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  const pageSize = 10;

  useEffect(() => {
    fetchAssessments();
  }, [currentPage, statusFilter]);

  const fetchAssessments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('daakyi_session_id');
      
      let url = `${process.env.REACT_APP_BACKEND_URL || ''}/api/assessment-engine/assessments?page=${currentPage}&page_size=${pageSize}`;
      if (statusFilter !== 'all') {
        url += `&status_filter=${statusFilter}`;
      }

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAssessments(data.assessments || []);
        setTotalPages(data.total_pages || 1);
      } else {
        console.error('Failed to fetch assessments');
        // Fallback to mock data for demo
        setAssessments(getMockAssessments());
        setTotalPages(1);
      }
    } catch (error) {
      console.error('Error fetching assessments:', error);
      // Fallback to mock data for demo
      setAssessments(getMockAssessments());
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const getMockAssessments = () => [
    {
      id: '1',
      name: 'Q1 2025 NIST CSF Self-Assessment',
      description: 'Quarterly self-assessment for NIST Cybersecurity Framework compliance',
      framework_name: 'NIST CSF 2.0',
      status: 'in_progress',
      assessment_type: 'self_assessment',
      completion_percentage: 48.9,
      total_questions: 45,
      answered_questions: 22,
      due_date: '2025-02-15T00:00:00Z',
      owner_id: 'user123',
      participants: ['user123', 'user456'],
      reviewers: ['reviewer123'],
      business_units: ['IT', 'Security', 'Compliance'],
      overall_score: 67.5,
      risk_level: 'medium',
      created_at: '2025-01-20T00:00:00Z'
    },
    {
      id: '2',
      name: 'ISO 27001 Annual Assessment',
      description: 'Annual comprehensive assessment for ISO 27001:2022 certification',
      framework_name: 'ISO 27001:2022',
      status: 'draft',
      assessment_type: 'external_audit',
      completion_percentage: 0.0,
      total_questions: 39,
      answered_questions: 0,
      due_date: '2025-03-15T00:00:00Z',
      owner_id: 'user123',
      participants: ['user123'],
      reviewers: ['reviewer123'],
      business_units: ['IT', 'HR', 'Finance'],
      created_at: '2025-01-18T00:00:00Z'
    },
    {
      id: '3',
      name: 'SOC 2 Type II Readiness',
      description: 'Preparation assessment for SOC 2 Type II audit',
      framework_name: 'SOC 2',
      status: 'completed',
      assessment_type: 'compliance_check',
      completion_percentage: 100.0,
      total_questions: 25,
      answered_questions: 25,
      due_date: '2025-01-10T00:00:00Z',
      completion_date: '2025-01-12T00:00:00Z',
      owner_id: 'user123',
      participants: ['user123'],
      reviewers: ['reviewer123'],
      business_units: ['IT', 'Operations'],
      overall_score: 85.2,
      risk_level: 'low',
      created_at: '2025-01-05T00:00:00Z'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'in_progress': return 'text-blue-600 bg-blue-50';
      case 'under_review': return 'text-orange-600 bg-orange-50';
      case 'draft': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'low': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'high': return 'text-red-600 bg-red-50';
      case 'critical': return 'text-red-800 bg-red-100';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredAssessments = assessments.filter(assessment =>
    assessment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    assessment.framework_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateAssessment = () => {
    setShowCreateModal(true);
  };

  const handleViewAssessment = (assessment) => {
    navigate(`/assessments/${assessment.id}`);
  };

  const handleEditAssessment = (assessment) => {
    setSelectedAssessment(assessment);
    setShowEditModal(true);
  };

  const handleDeleteAssessment = (assessment) => {
    setSelectedAssessment(assessment);
    setShowDeleteModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="h-32 bg-slate-200 rounded-lg"></div>
              <div className="h-32 bg-slate-200 rounded-lg"></div>
              <div className="h-32 bg-slate-200 rounded-lg"></div>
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Assessment Management</h1>
            <p className="text-slate-600">Manage and track your compliance assessments</p>
          </div>
          <button
            onClick={handleCreateAssessment}
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Assessment
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Total Assessments</p>
                <p className="text-3xl font-bold text-slate-900">{assessments.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">In Progress</p>
                <p className="text-3xl font-bold text-slate-900">
                  {assessments.filter(a => a.status === 'in_progress').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Completed</p>
                <p className="text-3xl font-bold text-slate-900">
                  {assessments.filter(a => a.status === 'completed').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-slate-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search assessments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <div className="relative">
                <Filter className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="pl-10 pr-8 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="all">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="in_progress">In Progress</option>
                  <option value="under_review">Under Review</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Assessments Table */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Assessments</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Assessment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Framework
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Progress
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Due Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Risk Level
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredAssessments.map((assessment) => (
                  <tr key={assessment.id} className="hover:bg-slate-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-slate-900">{assessment.name}</div>
                        <div className="text-sm text-slate-500 truncate max-w-xs">
                          {assessment.description}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {assessment.framework_name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(assessment.status)}`}>
                        {assessment.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-full bg-slate-200 rounded-full h-2 mr-3">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${assessment.completion_percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-slate-700 min-w-max">
                          {Math.round(assessment.completion_percentage)}%
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {assessment.answered_questions}/{assessment.total_questions} questions
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      {formatDate(assessment.due_date)}
                    </td>
                    <td className="px-6 py-4">
                      {assessment.risk_level && (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskColor(assessment.risk_level)}`}>
                          {assessment.risk_level.charAt(0).toUpperCase() + assessment.risk_level.slice(1)}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleViewAssessment(assessment)}
                          className="p-2 text-slate-400 hover:text-blue-600 transition-colors duration-150"
                          title="View Assessment"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditAssessment(assessment)}
                          className="p-2 text-slate-400 hover:text-purple-600 transition-colors duration-150"
                          title="Edit Assessment"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteAssessment(assessment)}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors duration-150"
                          title="Delete Assessment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredAssessments.length === 0 && (
            <div className="px-6 py-12 text-center">
              <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500 text-lg mb-2">No assessments found</p>
              <p className="text-slate-400 mb-4">
                {searchTerm ? 'Try adjusting your search terms' : 'Create your first assessment to get started'}
              </p>
              {!searchTerm && (
                <button
                  onClick={handleCreateAssessment}
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-200"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Assessment
                </button>
              )}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <div className="text-sm text-slate-700">
              Showing page {currentPage} of {totalPages}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Assessment Modal */}
      <AssessmentModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          fetchAssessments(); // Refresh the list
        }}
        mode="create"
      />

      {/* Edit Assessment Modal */}
      <AssessmentModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedAssessment(null);
          fetchAssessments(); // Refresh the list
        }}
        mode="edit"
        assessmentData={selectedAssessment}
      />

      {/* Create Assessment Modal - Placeholder for now */}
      {false && showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Create New Assessment</h3>
            <p className="text-slate-600 mb-4">Assessment creation modal will be implemented in the next phase.</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedAssessment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Delete Assessment</h3>
            <p className="text-slate-600 mb-4">
              Are you sure you want to delete "{selectedAssessment.name}"? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Delete logic would go here
                  setShowDeleteModal(false);
                  setSelectedAssessment(null);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentDashboard;