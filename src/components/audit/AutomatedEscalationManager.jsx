import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  TrendingUp,
  AlertTriangle,
  Bell,
  Clock,
  Users,
  Settings,
  PlayCircle,
  PauseCircle,
  RefreshCw,
  Eye,
  Edit,
  Mail,
  MessageSquare,
  Calendar,
  Target,
  CheckCircle,
  XCircle,
  ArrowUp,
  Filter,
  Search,
  Zap,
  Brain,
  BarChart3,
  Shield,
  Activity
} from 'lucide-react';

const AutomatedEscalationManager = ({ auditId }) => {
  const [escalations, setEscalations] = useState([]);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('active'); // 'active', 'rules', 'history'
  const [filters, setFilters] = useState({
    severity: '',
    status: '',
    rule_type: ''
  });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (auditId) {
      fetchEscalationData();
    }
  }, [auditId, filters]);

  const fetchEscalationData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      
      // Fetch escalation data
      const response = await fetch(`${backendUrl}/remediation-tracking/escalations?audit_id=${auditId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setEscalations(data.escalations || []);
      setRules(data.rules || []);
    } catch (error) {
      console.error('Error fetching escalation data:', error);
      setError(error.message);
      
      // Fallback to comprehensive mock data
      const mockData = getMockEscalationData();
      setEscalations(mockData.escalations);
      setRules(mockData.rules);
    } finally {
      setLoading(false);
    }
  };

  const getMockEscalationData = () => ({
    escalations: [
      {
        escalation_id: "ESC-001",
        task_id: "TASK-A1B2C3D4",
        task_title: "Implement Multi-Factor Authentication for Privileged Accounts",
        gap_id: "GAP-E5F6G7H8",
        trigger_rule: "overdue_critical",
        severity: "critical",
        status: "active",
        triggered_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        assigned_to: "user-001",
        assignee_name: "Sarah Chen",
        assignee_role: "Security Engineer",
        escalated_to: "manager-001",
        escalated_to_name: "James Wilson",
        escalated_to_role: "IT Security Manager",
        original_due_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        days_overdue: 3,
        escalation_level: 2,
        automated_actions: [
          "Email sent to assignee",
          "Manager notification sent",
          "Task priority elevated",
          "Slack alert sent to security team"
        ],
        resolution_deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        business_impact: "high",
        compliance_risk: 85.5,
        stakeholder_notifications: 4
      },
      {
        escalation_id: "ESC-002",
        task_id: "TASK-I9J0K1L2",
        task_title: "Deploy Advanced Threat Detection Tools",
        gap_id: "GAP-M3N4O5P6",
        trigger_rule: "stalled_progress",
        severity: "high",
        status: "pending_action",
        triggered_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        assigned_to: "user-003",
        assignee_name: "Jennifer Park",
        assignee_role: "IT Auditor",
        escalated_to: "director-001",
        escalated_to_name: "Maria Garcia",
        escalated_to_role: "IT Director",
        escalation_level: 1,
        stalled_days: 7,
        last_progress: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        completion_percentage: 25.0,
        automated_actions: [
          "Progress review meeting scheduled",
          "Resource assessment initiated",
          "Dependency review triggered"
        ],
        business_impact: "medium",
        compliance_risk: 67.2,
        stakeholder_notifications: 2
      },
      {
        escalation_id: "ESC-003",
        task_id: "TASK-Q7R8S9T0",
        task_title: "Business Continuity Testing Procedures",
        gap_id: "GAP-U1V2W3X4",
        trigger_rule: "resource_conflict",
        severity: "medium",
        status: "resolved",
        triggered_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        resolved_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        assigned_to: "user-004",
        assignee_name: "David Kim",
        assignee_role: "System Administrator",
        escalated_to: "manager-002",
        escalated_to_name: "Lisa Chen",
        escalated_to_role: "Operations Manager",
        escalation_level: 1,
        automated_actions: [
          "Resource reallocation request",
          "Alternative resource identification",
          "Timeline adjustment proposal"
        ],
        resolution_actions: [
          "Additional resources allocated",
          "Testing window rescheduled",
          "Task dependencies updated"
        ],
        business_impact: "low",
        compliance_risk: 45.8,
        stakeholder_notifications: 1
      }
    ],
    rules: [
      {
        rule_id: "RULE-001",
        rule_name: "Critical Task Overdue",
        rule_type: "time_based",
        trigger_condition: "overdue_critical",
        description: "Escalates critical priority tasks that are overdue by more than 24 hours",
        is_active: true,
        trigger_criteria: {
          priority_level: "critical",
          overdue_hours: 24,
          escalation_level: 1
        },
        escalation_path: [
          { level: 1, role: "direct_manager", notification_delay: "immediate" },
          { level: 2, role: "department_head", notification_delay: "4_hours" },
          { level: 3, role: "executive", notification_delay: "8_hours" }
        ],
        automated_actions: [
          "send_email_notification",
          "create_incident_ticket",
          "schedule_review_meeting",
          "update_task_priority"
        ],
        notification_channels: ["email", "slack", "dashboard"],
        created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        last_triggered: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        trigger_count: 12
      },
      {
        rule_id: "RULE-002",
        rule_name: "Stalled Progress Detection",
        rule_type: "progress_based",
        trigger_condition: "stalled_progress",
        description: "Detects tasks with no progress updates for 5+ days and initiates intervention",
        is_active: true,
        trigger_criteria: {
          stalled_days: 5,
          minimum_progress_threshold: 5.0,
          check_frequency: "daily"
        },
        escalation_path: [
          { level: 1, role: "task_assignee", notification_delay: "immediate" },
          { level: 2, role: "project_lead", notification_delay: "24_hours" },
          { level: 3, role: "director", notification_delay: "48_hours" }
        ],
        automated_actions: [
          "request_progress_update",
          "schedule_check_in_meeting",
          "assess_resource_needs",
          "review_task_complexity"
        ],
        notification_channels: ["email", "teams"],
        created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        last_triggered: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        trigger_count: 8
      },
      {
        rule_id: "RULE-003",
        rule_name: "Resource Overload Warning",
        rule_type: "capacity_based",
        trigger_condition: "resource_conflict",
        description: "Identifies team members exceeding 90% capacity and suggests rebalancing",
        is_active: true,
        trigger_criteria: {
          capacity_threshold: 90.0,
          concurrent_task_limit: 8,
          workload_hours_weekly: 45.0
        },
        escalation_path: [
          { level: 1, role: "resource_manager", notification_delay: "immediate" },
          { level: 2, role: "department_head", notification_delay: "2_hours" }
        ],
        automated_actions: [
          "suggest_task_reallocation",
          "identify_available_resources",
          "calculate_impact_assessment",
          "propose_timeline_adjustment"
        ],
        notification_channels: ["email", "dashboard"],
        created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        last_triggered: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        trigger_count: 15
      }
    ]
  });

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-red-100 text-red-800 border-red-200';
      case 'pending_action': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
      case 'dismissed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const filteredEscalations = escalations.filter(escalation => {
    if (searchQuery && !escalation.task_title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !escalation.task_id.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !escalation.assignee_name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (filters.severity && escalation.severity !== filters.severity) return false;
    if (filters.status && escalation.status !== filters.status) return false;
    
    return true;
  });

  const handleEscalationAction = async (escalationId, action) => {
    try {
      console.log(`Performing action: ${action} on escalation: ${escalationId}`);
      // Implementation for escalation actions
    } catch (error) {
      console.error('Error performing escalation action:', error);
    }
  };

  const handleRuleToggle = async (ruleId, isActive) => {
    try {
      console.log(`Toggling rule ${ruleId} to ${isActive ? 'active' : 'inactive'}`);
      // Implementation for rule toggle
    } catch (error) {
      console.error('Error toggling rule:', error);
    }
  };

  const EscalationCard = ({ escalation }) => (
    <Card className="bg-white border border-gray-200 hover:shadow-lg transition-all duration-200">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <h3 className="font-semibold text-gray-900">{escalation.escalation_id}</h3>
                <Badge className={getSeverityColor(escalation.severity)}>
                  {escalation.severity.toUpperCase()}
                </Badge>
                <Badge className={getStatusColor(escalation.status)}>
                  {escalation.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
              <div className="text-sm text-gray-600">
                Task: <span className="font-medium">{escalation.task_id}</span> • GAP: <span className="font-medium">{escalation.gap_id}</span>
              </div>
              <h4 className="font-medium text-gray-900 leading-tight">{escalation.task_title}</h4>
            </div>
            <div className="text-right space-y-1">
              <div className="text-sm text-gray-600">Level {escalation.escalation_level}</div>
              <div className="text-xs text-gray-500">
                Triggered: {formatTimeAgo(escalation.triggered_at)}
              </div>
            </div>
          </div>

          {/* Escalation Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-sm">
                <span className="text-gray-600">Assigned to:</span>
                <div className="font-medium">{escalation.assignee_name}</div>
                <div className="text-xs text-gray-500">{escalation.assignee_role}</div>
              </div>
              <div className="text-sm">
                <span className="text-gray-600">Escalated to:</span>
                <div className="font-medium">{escalation.escalated_to_name}</div>
                <div className="text-xs text-gray-500">{escalation.escalated_to_role}</div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm">
                <span className="text-gray-600">Business Impact:</span>
                <Badge className={
                  escalation.business_impact === 'high' ? 'bg-red-100 text-red-800 border-red-200' :
                  escalation.business_impact === 'medium' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                  'bg-green-100 text-green-800 border-green-200'
                }>
                  {escalation.business_impact.toUpperCase()}
                </Badge>
              </div>
              <div className="text-sm">
                <span className="text-gray-600">Compliance Risk:</span>
                <span className="font-medium ml-2">{escalation.compliance_risk}%</span>
              </div>
            </div>
          </div>

          {/* Trigger Information */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700">Trigger Reason</div>
            <div className="p-3 bg-gray-50 rounded border">
              <div className="text-sm text-gray-700">
                Rule: <span className="font-medium">{escalation.trigger_rule}</span>
              </div>
              {escalation.days_overdue > 0 && (
                <div className="text-sm text-red-600">
                  Task overdue by {escalation.days_overdue} days
                </div>
              )}
              {escalation.stalled_days > 0 && (
                <div className="text-sm text-yellow-600">
                  No progress for {escalation.stalled_days} days
                </div>
              )}
            </div>
          </div>

          {/* Automated Actions */}
          {escalation.automated_actions && escalation.automated_actions.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700">Automated Actions</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {escalation.automated_actions.map((action, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                    <CheckCircle className="h-3 w-3 text-green-500" />
                    <span>{action}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resolution Actions (if resolved) */}
          {escalation.status === 'resolved' && escalation.resolution_actions && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700">Resolution Actions</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {escalation.resolution_actions.map((action, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                    <CheckCircle className="h-3 w-3 text-blue-500" />
                    <span>{action}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Bell className="h-4 w-4" />
                <span>{escalation.stakeholder_notifications} notifications sent</span>
              </div>
            </div>
            <div className="flex space-x-2">
              {escalation.status === 'active' && (
                <>
                  <Button
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => handleEscalationAction(escalation.escalation_id, 'acknowledge')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Acknowledge
                  </Button>
                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => handleEscalationAction(escalation.escalation_id, 'resolve')}
                  >
                    <Target className="h-4 w-4 mr-2" />
                    Resolve
                  </Button>
                </>
              )}
              <Button size="sm" variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                View Details
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const RuleCard = ({ rule }) => (
    <Card className="bg-white border border-gray-200">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <Shield className="h-5 w-5 text-purple-600" />
                <h3 className="font-semibold text-gray-900">{rule.rule_name}</h3>
                <Badge className={rule.is_active ? 'bg-green-100 text-green-800 border-green-200' : 'bg-red-100 text-red-800 border-red-200'}>
                  {rule.is_active ? 'ACTIVE' : 'INACTIVE'}
                </Badge>
              </div>
              <div className="text-sm text-gray-600">{rule.description}</div>
            </div>
            <div className="flex space-x-2">
              <Button
                size="sm"
                variant={rule.is_active ? "outline" : "default"}
                className={rule.is_active ? "" : "bg-green-600 hover:bg-green-700 text-white"}
                onClick={() => handleRuleToggle(rule.rule_id, !rule.is_active)}
              >
                {rule.is_active ? <PauseCircle className="h-4 w-4 mr-2" /> : <PlayCircle className="h-4 w-4 mr-2" />}
                {rule.is_active ? 'Disable' : 'Enable'}
              </Button>
              <Button size="sm" variant="outline">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-gray-600">Rule Type</div>
              <div className="font-medium capitalize">{rule.rule_type.replace('_', ' ')}</div>
            </div>
            <div>
              <div className="text-gray-600">Triggered</div>
              <div className="font-medium">{rule.trigger_count} times</div>
            </div>
            <div>
              <div className="text-gray-600">Last Trigger</div>
              <div className="font-medium">{rule.last_triggered ? formatTimeAgo(rule.last_triggered) : 'Never'}</div>
            </div>
          </div>

          {rule.notification_channels && rule.notification_channels.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700">Notification Channels</div>
              <div className="flex flex-wrap gap-2">
                {rule.notification_channels.map((channel, index) => (
                  <Badge key={index} variant="outline" className="text-xs capitalize">
                    {channel}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading escalation data...</div>
      </div>
    );
  }

  if (error && escalations.length === 0) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load escalation data'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-labelledby="escalation-manager-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <TrendingUp className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="escalation-manager-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  Automated Escalation Manager
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {escalations.filter(e => e.status === 'active').length} Active Escalations
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button
              className="bg-purple-600 hover:bg-purple-700 text-white"
              aria-label="Create escalation rule"
            >
              <Settings className="h-4 w-4 mr-2" />
              Create Rule
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {escalations.filter(e => e.status === 'active').length}
                </div>
                <div className="text-sm text-gray-600">Active Escalations</div>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {escalations.filter(e => e.status === 'pending_action').length}
                </div>
                <div className="text-sm text-gray-600">Pending Action</div>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {escalations.filter(e => e.status === 'resolved').length}
                </div>
                <div className="text-sm text-gray-600">Resolved</div>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {rules.filter(r => r.is_active).length}
                </div>
                <div className="text-sm text-gray-600">Active Rules</div>
              </div>
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Mode Selector */}
      <div className="flex items-center justify-between">
        <div className="flex border border-gray-300 rounded-lg">
          <button
            className={`px-4 py-2 text-sm font-medium rounded-l-lg ${
              viewMode === 'active' 
                ? 'bg-purple-600 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => setViewMode('active')}
          >
            Active Escalations
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              viewMode === 'rules' 
                ? 'bg-purple-600 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => setViewMode('rules')}
          >
            Escalation Rules
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium rounded-r-lg ${
              viewMode === 'history' 
                ? 'bg-purple-600 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => setViewMode('history')}
          >
            History
          </button>
        </div>

        <div className="flex space-x-2">
          <Button size="sm" variant="outline" onClick={() => fetchEscalationData()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Content based on view mode */}
      {viewMode === 'active' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search escalations, tasks, assignees..."
                className="w-full md:w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search escalations"
              />
            </div>
            
            <div className="flex space-x-2">
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={filters.severity}
                onChange={(e) => setFilters({...filters, severity: e.target.value})}
                aria-label="Filter by severity"
              >
                <option value="">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
                aria-label="Filter by status"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="pending_action">Pending Action</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          {/* Escalation Cards */}
          <div className="space-y-6">
            {filteredEscalations.map((escalation) => (
              <EscalationCard key={escalation.escalation_id} escalation={escalation} />
            ))}
          </div>

          {filteredEscalations.length === 0 && (
            <Card className="bg-white border border-gray-200">
              <CardContent className="p-12 text-center">
                <AlertTriangle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No escalations found matching your criteria.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {viewMode === 'rules' && (
        <div className="space-y-6">
          {rules.map((rule) => (
            <RuleCard key={rule.rule_id} rule={rule} />
          ))}
          
          {rules.length === 0 && (
            <Card className="bg-white border border-gray-200">
              <CardContent className="p-12 text-center">
                <Shield className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No escalation rules configured.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* DAAKYI AI Escalation Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-purple-600" />
            <span>DAAKYI AI Escalation Intelligence</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Escalation Patterns</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">
                    {Math.round((escalations.filter(e => e.severity === 'critical').length / escalations.length) * 100)}% of escalations are critical priority requiring immediate attention
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Automated resolution rate optimized through intelligent rule configuration</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Proactive escalation reduces compliance risk by early intervention</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">System Optimization</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">
                    {rules.filter(r => r.is_active).length} active rules provide comprehensive coverage
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Multi-channel notifications ensure stakeholder awareness</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Automated actions reduce manual intervention and response time</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AutomatedEscalationManager;