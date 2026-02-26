import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Pause, Square, Settings, Save, Download, Upload, Share2,
  Plus, Trash2, Edit3, Copy, Move, ChevronRight, ChevronDown,
  Clock, Users, AlertTriangle, CheckCircle, Zap, Target,
  Workflow, FileText, Database, Bell, Eye, Shield, Code,
  GitBranch, BarChart3, Activity, RefreshCw, Filter, Search
} from 'lucide-react';

const PlaybookBuilder = () => {
  const [playbooks, setPlaybooks] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedPlaybook, setSelectedPlaybook] = useState(null);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [activeExecutions, setActiveExecutions] = useState([]);
  const [dashboardOverview, setDashboardOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFramework, setSelectedFramework] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Playbook categories configuration
  const categories = {
    all: { name: 'All Categories', icon: Workflow, color: 'gray' },
    access_control: { name: 'Access Control', icon: Shield, color: 'blue' },
    incident_response: { name: 'Incident Response', icon: AlertTriangle, color: 'red' },
    vulnerability_management: { name: 'Vulnerability Management', icon: Target, color: 'orange' },
    policy_management: { name: 'Policy Management', icon: FileText, color: 'green' },
    compliance_assessment: { name: 'Compliance Assessment', icon: CheckCircle, color: 'purple' },
    security_monitoring: { name: 'Security Monitoring', icon: Activity, color: 'indigo' },
    backup_recovery: { name: 'Backup & Recovery', icon: Database, color: 'cyan' },
    network_security: { name: 'Network Security', icon: GitBranch, color: 'teal' },
    data_protection: { name: 'Data Protection', icon: Eye, color: 'pink' },
    training_awareness: { name: 'Training & Awareness', icon: Users, color: 'yellow' }
  };

  // Framework configuration
  const frameworks = {
    all: { name: 'All Frameworks', color: 'gray' },
    nist_csf_v2: { name: 'NIST CSF v2.0', color: 'blue' },
    iso_27001_2022: { name: 'ISO 27001:2022', color: 'green' },
    soc2_tsc: { name: 'SOC 2 TSC', color: 'purple' },
    gdpr: { name: 'GDPR', color: 'orange' }
  };

  // Task type configuration
  const taskTypes = {
    manual: { name: 'Manual', icon: Users, color: 'blue' },
    automated: { name: 'Automated', icon: Zap, color: 'green' },
    approval: { name: 'Approval', icon: CheckCircle, color: 'yellow' },
    notification: { name: 'Notification', icon: Bell, color: 'orange' },
    validation: { name: 'Validation', icon: Eye, color: 'purple' },
    integration: { name: 'Integration', icon: GitBranch, color: 'indigo' }
  };

  // Status configuration
  const statusConfig = {
    draft: { name: 'Draft', color: 'gray', icon: Edit3 },
    active: { name: 'Active', color: 'green', icon: Play },
    paused: { name: 'Paused', color: 'yellow', icon: Pause },
    completed: { name: 'Completed', color: 'blue', icon: CheckCircle },
    failed: { name: 'Failed', color: 'red', icon: AlertTriangle },
    archived: { name: 'Archived', color: 'gray', icon: Square }
  };

  // Initialize data on component mount
  useEffect(() => {
    fetchPlaybookData();
    fetchActiveExecutions();
    fetchDashboardOverview();
    
    // Set up polling for active executions
    const interval = setInterval(() => {
      fetchActiveExecutions();
      fetchDashboardOverview();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchPlaybookData = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/remediation-playbooks/templates`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setTemplates(data.templates || []);
        setPlaybooks(data.templates || []);
        setIsLoading(false);
      } else {
        console.error('Failed to fetch playbook templates:', response.status);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error fetching playbook templates:', error);
      setIsLoading(false);
    }
  };

  const fetchActiveExecutions = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/remediation-playbooks/executions?status=active`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setActiveExecutions(data.executions || []);
      }
    } catch (error) {
      console.error('Error fetching active executions:', error);
    }
  };

  const fetchDashboardOverview = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/remediation-playbooks/dashboard/overview`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setDashboardOverview(data);
      }
    } catch (error) {
      console.error('Error fetching dashboard overview:', error);
    }
  };

  const executePlaybook = async (templateId) => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/remediation-playbooks/execute/${templateId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          trigger_type: 'manual',
          control_id: 'manual_execution',
          framework: 'manual'
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Playbook executed:', data);
        // Refresh active executions
        fetchActiveExecutions();
        fetchDashboardOverview();
      } else {
        console.error('Failed to execute playbook:', response.status);
      }
    } catch (error) {
      console.error('Error executing playbook:', error);
    }
  };

  const getFilteredPlaybooks = () => {
    let filtered = templates;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    // Filter by framework
    if (selectedFramework !== 'all') {
      filtered = filtered.filter(p => p.framework === selectedFramework);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    return filtered;
  };

  const getCategoryColorClass = (category) => {
    const colors = {
      access_control: 'text-blue-600 bg-blue-100',
      incident_response: 'text-red-600 bg-red-100',
      vulnerability_management: 'text-orange-600 bg-orange-100',
      policy_management: 'text-green-600 bg-green-100',
      compliance_assessment: 'text-purple-600 bg-purple-100',
      security_monitoring: 'text-indigo-600 bg-indigo-100',
      backup_recovery: 'text-cyan-600 bg-cyan-100',
      network_security: 'text-teal-600 bg-teal-100',
      data_protection: 'text-pink-600 bg-pink-100',
      training_awareness: 'text-yellow-600 bg-yellow-100'
    };
    return colors[category] || 'text-gray-600 bg-gray-100';
  };

  const getFrameworkColorClass = (framework) => {
    const colors = {
      nist_csf_v2: 'text-blue-600 bg-blue-100',
      iso_27001_2022: 'text-green-600 bg-green-100',
      soc2_tsc: 'text-purple-600 bg-purple-100',
      gdpr: 'text-orange-600 bg-orange-100'
    };
    return colors[framework] || 'text-gray-600 bg-gray-100';
  };

  const getSeverityColorClass = (severity) => {
    const colors = {
      critical: 'text-red-600 bg-red-100',
      high: 'text-orange-600 bg-orange-100',
      medium: 'text-yellow-600 bg-yellow-100',
      low: 'text-green-600 bg-green-100'
    };
    return colors[severity] || 'text-gray-600 bg-gray-100';
  };

  const formatDuration = (minutes) => {
    if (minutes < 60) {
      return `${minutes}m`;
    } else {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto mb-4 text-purple-600" size={48} />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Loading Playbook Builder</h2>
          <p className="text-slate-600">Initializing automation engine...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl">
              <Workflow className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                Automated Remediation Playbooks
              </h1>
              <p className="text-slate-600">Intelligent workflow automation for compliance remediation</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsBuilderOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus size={18} />
              <span>Create Playbook</span>
            </button>
            <button className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors">
              <Settings size={18} className="text-slate-600" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Dashboard Overview Cards */}
      {dashboardOverview && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Workflow className="text-blue-600" size={24} />
              </div>
              <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                Total Templates
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-800 mb-1">
              {dashboardOverview.overview?.total_templates || 0}
            </div>
            <div className="text-sm text-slate-600">
              Available workflows
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Play className="text-green-600" size={24} />
              </div>
              <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                Active Executions
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-800 mb-1">
              {dashboardOverview.overview?.active_executions || 0}
            </div>
            <div className="text-sm text-slate-600">
              Currently running
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <BarChart3 className="text-purple-600" size={24} />
              </div>
              <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                Success Rate
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-800 mb-1">
              {dashboardOverview.overview?.success_rate || 0}%
            </div>
            <div className="text-sm text-slate-600">
              Execution success
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Clock className="text-orange-600" size={24} />
              </div>
              <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                Time Savings
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-800 mb-1">
              {dashboardOverview.overview?.time_savings_percentage || 0}%
            </div>
            <div className="text-sm text-slate-600">
              Effort reduction
            </div>
          </div>
        </motion.div>
      )}

      {/* Active Executions */}
      {activeExecutions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Activity className="text-green-600" size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Active Executions</h3>
                <p className="text-sm text-slate-600">
                  {activeExecutions.length} playbooks currently running
                </p>
              </div>
            </div>
            <button className="text-sm text-purple-600 hover:text-purple-700 font-medium">
              View All
            </button>
          </div>

          <div className="space-y-4">
            {activeExecutions.slice(0, 3).map((execution) => (
              <div key={execution.id} className="flex items-center space-x-4 p-4 bg-slate-50 rounded-lg">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                  <Play className="text-white" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-slate-800 truncate">
                      {execution.template_name}
                    </h4>
                    <span className="text-sm text-slate-500">
                      {Math.round(execution.progress_percentage)}%
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-xs text-slate-500 mb-2">
                    <span>Framework: {frameworks[execution.framework]?.name || execution.framework}</span>
                    <span>•</span>
                    <span>Control: {execution.control_id}</span>
                    <span>•</span>
                    <span>Started: {new Date(execution.started_at).toLocaleTimeString()}</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-300"
                      style={{ width: `${execution.progress_percentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 mb-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Filter className="text-purple-600" size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">Filter Templates</h3>
              <p className="text-sm text-slate-600">Find the perfect playbook for your needs</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search playbooks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 w-full sm:w-64"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              {Object.entries(categories).map(([key, category]) => (
                <option key={key} value={key}>
                  {category.name}
                </option>
              ))}
            </select>

            {/* Framework Filter */}
            <select
              value={selectedFramework}
              onChange={(e) => setSelectedFramework(e.target.value)}
              className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              {Object.entries(frameworks).map(([key, framework]) => (
                <option key={key} value={key}>
                  {framework.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Playbook Templates Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        {getFilteredPlaybooks().map((template) => (
          <div key={template.id} className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 hover:shadow-2xl transition-all duration-300 group">
            {/* Template Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${getCategoryColorClass(template.category)}`}>
                  {React.createElement(categories[template.category]?.icon || Workflow, { size: 24 })}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 group-hover:text-purple-600 transition-colors">
                    {template.name}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                    {template.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Template Metadata */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center">
                <div className="text-lg font-bold text-slate-800">
                  {template.success_rate}%
                </div>
                <div className="text-xs text-slate-600">Success Rate</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-slate-800">
                  {formatDuration(template.estimated_completion_time)}
                </div>
                <div className="text-xs text-slate-600">Duration</div>
              </div>
            </div>

            {/* Framework and Severity */}
            <div className="flex items-center justify-between mb-4">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getFrameworkColorClass(template.framework)}`}>
                {frameworks[template.framework]?.name || template.framework}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColorClass(template.severity)}`}>
                {template.severity.toUpperCase()}
              </span>
            </div>

            {/* Tasks Overview */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-700">Tasks</span>
                <span className="text-xs text-slate-500">{template.tasks?.length || 0} steps</span>
              </div>
              <div className="flex items-center space-x-2">
                {template.tasks?.slice(0, 4).map((task, index) => {
                  const TaskIcon = taskTypes[task.task_type]?.icon || Users;
                  return (
                    <div key={index} className={`p-1 rounded ${getCategoryColorClass(template.category)} opacity-75`}>
                      <TaskIcon size={12} />
                    </div>
                  );
                })}
                {template.tasks?.length > 4 && (
                  <span className="text-xs text-slate-500">+{template.tasks.length - 4} more</span>
                )}
              </div>
            </div>

            {/* Tags */}
            {template.tags && template.tags.length > 0 && (
              <div className="mb-4">
                <div className="flex flex-wrap gap-1">
                  {template.tags.slice(0, 3).map((tag, index) => (
                    <span key={index} className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs">
                      {tag}
                    </span>
                  ))}
                  {template.tags.length > 3 && (
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs">
                      +{template.tags.length - 3}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                onClick={() => executePlaybook(template.id)}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
              >
                <Play size={14} />
                <span>Execute</span>
              </button>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors">
                  <Eye size={16} />
                </button>
                <button className="p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors">
                  <Edit3 size={16} />
                </button>
                <button className="p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors">
                  <Copy size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Empty State */}
      {getFilteredPlaybooks().length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <Workflow className="mx-auto mb-4 text-slate-400" size={64} />
          <h3 className="text-lg font-semibold text-slate-800 mb-2">No playbooks found</h3>
          <p className="text-slate-600 mb-4">
            Try adjusting your filters or search query to find relevant playbooks.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSelectedFramework('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Reset Filters
          </button>
        </motion.div>
      )}

      {/* Playbook Builder Modal */}
      <AnimatePresence>
        {isBuilderOpen && (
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
              className="bg-white rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Create New Playbook</h2>
                <button
                  onClick={() => setIsBuilderOpen(false)}
                  className="p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="text-center py-12">
                <Workflow className="mx-auto mb-4 text-purple-400" size={64} />
                <h3 className="text-lg font-semibold text-slate-800 mb-2">
                  Visual Playbook Builder Coming Soon
                </h3>
                <p className="text-slate-600 mb-4">
                  The drag-and-drop playbook builder with visual workflow design is under development.
                </p>
                <p className="text-slate-600 mb-6">
                  Current features include 50+ pre-configured templates with intelligent automation rules.
                </p>
                <button
                  onClick={() => setIsBuilderOpen(false)}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Continue with Templates
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PlaybookBuilder;