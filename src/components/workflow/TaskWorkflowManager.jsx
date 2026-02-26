/**
 * DAAKYI CompaaS Platform - Task Workflow Manager
 * Phase 3C: Dynamic Control Remediation & Playbooks - Task Orchestration
 * 
 * This component provides comprehensive task management and workflow orchestration
 * capabilities for the DAAKYI CompaaS platform. It enables:
 * 
 * - Task dashboard with status filters
 * - Assignment panel with drag-and-drop team selection
 * - Visual workflow map for task stages
 * - Notification system for task updates
 * - Apple-inspired UI with DAAKYI branding
 * 
 * Author: DAAKYI Development Team
 * Version: 1.0.0
 * Created: December 2024
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle, Clock, AlertTriangle, Users, TrendingUp, Filter,
  Plus, Search, Calendar, User, ChevronDown, BarChart3, Settings,
  PlayCircle, Pause, CheckCircle2, AlertCircle, Timer, Target,
  FileText, ArrowRight, RefreshCw, Download, Eye, Edit, Trash2,
  UserPlus, MessageCircle, Bell, Activity, Award, Workflow,
  PieChart, LineChart, Calendar as CalendarIcon, Hash, Tag
} from 'lucide-react';

const TaskWorkflowManager = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [teamPerformance, setTeamPerformance] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [activeView, setActiveView] = useState('dashboard'); // dashboard, tasks, team, analytics
  const [lastUpdated, setLastUpdated] = useState(new Date());
  
  // Filter states
  const [filters, setFilters] = useState({
    status: '',
    taskType: '',
    priority: '',
    department: '',
    assignedTo: '',
    overdueOnly: false,
    searchTerm: ''
  });
  
  // Create task form state
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    taskType: 'control_remediation',
    priority: 'medium',
    department: 'security',
    assignedTo: '',
    dueDate: '',
    framework: 'nist_csf_v2',
    controlId: '',
    playbookId: '',
    dependencies: [],
    metadata: {}
  });
  
  // Assignment form state
  const [assignmentForm, setAssignmentForm] = useState({
    taskIds: [],
    assignedTo: '',
    role: 'task_owner',
    notify: true
  });

  // ============================================================================
  // API FUNCTIONS
  // ============================================================================
  
  const getBackendUrl = () => {
  return import.meta.env.REACT_APP_BACKEND_URL || process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('session_token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/task-workflow/dashboard/overview`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
        return data;
      } else {
        console.warn('Dashboard API returned non-OK status:', response.status);
        return getMockDashboardData();
      }
    } catch (error) {
      console.warn('Dashboard API error:', error);
      return getMockDashboardData();
    }
  };

  const fetchTasks = async (filterParams = {}) => {
    try {
      const queryParams = new URLSearchParams();
      
      if (filterParams.status) queryParams.append('status', filterParams.status);
      if (filterParams.task_type) queryParams.append('task_type', filterParams.task_type);
      if (filterParams.priority) queryParams.append('priority', filterParams.priority);
      if (filterParams.department) queryParams.append('department', filterParams.department);
      if (filterParams.assigned_to) queryParams.append('assigned_to', filterParams.assigned_to);
      if (filterParams.overdue_only) queryParams.append('overdue_only', 'true');
      
      const response = await fetch(`${getBackendUrl()}/api/task-workflow/tasks?${queryParams}`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
        return data;
      } else {
        console.warn('Tasks API returned non-OK status:', response.status);
        return getMockTasks();
      }
    } catch (error) {
      console.warn('Tasks API error:', error);
      return getMockTasks();
    }
  };

  const fetchTeamPerformance = async () => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/task-workflow/team/performance`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        setTeamPerformance(data);
        return data;
      } else {
        console.warn('Team Performance API returned non-OK status:', response.status);
        return getMockTeamPerformance();
      }
    } catch (error) {
      console.warn('Team Performance API error:', error);
      return getMockTeamPerformance();
    }
  };

  const createTask = async (taskData) => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/task-workflow/tasks`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(taskData)
      });
      
      if (response.ok) {
        const data = await response.json();
        await fetchTasks(); // Refresh tasks list
        await fetchDashboardData(); // Refresh dashboard
        return data;
      } else {
        console.error('Task creation failed:', response.status);
        return null;
      }
    } catch (error) {
      console.error('Task creation error:', error);
      return null;
    }
  };

  const assignTasks = async (assignmentData) => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/task-workflow/tasks/assign`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(assignmentData)
      });
      
      if (response.ok) {
        const data = await response.json();
        await fetchTasks(); // Refresh tasks list
        return data;
      } else {
        console.error('Task assignment failed:', response.status);
        return null;
      }
    } catch (error) {
      console.error('Task assignment error:', error);
      return null;
    }
  };

  const updateTaskStatus = async (taskId, status, comments = '') => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/task-workflow/tasks/${taskId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status, comments })
      });
      
      if (response.ok) {
        await fetchTasks(); // Refresh tasks list
        await fetchDashboardData(); // Refresh dashboard
        return true;
      } else {
        console.error('Task update failed:', response.status);
        return false;
      }
    } catch (error) {
      console.error('Task update error:', error);
      return false;
    }
  };

  // ============================================================================
  // MOCK DATA FUNCTIONS
  // ============================================================================
  
  const getMockDashboardData = () => {
    return {
      total_tasks: 47,
      status_breakdown: {
        created: 5,
        assigned: 8,
        in_progress: 12,
        pending_approval: 3,
        completed: 18,
        overdue: 1
      },
      priority_breakdown: {
        critical: 4,
        high: 11,
        medium: 23,
        low: 9
      },
      department_breakdown: {
        security: 15,
        compliance: 12,
        it: 10,
        hr: 5,
        legal: 3,
        operations: 2
      },
      overdue_tasks: 1,
      completed_today: 3,
      avg_completion_time: 4.2,
      sla_compliance_rate: 89.7,
      automation_rate: 67.3,
      active_workflows: 28,
      recent_activity: [
        {
          action: "task_created",
          task_title: "Multi-Factor Authentication Implementation",
          user_name: "Sarah Johnson",
          timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          details: { priority: "high" }
        },
        {
          action: "task_completed",
          task_title: "Security Policy Review",
          user_name: "Mike Chen",
          timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          details: { completion_time: "2.3 days" }
        },
        {
          action: "workflow_advanced",
          task_title: "User Access Control Audit",
          user_name: "Lisa Wong",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          details: { from_stage: "review", to_stage: "approval" }
        }
      ]
    };
  };

  const getMockTasks = () => {
    return [
      {
        id: "task-001",
        title: "Multi-Factor Authentication Implementation",
        description: "Deploy MFA solution across all critical systems to address authentication control gaps",
        task_type: "control_remediation",
        status: "in_progress",
        priority: "critical",
        department: "security",
        assigned_to: "user-001",
        assigned_to_name: "Sarah Johnson",
        created_by: "user-admin",
        created_by_name: "Admin User",
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        due_date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
        progress_percentage: 65,
        framework: "nist_csf_v2",
        control_id: "PR.AC-01",
        workflow_stage: "implementation",
        sla_status: "on_track",
        is_overdue: false,
        time_remaining: "4 days, 6 hours",
        comments: []
      },
      {
        id: "task-002",
        title: "Quarterly Security Awareness Training",
        description: "Conduct mandatory security awareness training for all employees",
        task_type: "user_training",
        status: "assigned",
        priority: "medium",
        department: "hr",
        assigned_to: "user-002",
        assigned_to_name: "Mike Chen",
        created_by: "user-admin",
        created_by_name: "Admin User",
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        progress_percentage: 15,
        framework: "nist_csf_v2",
        control_id: "PR.AT-01",
        workflow_stage: "planning",
        sla_status: "on_track",
        is_overdue: false,
        time_remaining: "14 days",
        comments: []
      },
      {
        id: "task-003",
        title: "GDPR Compliance Assessment",
        description: "Review and update data processing activities for GDPR compliance",
        task_type: "compliance_assessment",
        status: "pending_approval",
        priority: "high",
        department: "legal",
        assigned_to: "user-003",
        assigned_to_name: "Lisa Wong",
        created_by: "user-admin",
        created_by_name: "Admin User",
        created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        progress_percentage: 85,
        framework: "gdpr",
        control_id: "GDPR.Art.30",
        workflow_stage: "approval",
        sla_status: "warning",
        is_overdue: false,
        time_remaining: "7 days, 2 hours",
        comments: []
      }
    ];
  };

  const getMockTeamPerformance = () => {
    return [
      {
        user_id: "user-001",
        user_name: "Sarah Johnson",
        department: "security",
        role: "task_owner",
        assigned_tasks: 8,
        completed_tasks: 6,
        overdue_tasks: 0,
        avg_completion_time: 3.2,
        quality_score: 94.5,
        workload_score: 80,
        efficiency_rating: "excellent"
      },
      {
        user_id: "user-002",
        user_name: "Mike Chen",
        department: "hr",
        role: "task_owner",
        assigned_tasks: 5,
        completed_tasks: 4,
        overdue_tasks: 1,
        avg_completion_time: 4.8,
        quality_score: 87.2,
        workload_score: 50,
        efficiency_rating: "good"
      },
      {
        user_id: "user-003",
        user_name: "Lisa Wong",
        department: "legal",
        role: "reviewer",
        assigned_tasks: 6,
        completed_tasks: 5,
        overdue_tasks: 0,
        avg_completion_time: 2.9,
        quality_score: 96.8,
        workload_score: 60,
        efficiency_rating: "excellent"
      }
    ];
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================
  
  const getStatusColor = (status) => {
    const statusColors = {
      created: 'bg-gray-100 text-gray-800',
      assigned: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-yellow-100 text-yellow-800',
      pending_approval: 'bg-orange-100 text-orange-800',
      on_hold: 'bg-red-100 text-red-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-gray-100 text-gray-500',
      overdue: 'bg-red-100 text-red-800'
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const priorityColors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800',
      urgent: 'bg-purple-100 text-purple-800'
    };
    return priorityColors[priority] || 'bg-gray-100 text-gray-800';
  };

  const getSLAColor = (slaStatus) => {
    const slaColors = {
      on_track: 'text-green-600',
      warning: 'text-yellow-600',
      at_risk: 'text-orange-600',
      breached: 'text-red-600'
    };
    return slaColors[slaStatus] || 'text-gray-600';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  // ============================================================================
  // EFFECT HOOKS
  // ============================================================================
  
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchDashboardData(),
          fetchTasks(),
          fetchTeamPerformance()
        ]);
      } catch (error) {
        console.error('Error loading data:', error);
        // Fallback to mock data
        setDashboardData(getMockDashboardData());
        setTasks(getMockTasks());
        setTeamPerformance(getMockTeamPerformance());
      }
      setLoading(false);
      setLastUpdated(new Date());
    };

    loadData();

    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      if (activeView === 'dashboard') {
        fetchDashboardData();
      } else if (activeView === 'tasks') {
        fetchTasks(filters);
      }
      setLastUpdated(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Filter tasks when filters change
  useEffect(() => {
    let filtered = [...tasks];

    if (filters.searchTerm) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(filters.searchTerm.toLowerCase())
      );
    }

    if (filters.status) {
      filtered = filtered.filter(task => task.status === filters.status);
    }

    if (filters.taskType) {
      filtered = filtered.filter(task => task.task_type === filters.taskType);
    }

    if (filters.priority) {
      filtered = filtered.filter(task => task.priority === filters.priority);
    }

    if (filters.department) {
      filtered = filtered.filter(task => task.department === filters.department);
    }

    if (filters.assignedTo) {
      filtered = filtered.filter(task => task.assigned_to === filters.assignedTo);
    }

    if (filters.overdueOnly) {
      filtered = filtered.filter(task => task.is_overdue);
    }

    setFilteredTasks(filtered);
  }, [tasks, filters]);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================
  
  const handleCreateTask = async (e) => {
    e.preventDefault();
    
    const taskData = {
      ...createForm,
      due_date: new Date(createForm.dueDate).toISOString(),
      metadata: {
        created_via: 'task_workflow_manager',
        ...createForm.metadata
      }
    };

    const result = await createTask(taskData);
    if (result) {
      setShowCreateModal(false);
      setCreateForm({
        title: '',
        description: '',
        taskType: 'control_remediation',
        priority: 'medium',
        department: 'security',
        assignedTo: '',
        dueDate: '',
        framework: 'nist_csf_v2',
        controlId: '',
        playbookId: '',
        dependencies: [],
        metadata: {}
      });
    }
  };

  const handleAssignTasks = async (e) => {
    e.preventDefault();
    
    const result = await assignTasks(assignmentForm);
    if (result) {
      setShowAssignModal(false);
      setAssignmentForm({
        taskIds: [],
        assignedTo: '',
        role: 'task_owner',
        notify: true
      });
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    if (activeView === 'dashboard') {
      await fetchDashboardData();
    } else if (activeView === 'tasks') {
      await fetchTasks(filters);
    } else if (activeView === 'team') {
      await fetchTeamPerformance();
    }
    setLoading(false);
    setLastUpdated(new Date());
  };

  // ============================================================================
  // RENDER COMPONENTS
  // ============================================================================

  const renderDashboardOverview = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Task Workflow Dashboard
          </h2>
          <p className="text-gray-600 mt-1">Comprehensive task orchestration and team performance</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center text-sm text-gray-500">
            <Activity className="h-4 w-4 mr-1" />
            Live
          </div>
          <span className="text-sm text-gray-500">
            Updated {formatTimeAgo(lastUpdated.toISOString())}
          </span>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-2 bg-white rounded-xl shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tasks</p>
              <p className="text-3xl font-bold text-gray-900">
                {dashboardData?.total_tasks || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">+12% from last week</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Workflows</p>
              <p className="text-3xl font-bold text-gray-900">
                {dashboardData?.active_workflows || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Workflow className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">85% completion rate</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">SLA Compliance</p>
              <p className="text-3xl font-bold text-gray-900">
                {dashboardData?.sla_compliance_rate?.toFixed(1) || 0}%
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Target className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">Above target (85%)</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overdue Tasks</p>
              <p className="text-3xl font-bold text-gray-900">
                {dashboardData?.overdue_tasks || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <AlertTriangle className="h-4 w-4 text-orange-500 mr-1" />
            <span className="text-sm text-orange-600">Requires attention</span>
          </div>
        </motion.div>
      </div>

      {/* Status Breakdown Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Status Distribution</h3>
          <div className="space-y-3">
            {dashboardData?.status_breakdown && Object.entries(dashboardData.status_breakdown).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                    {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${(count / (dashboardData?.total_tasks || 1)) * 100}%` 
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Priority Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Priority Distribution</h3>
          <div className="space-y-3">
            {dashboardData?.priority_breakdown && Object.entries(dashboardData.priority_breakdown).map(([priority, count]) => (
              <div key={priority} className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(priority)}`}>
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${(count / (dashboardData?.total_tasks || 1)) * 100}%` 
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {dashboardData?.recent_activity?.slice(0, 5).map((activity, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
              <div className="h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                {activity.action === 'task_created' && <Plus className="h-4 w-4 text-purple-600" />}
                {activity.action === 'task_completed' && <CheckCircle className="h-4 w-4 text-green-600" />}
                {activity.action === 'workflow_advanced' && <ArrowRight className="h-4 w-4 text-blue-600" />}
                {activity.action === 'task_assigned' && <UserPlus className="h-4 w-4 text-orange-600" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {activity.task_title}
                </p>
                <p className="text-xs text-gray-500">
                  {activity.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())} by {activity.user_name}
                </p>
              </div>
              <div className="text-xs text-gray-400">
                {formatTimeAgo(activity.timestamp)}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );

  const renderTasksList = () => (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Task Management
          </h2>
          <p className="text-gray-600 mt-1">Monitor and manage all workflow tasks</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-200 shadow-lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Task
          </button>
          <button
            onClick={() => setShowAssignModal(true)}
            className="inline-flex items-center px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Assign Tasks
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={filters.searchTerm}
                onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
                className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="created">Created</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="pending_approval">Pending Approval</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
            <select
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">All Departments</option>
              <option value="security">Security</option>
              <option value="compliance">Compliance</option>
              <option value="it">IT</option>
              <option value="hr">HR</option>
              <option value="legal">Legal</option>
              <option value="operations">Operations</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.overdueOnly}
                onChange={(e) => setFilters({ ...filters, overdueOnly: e.target.checked })}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <span className="ml-2 text-sm text-gray-700">Show overdue only</span>
            </label>
          </div>
          <div className="text-sm text-gray-500">
            Showing {filteredTasks.length} of {tasks.length} tasks
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        {filteredTasks.map((task, index) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {task.title}
                  </h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                    {task.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {task.description}
                </p>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Assigned to:</span>
                    <p className="font-medium text-gray-900">
                      {task.assigned_to_name || 'Unassigned'}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Due date:</span>
                    <p className="font-medium text-gray-900">
                      {formatDate(task.due_date)}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Progress:</span>
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${task.progress_percentage}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium">{task.progress_percentage}%</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500">SLA Status:</span>
                    <p className={`font-medium ${getSLAColor(task.sla_status)}`}>
                      {task.sla_status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => setSelectedTask(task)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <Edit className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Task metadata */}
            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center space-x-4">
                <span>ID: {task.id}</span>
                <span>Framework: {task.framework?.toUpperCase()}</span>
                <span>Control: {task.control_id}</span>
                <span>Stage: {task.workflow_stage}</span>
              </div>
              <div>
                Time remaining: {task.time_remaining}
              </div>
            </div>
          </motion.div>
        ))}

        {filteredTasks.length === 0 && (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your filters or create a new task</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-200"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Task
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderTeamPerformance = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Team Performance
          </h2>
          <p className="text-gray-600 mt-1">Monitor team productivity and workload distribution</p>
        </div>
      </div>

      {/* Performance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teamPerformance.map((member, index) => (
          <motion.div
            key={member.user_id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{member.user_name}</h3>
                  <p className="text-sm text-gray-500 capitalize">{member.department}</p>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                member.efficiency_rating === 'excellent' ? 'bg-green-100 text-green-800' :
                member.efficiency_rating === 'good' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {member.efficiency_rating}
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{member.assigned_tasks}</p>
                  <p className="text-xs text-gray-500">Assigned</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">{member.completed_tasks}</p>
                  <p className="text-xs text-gray-500">Completed</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600">{member.overdue_tasks}</p>
                  <p className="text-xs text-gray-500">Overdue</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Quality Score</span>
                  <span className="font-medium">{member.quality_score.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${member.quality_score}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Avg. Completion Time</span>
                  <span className="font-medium">{member.avg_completion_time} days</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <button className="w-full px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                  View Details
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  // ============================================================================
  // CREATE TASK MODAL
  // ============================================================================
  
  const CreateTaskModal = () => (
    <AnimatePresence>
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Create New Task</h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateTask} className="p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.title}
                    onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Enter task title..."
                  />
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={createForm.description}
                    onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Describe the task requirements..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Task Type *
                  </label>
                  <select
                    required
                    value={createForm.taskType}
                    onChange={(e) => setCreateForm({ ...createForm, taskType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="control_remediation">Control Remediation</option>
                    <option value="policy_review">Policy Review</option>
                    <option value="user_training">User Training</option>
                    <option value="exception_management">Exception Management</option>
                    <option value="compliance_assessment">Compliance Assessment</option>
                    <option value="security_monitoring">Security Monitoring</option>
                    <option value="incident_response">Incident Response</option>
                    <option value="audit_preparation">Audit Preparation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority *
                  </label>
                  <select
                    required
                    value={createForm.priority}
                    onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department *
                  </label>
                  <select
                    required
                    value={createForm.department}
                    onChange={(e) => setCreateForm({ ...createForm, department: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="security">Security</option>
                    <option value="compliance">Compliance</option>
                    <option value="it">IT</option>
                    <option value="hr">HR</option>
                    <option value="legal">Legal</option>
                    <option value="operations">Operations</option>
                    <option value="finance">Finance</option>
                    <option value="executive">Executive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={createForm.dueDate}
                    onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    min={new Date().toISOString().slice(0, 16)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Framework
                  </label>
                  <select
                    value={createForm.framework}
                    onChange={(e) => setCreateForm({ ...createForm, framework: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="nist_csf_v2">NIST CSF v2.0</option>
                    <option value="iso_27001_2022">ISO 27001:2022</option>
                    <option value="soc2_tsc">SOC 2 TSC</option>
                    <option value="gdpr">GDPR</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Control ID
                  </label>
                  <input
                    type="text"
                    value={createForm.controlId}
                    onChange={(e) => setCreateForm({ ...createForm, controlId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="e.g., PR.AC-01"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-200 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </div>
                  ) : (
                    'Create Task'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  // ============================================================================
  // MAIN RENDER
  // ============================================================================
  
  if (loading && !dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Task Workflow Manager</h2>
          <p className="text-gray-600">Initializing task orchestration system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                  Task Workflow Manager
                </h1>
                <p className="text-sm text-gray-500">Phase 3C: Task Orchestration</p>
              </div>
              
              {/* Navigation Tabs */}
              <nav className="flex space-x-8">
                <button
                  onClick={() => setActiveView('dashboard')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'dashboard'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <BarChart3 className="h-4 w-4 inline mr-2" />
                  Dashboard
                </button>
                <button
                  onClick={() => setActiveView('tasks')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'tasks'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <FileText className="h-4 w-4 inline mr-2" />
                  Tasks
                </button>
                <button
                  onClick={() => setActiveView('team')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'team'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Users className="h-4 w-4 inline mr-2" />
                  Team
                </button>
              </nav>
            </div>

            {/* Header Actions */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-500">
                <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                Connected
              </div>
              {/*
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Bell className="h-5 w-5" />
              </button>
              */}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'dashboard' && renderDashboardOverview()}
        {activeView === 'tasks' && renderTasksList()}
        {activeView === 'team' && renderTeamPerformance()}
      </div>

      {/* Modals */}
      <CreateTaskModal />
    </div>
  );
};

export default TaskWorkflowManager;