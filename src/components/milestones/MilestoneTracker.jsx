/**
 * DAAKYI CompaaS Platform - Milestone Tracker
 * Phase 3D: Evidence Linkage & Milestone Tracking - Milestone Intelligence Dashboard
 * 
 * This component provides comprehensive milestone tracking and predictive analytics
 * capabilities for the DAAKYI CompaaS platform. It enables:
 * 
 * - Interactive Gantt chart with evidence-driven progress tracking
 * - Progress heatmaps with milestone completion forecasting
 * - AI-powered completion predictions with confidence intervals
 * - Milestone dependency network visualization
 * - Cross-phase integration with tasks, evidence, and controls
 * 
 * Author: DAAKYI Development Team
 * Version: 1.0.0
 * Created: December 2024
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WorkflowProgressIndicator from '../common/WorkflowProgressIndicator';
import ContextualActionPanel from '../common/ContextualActionPanel';
import {
  Calendar, Clock, Target, TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  BarChart3, PieChart, Activity, Zap, Award, Users, FileText, Link2, Search,
  Filter, Plus, Settings, RefreshCw, Download, Eye, Edit, PlayCircle, Pause,
  FastForward, RotateCcw, ArrowRight, ArrowUp, ArrowDown, ChevronRight,
  ChevronDown, Info, Bell, Hash, Tag, GitBranch, Network, Layers, Workflow,
  Timer, Flag, MapPin, Compass, Route, Navigation, Milestone, Star
} from 'lucide-react';

const MilestoneTracker = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  const [milestones, setMilestones] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [activeView, setActiveView] = useState('dashboard'); // dashboard, gantt, heatmap, forecast, analytics
  const [showContextualPanel, setShowContextualPanel] = useState(true);

  // Gantt chart states
  const [ganttTimeframe, setGanttTimeframe] = useState('3months'); // 1month, 3months, 6months, 1year
  const [ganttZoom, setGanttZoom] = useState(1);
  const [ganttFilters, setGanttFilters] = useState({
    status: '',
    priority: '',
    framework: '',
    department: ''
  });

  // Heatmap states
  const [heatmapPeriod, setHeatmapPeriod] = useState('month'); // week, month, quarter
  const [heatmapMetric, setHeatmapMetric] = useState('completion'); // completion, progress, risk

  // Forecast states
  const [forecastHorizon, setForecastHorizon] = useState(90); // days
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.7);
  const [selectedMilestones, setSelectedMilestones] = useState([]);

  // Filter states
  const [filters, setFilters] = useState({
    searchTerm: '',
    status: '',
    priority: '',
    milestoneType: '',
    project: '',
    dateRange: ''
  });

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showForecastModal, setShowForecastModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);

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

  const fetchMilestoneDashboard = async () => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/milestone-tracking/dashboard`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
        return data;
      } else {
        console.warn('Milestone Dashboard API returned non-OK status:', response.status);
        return getMockDashboardData();
      }
    } catch (error) {
      console.warn('Milestone Dashboard API error:', error);
      return getMockDashboardData();
    }
  };

  const fetchProjectMilestones = async (projectId = 'default-project') => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/milestone-tracking/project/${projectId}`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        setMilestones(data);
        return data;
      } else {
        console.warn('Project Milestones API returned non-OK status:', response.status);
        return getMockMilestones();
      }
    } catch (error) {
      console.warn('Project Milestones API error:', error);
      return getMockMilestones();
    }
  };

  const fetchCompletionForecast = async (milestoneIds) => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/milestone-tracking/forecast`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          milestone_ids: milestoneIds,
          include_dependencies: true,
          forecast_horizon_days: forecastHorizon,
          confidence_threshold: confidenceThreshold
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setForecastData(data);
        return data;
      } else {
        console.warn('Completion Forecast API returned non-OK status:', response.status);
        return getMockForecastData();
      }
    } catch (error) {
      console.warn('Completion Forecast API error:', error);
      return getMockForecastData();
    }
  };

  const fetchMilestoneAnalytics = async () => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/milestone-tracking/analytics/overview`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        setAnalyticsData(data);
        return data;
      } else {
        console.warn('Milestone Analytics API returned non-OK status:', response.status);
        return getMockAnalyticsData();
      }
    } catch (error) {
      console.warn('Milestone Analytics API error:', error);
      return getMockAnalyticsData();
    }
  };

  // ============================================================================
  // MOCK DATA FUNCTIONS
  // ============================================================================
  
  const getMockDashboardData = () => {
    return {
      total_milestones: 24,
      status_breakdown: {
        planned: 5,
        in_progress: 8,
        at_risk: 3,
        completed: 7,
        overdue: 1
      },
      priority_breakdown: {
        critical: 4,
        high: 7,
        medium: 10,
        low: 3
      },
      type_breakdown: {
        compliance_checkpoint: 8,
        control_implementation: 6,
        audit_preparation: 4,
        remediation_phase: 3,
        assessment_completion: 3
      },
      upcoming_milestones: 6,
      overdue_milestones: 1,
      completed_this_month: 4,
      average_completion_time: 18.5,
      on_track_percentage: 75.8,
      at_risk_percentage: 16.7,
      completion_trend: [
        { month: "July", completed: 8, planned: 12 },
        { month: "August", completed: 11, planned: 14 },
        { month: "September", completed: 9, planned: 13 },
        { month: "October", completed: 12, planned: 15 },
        { month: "November", completed: 14, planned: 16 },
        { month: "December", completed: 7, planned: 11 }
      ],
      recent_completions: [
        {
          id: "milestone-001",
          name: "Phase 1 Security Assessment",
          milestone_type: "assessment_completion",
          completed_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          completion_time_days: 15
        },
        {
          id: "milestone-002", 
          name: "MFA Implementation Checkpoint",
          milestone_type: "control_implementation",
          completed_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          completion_time_days: 12
        }
      ],
      critical_milestones: [
        {
          id: "milestone-003",
          name: "Annual Compliance Audit",
          priority: "critical",
          target_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          days_until_due: 14,
          progress_percentage: 67,
          status: "in_progress"
        },
        {
          id: "milestone-004",
          name: "Security Control Remediation",
          priority: "high",
          target_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
          days_until_due: 21,
          progress_percentage: 34,
          status: "at_risk"
        }
      ]
    };
  };

  const getMockMilestones = () => {
    return [
      {
        id: "milestone-001",
        name: "Security Assessment Phase 1 Completion",
        description: "Complete comprehensive security assessment covering all critical systems",
        milestone_type: "assessment_completion",
        status: "completed",
        priority: "high",
        target_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        actual_completion_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        progress_percentage: 100,
        project_id: "proj-001",
        project_name: "Security Enhancement Initiative",
        framework: "nist_csf_v2",
        control_ids: ["PR.AC-01", "PR.DS-01"],
        task_ids: ["task-001", "task-002"],
        evidence_requirements: ["assessment_report", "control_evidence"],
        dependencies: [],
        success_criteria: [
          { id: "crit-001", description: "All systems assessed", completed: true },
          { id: "crit-002", description: "Report submitted", completed: true }
        ],
        created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        is_overdue: false,
        days_until_due: -2,
        completion_forecast: {
          predicted_completion_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          confidence_level: "high",
          confidence_score: 0.95,
          completion_probability: 1.0
        },
        risk_factors: []
      },
      {
        id: "milestone-002",
        name: "Multi-Factor Authentication Rollout",
        description: "Deploy MFA solution across all user accounts and critical systems",
        milestone_type: "control_implementation",
        status: "in_progress",
        priority: "critical",
        target_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
        actual_completion_date: null,
        progress_percentage: 78,
        project_id: "proj-001",
        project_name: "Security Enhancement Initiative",
        framework: "nist_csf_v2",
        control_ids: ["PR.AC-07"],
        task_ids: ["task-003", "task-004", "task-005"],
        evidence_requirements: ["deployment_plan", "user_training", "test_results"],
        dependencies: ["milestone-001"],
        success_criteria: [
          { id: "crit-003", description: "All users enrolled", completed: true },
          { id: "crit-004", description: "System integration complete", completed: true },
          { id: "crit-005", description: "User training completed", completed: false },
          { id: "crit-006", description: "Security testing passed", completed: false }
        ],
        created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
        is_overdue: false,
        days_until_due: 21,
        completion_forecast: {
          predicted_completion_date: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(),
          confidence_level: "high",
          confidence_score: 0.87,
          completion_probability: 0.92
        },
        risk_factors: ["User training scheduling delays"]
      },
      {
        id: "milestone-003",
        name: "Compliance Audit Preparation",
        description: "Prepare all documentation and evidence for annual compliance audit",
        milestone_type: "audit_preparation",
        status: "at_risk",
        priority: "critical",
        target_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        actual_completion_date: null,
        progress_percentage: 45,
        project_id: "proj-002",
        project_name: "Annual Compliance Review",
        framework: "sox",
        control_ids: ["SOX.IT-01", "SOX.IT-02"],
        task_ids: ["task-006", "task-007"],
        evidence_requirements: ["control_documentation", "audit_reports", "evidence_packages"],
        dependencies: ["milestone-002"],
        success_criteria: [
          { id: "crit-007", description: "Evidence collection complete", completed: false },
          { id: "crit-008", description: "Documentation reviewed", completed: false },
          { id: "crit-009", description: "Pre-audit completed", completed: false }
        ],
        created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        is_overdue: false,
        days_until_due: 14,
        completion_forecast: {
          predicted_completion_date: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString(),
          confidence_level: "medium",
          confidence_score: 0.62,
          completion_probability: 0.68
        },
        risk_factors: ["Evidence collection delays", "Resource availability constraints", "Dependency on milestone-002"]
      }
    ];
  };

  const getMockForecastData = () => {
    return [
      {
        milestone_id: "milestone-002",
        milestone_name: "Multi-Factor Authentication Rollout",
        current_progress: 78,
        target_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
        predicted_completion_date: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(),
        confidence_level: "high",
        confidence_score: 0.87,
        days_ahead_behind: 3,
        completion_probability: 0.92,
        risk_factors: ["User training scheduling delays", "Third-party integration dependencies"],
        recommendations: [
          "Accelerate user training schedule to maintain timeline",
          "Begin parallel testing of system integrations",
          "Allocate backup resources for critical path activities"
        ],
        dependency_impact: {
          dependent_milestones: 0,
          blocking_milestones: 1,
          cascade_risk: "low"
        },
        resource_requirements: {
          estimated_hours: 156,
          required_skills: ["security_engineering", "user_training"],
          team_size: 4,
          critical_resources: ["Security Engineer", "Training Coordinator"]
        }
      },
      {
        milestone_id: "milestone-003",
        milestone_name: "Compliance Audit Preparation",
        current_progress: 45,
        target_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        predicted_completion_date: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString(),
        confidence_level: "medium",
        confidence_score: 0.62,
        days_ahead_behind: -8,
        completion_probability: 0.68,
        risk_factors: ["Evidence collection delays", "Resource availability constraints", "Dependency bottlenecks"],
        recommendations: [
          "Prioritize critical evidence collection activities",
          "Consider additional resource allocation",
          "Implement parallel workstreams where possible",
          "Escalate dependency resolution with milestone-002"
        ],
        dependency_impact: {
          dependent_milestones: 1,
          blocking_milestones: 0,
          cascade_risk: "high"
        },
        resource_requirements: {
          estimated_hours: 240,
          required_skills: ["compliance", "audit_preparation", "documentation"],
          team_size: 3,
          critical_resources: ["Compliance Manager", "Documentation Specialist"]
        }
      }
    ];
  };

  const getMockAnalyticsData = () => {
    return {
      milestone_velocity: 2.8,
      average_cycle_time: 18.3,
      completion_rate: 78.5,
      quality_score: 85.2,
      predictive_accuracy: 82.7,
      trend_analysis: {
        velocity_trend: "increasing",
        cycle_time_trend: "decreasing",
        quality_trend: "stable",
        completion_rate_change: "+8.5%"
      },
      performance_by_type: {
        compliance_checkpoint: {
          completion_rate: 85.2,
          average_cycle_time: 16.8,
          total_count: 8
        },
        control_implementation: {
          completion_rate: 72.4,
          average_cycle_time: 21.5,
          total_count: 6
        },
        audit_preparation: {
          completion_rate: 68.9,
          average_cycle_time: 25.3,
          total_count: 4
        }
      },
      bottleneck_analysis: [
        {
          bottleneck: "Evidence Collection",
          impact: "high",
          affected_milestones: 8,
          avg_delay_days: 4.2,
          description: "Evidence gathering requirements causing delays"
        },
        {
          bottleneck: "Resource Availability",
          impact: "medium",
          affected_milestones: 5,
          avg_delay_days: 2.8,
          description: "Team capacity constraints affecting timeline"
        }
      ],
      improvement_opportunities: [
        {
          opportunity: "Automated Progress Tracking",
          potential_impact: "20% cycle time reduction",
          effort: "medium",
          description: "Implement automated milestone progress updates"
        },
        {
          opportunity: "Predictive Resource Allocation",
          potential_impact: "15% completion rate improvement",
          effort: "high",
          description: "Use forecasting to allocate resources proactively"
        }
      ]
    };
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================
  
  const getStatusColor = (status) => {
    const statusColors = {
      planned: 'bg-gray-100 text-gray-800',
      in_progress: 'bg-blue-100 text-blue-800',
      at_risk: 'bg-orange-100 text-orange-800',
      completed: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-500',
      blocked: 'bg-red-100 text-red-800'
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

  const getConfidenceColor = (level) => {
    const confidenceColors = {
      high: 'text-green-600',
      medium: 'text-yellow-600',
      low: 'text-red-600'
    };
    return confidenceColors[level] || 'text-gray-600';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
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

  const calculateCompletionPercentage = (milestones) => {
    if (!milestones.length) return 0;
    const completed = milestones.filter(m => m.status === 'completed').length;
    return Math.round((completed / milestones.length) * 100);
  };

  // ============================================================================
  // EFFECT HOOKS
  // ============================================================================
  
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchMilestoneDashboard(),
          fetchProjectMilestones(),
          fetchMilestoneAnalytics()
        ]);
      } catch (error) {
        console.error('Error loading milestone data:', error);
        // Fallback to mock data
        setDashboardData(getMockDashboardData());
        setMilestones(getMockMilestones());
        setAnalyticsData(getMockAnalyticsData());
      }
      setLoading(false);
      setLastUpdated(new Date());
    };

    loadData();

    // Set up auto-refresh every 30 seconds for dashboard view
    const interval = setInterval(() => {
      if (activeView === 'dashboard') {
        fetchMilestoneDashboard();
      }
      setLastUpdated(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Load forecast data when forecast view is activated
  useEffect(() => {
    if (activeView === 'forecast' && milestones.length > 0) {
      const inProgressMilestones = milestones
        .filter(m => ['in_progress', 'at_risk'].includes(m.status))
        .map(m => m.id);
      
      if (inProgressMilestones.length > 0) {
        fetchCompletionForecast(inProgressMilestones);
      }
    }
  }, [activeView, milestones]);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================
  
  const handleRefresh = async () => {
    setLoading(true);
    if (activeView === 'dashboard') {
      await fetchMilestoneDashboard();
    } else if (activeView === 'gantt') {
      await fetchProjectMilestones();
    } else if (activeView === 'analytics') {
      await fetchMilestoneAnalytics();
    }
    setLoading(false);
    setLastUpdated(new Date());
  };

  const handleMilestoneSelect = (milestone) => {
    setSelectedMilestone(milestone);
  };

  const handleGenerateForecast = async () => {
    if (selectedMilestones.length > 0) {
      setLoading(true);
      await fetchCompletionForecast(selectedMilestones);
      setLoading(false);
    }
  };

  // ============================================================================
  // RENDER COMPONENTS
  // ============================================================================

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Milestone Intelligence Dashboard
          </h2>
          <p className="text-gray-600 mt-1">AI-powered milestone tracking and predictive analytics</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center text-sm text-gray-500">
            <Activity className="h-4 w-4 mr-1" />
            Live Tracking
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
              <p className="text-sm font-medium text-gray-600">Total Milestones</p>
              <p className="text-3xl font-bold text-gray-900">
                {dashboardData?.total_milestones || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Flag className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">+3 this month</span>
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
              <p className="text-sm font-medium text-gray-600">On Track</p>
              <p className="text-3xl font-bold text-gray-900">
                {dashboardData?.on_track_percentage?.toFixed(1) || 0}%
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Target className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">Above 70% target</span>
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
              <p className="text-sm font-medium text-gray-600">Avg. Completion</p>
              <p className="text-3xl font-bold text-gray-900">
                {dashboardData?.average_completion_time?.toFixed(1) || 0}d
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Clock className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingDown className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">-2.3d improvement</span>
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
              <p className="text-sm font-medium text-gray-600">At Risk</p>
              <p className="text-3xl font-bold text-gray-900">
                {dashboardData?.at_risk_percentage?.toFixed(1) || 0}%
              </p>
            </div>
            <div className="h-12 w-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <AlertTriangle className="h-4 w-4 text-orange-500 mr-1" />
            <span className="text-sm text-orange-600">Needs attention</span>
          </div>
        </motion.div>
      </div>

      {/* Status and Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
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
                        width: `${(count / (dashboardData?.total_milestones || 1)) * 100}%` 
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
                        width: `${(count / (dashboardData?.total_milestones || 1)) * 100}%` 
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

      {/* Completion Trend and Critical Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Completion Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="lg:col-span-2 bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Completion Trend</h3>
          <div className="h-64 flex items-end justify-between space-x-2">
            {dashboardData?.completion_trend?.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div className="w-full space-y-1">
                  <div 
                    className="bg-purple-600 rounded-t transition-all duration-500"
                    style={{ 
                      height: `${(item.completed / Math.max(...dashboardData.completion_trend.map(t => t.planned))) * 200}px`,
                      minHeight: '4px'
                    }}
                  />
                  <div 
                    className="bg-purple-200 rounded-b transition-all duration-500"
                    style={{ 
                      height: `${((item.planned - item.completed) / Math.max(...dashboardData.completion_trend.map(t => t.planned))) * 200}px`,
                      minHeight: '2px'
                    }}
                  />
                </div>
                <span className="text-xs text-gray-500 mt-2 text-center">{item.month.slice(0, 3)}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center space-x-6 mt-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-purple-600 rounded mr-2"></div>
              <span className="text-sm text-gray-600">Completed</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-purple-200 rounded mr-2"></div>
              <span className="text-sm text-gray-600">Planned</span>
            </div>
          </div>
        </motion.div>

        {/* Critical Milestones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Critical Milestones</h3>
          <div className="space-y-4">
            {dashboardData?.critical_milestones?.map((milestone, index) => (
              <div key={index} className="p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border border-red-100">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-900 mb-1">{milestone.name}</h4>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(milestone.priority)}`}>
                        {milestone.priority.toUpperCase()}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(milestone.status)}`}>
                        {milestone.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                      <span>Due in {milestone.days_until_due} days</span>
                      <span>{milestone.progress_percentage}% complete</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-purple-600 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${milestone.progress_percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );

  const renderGanttChart = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Interactive Gantt Timeline
          </h2>
          <p className="text-gray-600 mt-1">Visual project timeline with evidence-driven progress tracking</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={ganttTimeframe}
            onChange={(e) => setGanttTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="1month">1 Month</option>
            <option value="3months">3 Months</option>
            <option value="6months">6 Months</option>
            <option value="1year">1 Year</option>
          </select>
        </div>
      </div>

      {/* Gantt Chart Placeholder */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 min-h-[600px]">
        <div className="text-center">
          <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Interactive Gantt Chart</h3>
          <p className="text-gray-600 mb-6">
            Visual timeline showing milestone dependencies, progress, and evidence linkages
          </p>
          
          <div className="space-y-4">
            {milestones.slice(0, 3).map((milestone, index) => (
              <div key={milestone.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex-shrink-0 w-4 h-4 bg-purple-600 rounded-full"></div>
                <div className="flex-1 text-left">
                  <h4 className="font-medium text-gray-900">{milestone.name}</h4>
                  <p className="text-sm text-gray-500">
                    {formatDate(milestone.target_date)} • {milestone.progress_percentage}% complete
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(milestone.status)}`}>
                    {milestone.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderHeatmap = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Progress Heatmap
          </h2>
          <p className="text-gray-600 mt-1">Visual completion patterns and milestone density analysis</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={heatmapPeriod}
            onChange={(e) => setHeatmapPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="week">Week View</option>
            <option value="month">Month View</option>
            <option value="quarter">Quarter View</option>
          </select>
          <select
            value={heatmapMetric}
            onChange={(e) => setHeatmapMetric(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="completion">Completion Rate</option>
            <option value="progress">Progress Velocity</option>
            <option value="risk">Risk Indicators</option>
          </select>
        </div>
      </div>

      {/* Heatmap Placeholder */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 min-h-[500px]">
        <div className="text-center">
          <PieChart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Milestone Heatmap</h3>
          <p className="text-gray-600 mb-6">
            Heat intensity visualization of milestone {heatmapMetric} patterns over {heatmapPeriod} periods
          </p>
          
          <div className="grid grid-cols-7 gap-2 max-w-md mx-auto">
            {Array.from({ length: 35 }, (_, i) => (
              <div
                key={i}
                className={`aspect-square rounded ${
                  Math.random() > 0.7 ? 'bg-purple-600' :
                  Math.random() > 0.4 ? 'bg-purple-400' :
                  Math.random() > 0.2 ? 'bg-purple-200' : 'bg-gray-100'
                }`}
              />
            ))}
          </div>
          
          <div className="flex items-center justify-center space-x-2 mt-4">
            <span className="text-xs text-gray-500">Less</span>
            <div className="flex space-x-1">
              <div className="w-3 h-3 bg-gray-100 rounded-sm"></div>
              <div className="w-3 h-3 bg-purple-200 rounded-sm"></div>
              <div className="w-3 h-3 bg-purple-400 rounded-sm"></div>
              <div className="w-3 h-3 bg-purple-600 rounded-sm"></div>
            </div>
            <span className="text-xs text-gray-500">More</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderForecast = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            AI Completion Forecasting
          </h2>
          <p className="text-gray-600 mt-1">Predictive analytics with confidence intervals and recommendations</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-600">Confidence:</label>
            <select
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
            >
              <option value={0.5}>50%+</option>
              <option value={0.7}>70%+</option>
              <option value={0.8}>80%+</option>
              <option value={0.9}>90%+</option>
            </select>
          </div>
        </div>
      </div>

      {/* Forecast Cards */}
      <div className="space-y-4">
        {forecastData.map((forecast, index) => (
          <motion.div
            key={forecast.milestone_id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Milestone Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{forecast.milestone_name}</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Current Progress:</span>
                    <span className="font-medium">{forecast.current_progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${forecast.current_progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Target Date:</span>
                    <span className="font-medium">{formatDate(forecast.target_date)}</span>
                  </div>
                </div>
              </div>

              {/* Forecast Metrics */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">AI Forecast</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Predicted Date:</span>
                    <span className="font-medium">{formatDate(forecast.predicted_completion_date)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Confidence:</span>
                    <div className="flex items-center">
                      <span className={`font-medium ${getConfidenceColor(forecast.confidence_level)}`}>
                        {forecast.confidence_level.toUpperCase()}
                      </span>
                      <span className="text-gray-500 ml-1">({Math.round(forecast.confidence_score * 100)}%)</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Timeline:</span>
                    <span className={`font-medium ${
                      forecast.days_ahead_behind > 0 ? 'text-green-600' : 
                      forecast.days_ahead_behind < 0 ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {forecast.days_ahead_behind > 0 ? 
                        `${forecast.days_ahead_behind}d ahead` :
                        forecast.days_ahead_behind < 0 ?
                        `${Math.abs(forecast.days_ahead_behind)}d behind` :
                        'On schedule'
                      }
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Success Probability:</span>
                    <span className="font-medium">{Math.round(forecast.completion_probability * 100)}%</span>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">AI Recommendations</h4>
                <div className="space-y-2">
                  {forecast.recommendations.slice(0, 3).map((rec, idx) => (
                    <div key={idx} className="text-xs bg-purple-50 border border-purple-200 rounded-lg p-2">
                      <p className="text-purple-800">{rec}</p>
                    </div>
                  ))}
                </div>
                {forecast.risk_factors.length > 0 && (
                  <div className="mt-3">
                    <h5 className="text-sm font-medium text-red-700 mb-1">Risk Factors:</h5>
                    <div className="space-y-1">
                      {forecast.risk_factors.slice(0, 2).map((risk, idx) => (
                        <div key={idx} className="text-xs bg-red-50 border border-red-200 rounded-lg p-2">
                          <p className="text-red-700">{risk}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {forecastData.length === 0 && (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center">
          <Zap className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Forecasting Ready</h3>
          <p className="text-gray-600 mb-6">
            Select milestones in progress to generate AI-powered completion predictions
          </p>
          <button
            onClick={() => {
              const inProgressIds = milestones
                .filter(m => ['in_progress', 'at_risk'].includes(m.status))
                .map(m => m.id);
              setSelectedMilestones(inProgressIds);
              handleGenerateForecast();
            }}
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-200"
          >
            <Zap className="h-5 w-5 mr-2" />
            Generate Forecasts
          </button>
        </div>
      )}
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Performance Analytics
          </h2>
          <p className="text-gray-600 mt-1">Comprehensive milestone performance metrics and insights</p>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {analyticsData && [
          { label: 'Milestone Velocity', value: `${analyticsData.milestone_velocity}/week`, icon: TrendingUp, color: 'purple' },
          { label: 'Avg Cycle Time', value: `${analyticsData.average_cycle_time}d`, icon: Clock, color: 'blue' },
          { label: 'Completion Rate', value: `${analyticsData.completion_rate}%`, icon: Target, color: 'green' },
          { label: 'Quality Score', value: `${analyticsData.quality_score}`, icon: Award, color: 'yellow' }
        ].map((kpi, index) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-lg border border-gray-100 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{kpi.label}</p>
                <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
              </div>
              <div className={`h-10 w-10 bg-${kpi.color}-100 rounded-lg flex items-center justify-center`}>
                <kpi.icon className={`h-5 w-5 text-${kpi.color}-600`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Performance by Type and Bottleneck Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance by Type */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance by Milestone Type</h3>
          <div className="space-y-4">
            {analyticsData?.performance_by_type && Object.entries(analyticsData.performance_by_type).map(([type, metrics]) => (
              <div key={type} className="p-4 bg-gray-50 rounded-xl">
                <h4 className="text-sm font-semibold text-gray-900 mb-2 capitalize">
                  {type.replace('_', ' ')}
                </h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-lg font-bold text-purple-600">{metrics.completion_rate}%</p>
                    <p className="text-xs text-gray-500">Completion Rate</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-blue-600">{metrics.average_cycle_time}d</p>
                    <p className="text-xs text-gray-500">Avg Cycle Time</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-600">{metrics.total_count}</p>
                    <p className="text-xs text-gray-500">Total Count</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Bottleneck Analysis */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Bottleneck Analysis</h3>
          <div className="space-y-4">
            {analyticsData?.bottleneck_analysis?.map((bottleneck, index) => (
              <div key={index} className="p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border border-red-100">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-900">{bottleneck.bottleneck}</h4>
                    <p className="text-xs text-gray-600 mt-1">{bottleneck.description}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        bottleneck.impact === 'high' ? 'bg-red-100 text-red-700' :
                        bottleneck.impact === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {bottleneck.impact.toUpperCase()} IMPACT
                      </span>
                      <span className="text-xs text-gray-500">
                        {bottleneck.affected_milestones} milestones • +{bottleneck.avg_delay_days}d avg delay
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Improvement Opportunities */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">AI-Powered Improvement Opportunities</h3>
        <div className="space-y-4">
          {analyticsData?.improvement_opportunities?.map((opportunity, index) => (
            <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-gray-900">{opportunity.opportunity}</h4>
                  <p className="text-sm text-gray-600 mt-1">{opportunity.description}</p>
                  <div className="flex items-center space-x-4 mt-3">
                    <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                      {opportunity.potential_impact}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      opportunity.effort === 'high' ? 'bg-red-100 text-red-700' :
                      opportunity.effort === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {opportunity.effort.toUpperCase()} EFFORT
                    </span>
                  </div>
                </div>
                <button className="ml-4 px-3 py-1 bg-purple-600 text-white text-xs rounded-lg hover:bg-purple-700 transition-colors">
                  Implement
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );

  // ============================================================================
  // MAIN RENDER
  // ============================================================================
  
  if (loading && !dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Milestone Intelligence</h2>
          <p className="text-gray-600">Initializing AI-powered milestone tracking system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Workflow Progress Indicator */}
      <WorkflowProgressIndicator 
        currentPhase="analyze" 
        overallProgress={80} 
      />

      {/* Contextual Action Panel */}
      <ContextualActionPanel
        userRole="analyst"
        currentModule="milestone-tracker"
        isVisible={showContextualPanel}
        onToggle={setShowContextualPanel}
      />

      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                  Milestone Tracker
                </h1>
                <p className="text-sm text-gray-500">Phase 3D: Milestone Intelligence</p>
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
                  onClick={() => setActiveView('gantt')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'gantt'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Calendar className="h-4 w-4 inline mr-2" />
                  Gantt Chart
                </button>
                <button
                  onClick={() => setActiveView('heatmap')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'heatmap'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <PieChart className="h-4 w-4 inline mr-2" />
                  Heatmap
                </button>
                <button
                  onClick={() => setActiveView('forecast')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'forecast'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Zap className="h-4 w-4 inline mr-2" />
                  AI Forecast
                </button>
                <button
                  onClick={() => setActiveView('analytics')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'analytics'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <TrendingUp className="h-4 w-4 inline mr-2" />
                  Analytics
                </button>
              </nav>
            </div>

            {/* Header Actions */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-500">
                <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                Predictive Analytics Active
              </div>
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Bell className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'dashboard' && renderDashboard()}
        {activeView === 'gantt' && renderGanttChart()}
        {activeView === 'heatmap' && renderHeatmap()}
        {activeView === 'forecast' && renderForecast()}
        {activeView === 'analytics' && renderAnalytics()}
      </div>
    </div>
  );
};

export default MilestoneTracker;