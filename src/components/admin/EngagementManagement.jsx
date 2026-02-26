/**
 * MVP 1 Week 2 - Engagement Management Portal
 * Comprehensive engagement management with CRUD operations and team assignment
 * 
 * Features:
 * - Advanced engagement listing with filtering and team information
 * - Create, edit, and delete engagements
 * - Assign analysts, auditors, and leadership to engagements
 * - Track engagement status and progress
 * - Framework-based organization with visual progress indicators
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Plus, Edit, Trash2, Users, Search, Calendar,
  BarChart3, CheckCircle, Clock, AlertCircle, User, Shield,
  Target, Building, TrendingUp, Settings
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import client from '../../services/api';

const EngagementManagement = () => {
  const [engagements, setEngagements] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [editingEngagement, setEditingEngagement] = useState(null);
  const [assigningEngagement, setAssigningEngagement] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    framework: '',
    search: ''
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    total_pages: 1,
    total_count: 0
  });

  useEffect(() => {
    fetchEngagements();
    fetchUsers();
  }, [filters, pagination.current_page]);

  const fetchEngagements = async () => {
    try {
      setLoading(true);
      const queryParams = {
        page: pagination.current_page,
        limit: 20,
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v))
      };

      const response = await adminAPI.getEngagements(queryParams);
      setEngagements(response.data.engagements || []);
      setPagination(response.data.pagination || pagination);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to fetch engagements');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await adminAPI.getUsers({ limit: 100 });
      const fetchedUsers = response.data.users || [];
      setUsers(fetchedUsers);
      if (fetchedUsers.length === 0) {
        console.warn('No users available in system');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || 'Failed to fetch users';
      console.error('Error fetching users:', errorMsg);
      setError(`Failed to load team members: ${errorMsg}`);
    }
  };

  const handleCreateEngagement = async (engagementData) => {
    try {
      await adminAPI.createEngagement(engagementData);
      setShowCreateModal(false);
      fetchEngagements();
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to create engagement');
    }
  };

  const handleUpdateEngagement = async (engagementId, engagementData) => {
    try {
      await adminAPI.updateEngagement(engagementId, engagementData);
      setShowEditModal(false);
      setEditingEngagement(null);
      fetchEngagements();
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to update engagement');
    }
  };

  const handleDeleteEngagement = async (engagementId) => {
    if (!confirm('Are you sure you want to delete this engagement?')) return;

    try {
      await adminAPI.deleteEngagement(engagementId);
      fetchEngagements();
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to delete engagement');
    }
  };

  const handleAssignUsers = async (assignmentData) => {
    try {
      await adminAPI.assignUsersToEngagement(assigningEngagement.id, {
        engagement_id: assigningEngagement.id,
        ...assignmentData
      });
      setShowAssignModal(false);
      setAssigningEngagement(null);
      fetchEngagements();
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to assign users');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      active: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-yellow-100 text-yellow-800',
      under_review: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      archived: 'bg-gray-100 text-gray-600'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getFrameworkColor = (framework) => {
    const colors = {
      'ISO 27001': 'bg-blue-100 text-blue-800',
      'NIST CSF': 'bg-green-100 text-green-800',
      'SOC 2 Type I': 'bg-purple-100 text-purple-800',
      'Ghana CII Directives': 'bg-orange-100 text-orange-800'
    };
    return colors[framework] || 'bg-gray-100 text-gray-800';
  };

  const EngagementForm = ({ engagement, onSubmit, onClose }) => {
    const [formData, setFormData] = useState({
      name: engagement?.name || '',
      description: engagement?.description || '',
      framework: engagement?.framework || 'ISO 27001',
      framework_version: engagement?.framework_version || '',
      client_name: engagement?.client_name || '',
      target_quarter: engagement?.target_quarter || 'Q1 2025',
      target_completion_date: engagement?.target_completion_date?.split('T')[0] || '',
      status: engagement?.status || 'draft'
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      const submitData = {
        ...formData,
        target_completion_date: formData.target_completion_date ? new Date(formData.target_completion_date).toISOString() : null
      };
      onSubmit(submitData);
    };

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-xl p-6 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            {engagement ? 'Edit Engagement' : 'Create New Engagement'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Engagement Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client Name</label>
                <input
                  type="text"
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Framework</label>
                <select
                  value={formData.framework}
                  onChange={(e) => setFormData({ ...formData, framework: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="ISO 27001">ISO 27001</option>
                  <option value="NIST CSF">NIST CSF</option>
                  <option value="SOC 2 Type I">SOC 2 Type I</option>
                  <option value="Ghana CII Directives">Ghana CII Directives</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Framework Version</label>
                <input
                  type="text"
                  value={formData.framework_version}
                  onChange={(e) => setFormData({ ...formData, framework_version: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g., 2022"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Quarter</label>
                <select
                  value={formData.target_quarter}
                  onChange={(e) => setFormData({ ...formData, target_quarter: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="Q1 2025">Q1 2025</option>
                  <option value="Q2 2025">Q2 2025</option>
                  <option value="Q3 2025">Q3 2025</option>
                  <option value="Q4 2025">Q4 2025</option>
                  <option value="Q1 2026">Q1 2026</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Completion Date</label>
                <input
                  type="date"
                  value={formData.target_completion_date}
                  onChange={(e) => setFormData({ ...formData, target_completion_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
            {engagement && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="in_progress">In Progress</option>
                  <option value="under_review">Under Review</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            )}
            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white py-2 px-4 rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-300"
              >
                {engagement ? 'Update Engagement' : 'Create Engagement'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-all duration-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    );
  };

  const UserAssignmentModal = ({ engagement, onSubmit, onClose }) => {
    const [assignments, setAssignments] = useState({
      analyst_assignments: [],
      auditor_assignments: [],
      leadership_assignments: []
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState(null);

    // Initialize with existing assignments
    useEffect(() => {
      if (engagement?.team_info) {
        const analyistIds = engagement.team_info.analysts?.map(analyst => {
          const user = users.find(u => u.name === analyst || u.id === analyst);
          return user?.id;
        }).filter(Boolean) || [];

        const auditorIds = engagement.team_info.auditors?.map(auditor => {
          const user = users.find(u => u.name === auditor || u.id === auditor);
          return user?.id;
        }).filter(Boolean) || [];

        const leadershipIds = engagement.team_info.leadership?.map(lead => {
          const user = users.find(u => u.name === lead || u.id === lead);
          return user?.id;
        }).filter(Boolean) || [];

        setAssignments({
          analyst_assignments: analyistIds,
          auditor_assignments: auditorIds,
          leadership_assignments: leadershipIds
        });
      }
    }, [engagement, users]);

    const getUsersByRole = (role) => users.filter(user => user.role === role);

    const handleUserToggle = (userId, assignmentType) => {
      setAssignments(prev => ({
        ...prev,
        [assignmentType]: prev[assignmentType].includes(userId)
          ? prev[assignmentType].filter(id => id !== userId)
          : [...prev[assignmentType], userId]
      }));
      setSubmitError(null);
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setSubmitError(null);
      setIsSubmitting(true);

      try {
        await onSubmit(assignments);
      } catch (err) {
        setSubmitError(err.response?.data?.detail || err.message || 'Failed to assign users');
      } finally {
        setIsSubmitting(false);
      }
    };

    const isUserAssigned = (userId, assignmentType) => {
      return assignments[assignmentType].includes(userId);
    };

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-xl p-6 w-full max-w-4xl shadow-2xl max-h-[90vh] overflow-y-auto"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Assign Users to {engagement?.name}
          </h3>
          
          {submitError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 flex items-start space-x-2"
            >
              <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-red-800">{submitError}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Analysts */}
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center space-x-2">
                <User className="h-5 w-5 text-purple-600" />
                <span>Analysts</span>
                <span className="text-sm font-normal text-gray-500">({assignments.analyst_assignments.length} selected)</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-gray-50">
                {getUsersByRole('analyst').length > 0 ? (
                  getUsersByRole('analyst').map(user => (
                    <label
                      key={user.id}
                      className={`flex items-center space-x-2 p-2 border rounded-lg cursor-pointer transition-all duration-200 ${
                        isUserAssigned(user.id, 'analyst_assignments')
                          ? 'bg-purple-50 border-purple-300'
                          : 'bg-white hover:bg-gray-50 border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isUserAssigned(user.id, 'analyst_assignments')}
                        onChange={() => handleUserToggle(user.id, 'analyst_assignments')}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                      />
                      <span className="text-sm text-gray-700">{user.name}</span>
                      <span className="text-xs text-gray-500">({user.email})</span>
                    </label>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 italic col-span-2">No analysts available</p>
                )}
              </div>
            </div>

            {/* Auditors */}
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center space-x-2">
                <Shield className="h-5 w-5 text-blue-600" />
                <span>Auditors</span>
                <span className="text-sm font-normal text-gray-500">({assignments.auditor_assignments.length} selected)</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-gray-50">
                {getUsersByRole('auditor').length > 0 ? (
                  getUsersByRole('auditor').map(user => (
                    <label
                      key={user.id}
                      className={`flex items-center space-x-2 p-2 border rounded-lg cursor-pointer transition-all duration-200 ${
                        isUserAssigned(user.id, 'auditor_assignments')
                          ? 'bg-blue-50 border-blue-300'
                          : 'bg-white hover:bg-gray-50 border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isUserAssigned(user.id, 'auditor_assignments')}
                        onChange={() => handleUserToggle(user.id, 'auditor_assignments')}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                      <span className="text-sm text-gray-700">{user.name}</span>
                      <span className="text-xs text-gray-500">({user.email})</span>
                    </label>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 italic col-span-2">No auditors available</p>
                )}
              </div>
            </div>

            {/* Leadership */}
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <span>Leadership</span>
                <span className="text-sm font-normal text-gray-500">({assignments.leadership_assignments.length} selected)</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-gray-50">
                {getUsersByRole('leadership').length > 0 ? (
                  getUsersByRole('leadership').map(user => (
                    <label
                      key={user.id}
                      className={`flex items-center space-x-2 p-2 border rounded-lg cursor-pointer transition-all duration-200 ${
                        isUserAssigned(user.id, 'leadership_assignments')
                          ? 'bg-green-50 border-green-300'
                          : 'bg-white hover:bg-gray-50 border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isUserAssigned(user.id, 'leadership_assignments')}
                        onChange={() => handleUserToggle(user.id, 'leadership_assignments')}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer"
                      />
                      <span className="text-sm text-gray-700">{user.name}</span>
                      <span className="text-xs text-gray-500">({user.email})</span>
                    </label>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 italic col-span-2">No leadership available</p>
                )}
              </div>
            </div>

            <div className="flex space-x-3 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex-1 py-2 px-4 rounded-lg text-white font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
                  isSubmitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 active:scale-95'
                }`}
              >
                {isSubmitting && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                <span>{isSubmitting ? 'Assigning Users...' : 'Assign Users'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Engagement Management</h1>
              <p className="text-gray-600">Create and manage compliance engagements</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-300 shadow-lg flex items-center space-x-2"
            >
              <Plus className="h-5 w-5" />
              <span>Create Engagement</span>
            </button>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-lg mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search engagements..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="in_progress">In Progress</option>
              <option value="under_review">Under Review</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
            <select
              value={filters.framework}
              onChange={(e) => setFilters({ ...filters, framework: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">All Frameworks</option>
              <option value="ISO 27001">ISO 27001</option>
              <option value="NIST CSF">NIST CSF</option>
              <option value="SOC 2 Type I">SOC 2 Type I</option>
              <option value="Ghana CII Directives">Ghana CII Directives</option>
            </select>
          </div>
        </motion.div>

        {/* Engagements Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
        >
          {engagements.map((engagement, index) => (
            <motion.div
              key={engagement.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{engagement.name}</h3>
                  <p className="text-gray-600 text-sm">{engagement.engagement_code}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setAssigningEngagement(engagement);
                      setShowAssignModal(true);
                    }}
                    className="text-purple-600 hover:text-purple-900 transition-colors"
                    title="Assign Users"
                  >
                    <Users className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      setEditingEngagement(engagement);
                      setShowEditModal(true);
                    }}
                    className="text-blue-600 hover:text-blue-900 transition-colors"
                    title="Edit Engagement"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteEngagement(engagement.id)}
                    className="text-red-600 hover:text-red-900 transition-colors"
                    title="Delete Engagement"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Client and Framework */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Building className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-700">{engagement.client_name}</span>
                </div>
                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getFrameworkColor(engagement.framework)}`}>
                  {engagement.framework}
                </span>
              </div>

              {/* Status and Progress */}
              <div className="flex items-center justify-between mb-4">
                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(engagement.status)}`}>
                  {engagement.status.replace('_', ' ')}
                </span>
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-700">{engagement.completion_percentage}% complete</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div
                  className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${engagement.completion_percentage}%` }}
                ></div>
              </div>

              {/* Team Information */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Lead:</span>
                  <span className="font-medium text-gray-900">{engagement.team_info?.lead || 'Unassigned'}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Analysts:</span>
                  <span className="font-medium text-gray-900">{engagement.team_info?.analysts?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Auditors:</span>
                  <span className="font-medium text-gray-900">{engagement.team_info?.auditors?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Leadership:</span>
                  <span className="font-medium text-gray-900">{engagement.team_info?.leadership?.length || 0}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>{engagement.target_quarter}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Target className="h-4 w-4" />
                  <span>{engagement.total_controls} controls</span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Pagination */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {Math.min((pagination.current_page - 1) * 20 + 1, pagination.total_count)} to{' '}
              {Math.min(pagination.current_page * 20, pagination.total_count)} of {pagination.total_count} engagements
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setPagination({ ...pagination, current_page: pagination.current_page - 1 })}
                disabled={!pagination.has_previous}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => setPagination({ ...pagination, current_page: pagination.current_page + 1 })}
                disabled={!pagination.has_next}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </motion.div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4"
          >
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <span className="text-red-800">{error}</span>
            </div>
          </motion.div>
        )}

        {/* Modals */}
        <AnimatePresence>
          {showCreateModal && (
            <EngagementForm
              onSubmit={handleCreateEngagement}
              onClose={() => setShowCreateModal(false)}
            />
          )}
          {showEditModal && editingEngagement && (
            <EngagementForm
              engagement={editingEngagement}
              onSubmit={(data) => handleUpdateEngagement(editingEngagement.id, data)}
              onClose={() => {
                setShowEditModal(false);
                setEditingEngagement(null);
              }}
            />
          )}
          {showAssignModal && assigningEngagement && (
            <UserAssignmentModal
              engagement={assigningEngagement}
              onSubmit={handleAssignUsers}
              onClose={() => {
                setShowAssignModal(false);
                setAssigningEngagement(null);
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EngagementManagement;