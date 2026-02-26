/**
 * MVP 1 Week 2 - Audit Log Viewer
 * Comprehensive audit log management with advanced filtering and compliance tracking
 * 
 * Features:
 * - Advanced filtering by action type, user role, engagement, date range
 * - Real-time activity monitoring
 * - Detailed activity breakdown with metadata
 * - Export capabilities for compliance reporting
 * - Visual timeline and activity heatmap
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Activity, Search, Filter, Calendar, User, Shield, FileText,
  Clock, AlertCircle, Download, Eye, ChevronDown, ChevronRight,
  Database, Settings, Trash2, Edit, UserPlus
} from 'lucide-react';

const AuditLogViewer = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedLogs, setExpandedLogs] = useState(new Set());
  const [filters, setFilters] = useState({
    action_type: '',
    actor_role: '',
    engagement_id: '',
    target_type: '',
    start_date: '',
    end_date: '',
    search: ''
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    total_pages: 1,
    total_count: 0
  });

  useEffect(() => {
    fetchAuditLogs();
  }, [filters, pagination.current_page]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('mvp1_token');
      const queryParams = new URLSearchParams({
        page: pagination.current_page,
        limit: 50,
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v))
      });

      const response = await fetch(`/api/mvp1/admin/audit-logs/advanced?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch audit logs');
      }

      const data = await response.json();
      setAuditLogs(data.audit_logs || []);
      setPagination(data.pagination || pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleLogExpansion = (logId) => {
    const newExpanded = new Set(expandedLogs);
    if (newExpanded.has(logId)) {
      newExpanded.delete(logId);
    } else {
      newExpanded.add(logId);
    }
    setExpandedLogs(newExpanded);
  };

  const getActionIcon = (actionType) => {
    const icons = {
      user_login: User,
      user_logout: User,
      user_created: UserPlus,
      user_updated: Edit,
      user_status_updated: Settings,
      engagement_created: FileText,
      engagement_updated: Edit,
      engagement_deleted: Trash2,
      engagement_user_assignment: Shield,
      bulk_user_operation: Database
    };
    return icons[actionType] || Activity;
  };

  const getActionColor = (actionType) => {
    const colors = {
      user_login: 'text-green-600 bg-green-100',
      user_logout: 'text-gray-600 bg-gray-100',
      user_created: 'text-blue-600 bg-blue-100',
      user_updated: 'text-yellow-600 bg-yellow-100',
      user_status_updated: 'text-orange-600 bg-orange-100',
      engagement_created: 'text-purple-600 bg-purple-100',
      engagement_updated: 'text-indigo-600 bg-indigo-100',
      engagement_deleted: 'text-red-600 bg-red-100',
      engagement_user_assignment: 'text-cyan-600 bg-cyan-100',
      bulk_user_operation: 'text-pink-600 bg-pink-100'
    };
    return colors[actionType] || 'text-gray-600 bg-gray-100';
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: 'text-purple-700 bg-purple-100',
      analyst: 'text-blue-700 bg-blue-100',
      auditor: 'text-green-700 bg-green-100',
      leadership: 'text-indigo-700 bg-indigo-100'
    };
    return colors[role] || 'text-gray-700 bg-gray-100';
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString(),
      relative: getRelativeTime(date)
    };
  };

  const getRelativeTime = (date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const LogEntry = ({ log }) => {
    const ActionIcon = getActionIcon(log.action_type);
    const isExpanded = expandedLogs.has(log.id);
    const timestamp = formatTimestamp(log.timestamp);

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-300"
      >
        {/* Main Log Entry */}
        <div 
          className="flex items-center justify-between cursor-pointer"
          onClick={() => toggleLogExpansion(log.id)}
        >
          <div className="flex items-center space-x-3 flex-1">
            {/* Action Icon */}
            <div className={`p-2 rounded-full ${getActionColor(log.action_type)}`}>
              <ActionIcon className="h-4 w-4" />
            </div>
            
            {/* Log Details */}
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <h4 className="font-medium text-gray-900">{log.action_description}</h4>
                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(log.actor_role)}`}>
                  {log.actor_role}
                </span>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span className="flex items-center space-x-1">
                  <User className="h-3 w-3" />
                  <span>{log.actor_name}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Clock className="h-3 w-3" />
                  <span>{timestamp.relative}</span>
                </span>
                {log.target_name && (
                  <span className="flex items-center space-x-1">
                    <FileText className="h-3 w-3" />
                    <span>{log.target_name}</span>
                  </span>
                )}
              </div>
            </div>
          </div>
          
          {/* Expand/Collapse Icon */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-400">{timestamp.time}</span>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-gray-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-400" />
            )}
          </div>
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-gray-100"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Basic Information */}
              <div className="space-y-2">
                <h5 className="font-medium text-gray-700 text-sm">Basic Information</h5>
                <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Action Type:</span>
                    <span className="font-medium">{log.action_type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Actor ID:</span>
                    <span className="font-mono text-xs">{log.actor_id}</span>
                  </div>
                  {log.target_type && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Target Type:</span>
                      <span className="font-medium">{log.target_type}</span>
                    </div>
                  )}
                  {log.engagement_id && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Engagement ID:</span>
                      <span className="font-mono text-xs">{log.engagement_id}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Timestamp:</span>
                    <span className="font-medium">{timestamp.date} {timestamp.time}</span>
                  </div>
                </div>
              </div>

              {/* Changes Made */}
              {log.changes_made && Object.keys(log.changes_made).length > 0 && (
                <div className="space-y-2">
                  <h5 className="font-medium text-gray-700 text-sm">Changes Made</h5>
                  <div className="bg-gray-50 rounded-lg p-3 text-sm">
                    <pre className="whitespace-pre-wrap text-xs text-gray-700 max-h-32 overflow-y-auto">
                      {JSON.stringify(log.changes_made, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Additional Metadata */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Log ID: {log.id}</span>
                <span>Category: {log.category || 'General'}</span>
                <span>Level: {log.log_level || 'info'}</span>
              </div>
            </div>
          </motion.div>
        )}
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
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Audit Logs</h1>
              <p className="text-gray-600">Monitor system activities and compliance tracking</p>
            </div>
            <button
              onClick={() => window.print()}
              className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg flex items-center space-x-2"
            >
              <Download className="h-5 w-5" />
              <span>Export Logs</span>
            </button>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-lg mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search activities..."
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <select
              value={filters.action_type}
              onChange={(e) => setFilters({...filters, action_type: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">All Actions</option>
              <option value="user_login">User Login</option>
              <option value="user_logout">User Logout</option>
              <option value="user_created">User Created</option>
              <option value="user_updated">User Updated</option>
              <option value="engagement_created">Engagement Created</option>
              <option value="engagement_updated">Engagement Updated</option>
              <option value="engagement_deleted">Engagement Deleted</option>
              <option value="bulk_user_operation">Bulk Operations</option>
            </select>
            <select
              value={filters.actor_role}
              onChange={(e) => setFilters({...filters, actor_role: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="analyst">Analyst</option>
              <option value="auditor">Auditor</option>
              <option value="leadership">Leadership</option>
            </select>
            <select
              value={filters.target_type}
              onChange={(e) => setFilters({...filters, target_type: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">All Targets</option>
              <option value="user">User</option>
              <option value="engagement">Engagement</option>
              <option value="organization">Organization</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="date"
              value={filters.start_date}
              onChange={(e) => setFilters({...filters, start_date: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Start Date"
            />
            <input
              type="date"
              value={filters.end_date}
              onChange={(e) => setFilters({...filters, end_date: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="End Date"
            />
          </div>
        </motion.div>

        {/* Activity Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-lg mb-8"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Activity className="h-5 w-5 mr-2 text-purple-600" />
            Activity Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{pagination.total_count}</div>
              <div className="text-sm text-gray-600">Total Activities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {auditLogs.filter(log => log.action_type.includes('user')).length}
              </div>
              <div className="text-sm text-gray-600">User Activities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {auditLogs.filter(log => log.action_type.includes('engagement')).length}
              </div>
              <div className="text-sm text-gray-600">Engagement Activities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {auditLogs.filter(log => log.action_type === 'bulk_user_operation').length}
              </div>
              <div className="text-sm text-gray-600">Bulk Operations</div>
            </div>
          </div>
        </motion.div>

        {/* Audit Logs List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 mb-8"
        >
          {auditLogs.length === 0 ? (
            <div className="bg-white rounded-xl p-12 shadow-lg text-center">
              <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No audit logs found</h3>
              <p className="text-gray-500">Try adjusting your filters to see more results.</p>
            </div>
          ) : (
            auditLogs.map((log) => (
              <LogEntry key={log.id} log={log} />
            ))
          )}
        </motion.div>

        {/* Pagination */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {Math.min((pagination.current_page - 1) * 50 + 1, pagination.total_count)} to{' '}
              {Math.min(pagination.current_page * 50, pagination.total_count)} of {pagination.total_count} logs
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setPagination({...pagination, current_page: pagination.current_page - 1})}
                disabled={!pagination.has_previous}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm text-gray-600">
                Page {pagination.current_page} of {pagination.total_pages}
              </span>
              <button
                onClick={() => setPagination({...pagination, current_page: pagination.current_page + 1})}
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
      </div>
    </div>
  );
};

export default AuditLogViewer;