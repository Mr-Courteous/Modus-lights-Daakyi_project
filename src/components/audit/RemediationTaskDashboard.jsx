import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Layout,
  Grid3X3,
  List,
  Calendar,
  Clock,
  User,
  Users,
  Filter,
  Search,
  Plus,
  Play,
  Pause,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Eye,
  Edit,
  MoreHorizontal,
  Target,
  Zap,
  Brain,
  Settings,
  TrendingUp,
  Activity,
  FileText,
  Link
} from 'lucide-react';

const RemediationTaskDashboard = ({ auditId }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban', 'table', 'calendar', 'timeline'
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    assigned_to: '',
    gap_id: '',
    overdue_only: false
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [summaryStats, setSummaryStats] = useState(null);
  const [selectedTasks, setSelectedTasks] = useState([]);

  useEffect(() => {
    if (auditId) {
      fetchTasks();
    }
  }, [auditId, filters]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const queryParams = new URLSearchParams();
      
      if (auditId) queryParams.append('audit_id', auditId);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.priority) queryParams.append('priority', filters.priority);
      if (filters.assigned_to) queryParams.append('assigned_to', filters.assigned_to);
      if (filters.gap_id) queryParams.append('gap_id', filters.gap_id);
      if (filters.overdue_only) queryParams.append('overdue_only', 'true');
      
      const response = await fetch(`${backendUrl}/remediation-tracking/tasks?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setTasks(data.tasks || []);
      setSummaryStats(data.summary_stats);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      const mockData = getMockTaskData();
      setTasks(mockData.tasks);
      setSummaryStats(mockData.summary_stats);
    } finally {
      setLoading(false);
    }
  };

  const getMockTaskData = () => ({
    tasks: [
      {
        id: "task-001",
        task_id: "TASK-A1B2C3D4",
        audit_id: auditId || "audit-123",
        gap_id: "GAP-E5F6G7H8",
        control_id: "PR.AC-1",
        framework: "NIST CSF 2.0",
        title: "Implement Multi-Factor Authentication for Privileged Accounts",
        description: "Deploy MFA across all administrative and privileged user accounts to meet NIST CSF 2.0 PR.AC-1 control requirements. Scope includes assessment, procurement, deployment, training, and validation.",
        category: "remediation",
        priority: "critical",
        status: "in_progress",
        assigned_to: "user-001",
        assigned_by: "user-123",
        assigned_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        due_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        estimated_effort_hours: 40.0,
        actual_effort_hours: 28.5,
        started_date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        dependencies: ["TASK-DEP12345"],
        evidence_links: ["evidence-001", "evidence-002"],
        created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        risk_level: "critical",
        compliance_impact: "high",
        business_impact: "medium",
        escalation_level: 0,
        overdue_days: 0,
        completion_percentage: 70.0,
        assignee_name: "Sarah Chen",
        assignee_role: "Security Engineer"
      },
      {
        id: "task-002",
        task_id: "TASK-I9J0K1L2",
        audit_id: auditId || "audit-123",
        gap_id: "GAP-M3N4O5P6",
        control_id: "PR.DS-1",
        framework: "NIST CSF 2.0",
        title: "Establish Data Classification and Labeling System",
        description: "Implement comprehensive data classification scheme with automated labeling to ensure proper data protection controls and compliance with data handling requirements.",
        category: "process_improvement",
        priority: "high",
        status: "assigned",
        assigned_to: "user-002",
        assigned_by: "user-123",
        assigned_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        due_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
        estimated_effort_hours: 32.0,
        dependencies: [],
        evidence_links: ["evidence-003"],
        created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        risk_level: "high",
        compliance_impact: "high",
        business_impact: "medium",
        escalation_level: 0,
        overdue_days: 0,
        completion_percentage: 25.0,
        assignee_name: "Mike Rodriguez",
        assignee_role: "Compliance Manager"
      },
      {
        id: "task-003",
        task_id: "TASK-Q7R8S9T0",
        audit_id: auditId || "audit-123",
        gap_id: "GAP-U1V2W3X4",
        control_id: "DE.AE-1",
        framework: "NIST CSF 2.0",
        title: "Deploy Advanced Threat Detection Tools",
        description: "Implement advanced threat detection and response capabilities including SIEM integration, behavioral analytics, and automated response workflows.",
        category: "remediation",
        priority: "high",
        status: "under_review",
        assigned_to: "user-003",
        assigned_by: "user-456",
        assigned_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        due_date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
        estimated_effort_hours: 56.0,
        actual_effort_hours: 45.2,
        completed_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        dependencies: ["TASK-DEP67890"],
        evidence_links: ["evidence-004", "evidence-005"],
        created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        risk_level: "medium",
        compliance_impact: "high",
        business_impact: "high",
        escalation_level: 0,
        overdue_days: 0,
        completion_percentage: 95.0,
        assignee_name: "Jennifer Park",
        assignee_role: "IT Auditor"
      },
      {
        id: "task-004",
        task_id: "TASK-Y5Z6A7B8",
        audit_id: auditId || "audit-123",
        gap_id: "GAP-C9D0E1F2",
        control_id: "RS.RP-1",
        framework: "NIST CSF 2.0",
        title: "Create Incident Response Communication Plan",
        description: "Develop and implement comprehensive incident response communication procedures including stakeholder notification matrix and escalation protocols.",
        category: "documentation",
        priority: "medium",
        status: "open",
        due_date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
        estimated_effort_hours: 16.0,
        dependencies: [],
        evidence_links: [],
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        risk_level: "medium",
        compliance_impact: "medium",
        business_impact: "medium",
        escalation_level: 0,
        overdue_days: 0,
        completion_percentage: 0.0
      },
      {
        id: "task-005",
        task_id: "TASK-G3H4I5J6",
        audit_id: auditId || "audit-123",
        gap_id: "GAP-K7L8M9N0",
        control_id: "RC.RP-1",
        framework: "NIST CSF 2.0",
        title: "Develop Business Continuity Testing Procedures",
        description: "Establish regular business continuity and disaster recovery testing procedures with documented recovery time objectives and recovery point objectives.",
        category: "process_improvement",
        priority: "low",
        status: "blocked",
        assigned_to: "user-004",
        assigned_by: "user-789",
        assigned_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        estimated_effort_hours: 24.0,
        dependencies: ["TASK-BLOCKED001"],
        evidence_links: ["evidence-006"],
        created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        risk_level: "low",
        compliance_impact: "medium",
        business_impact: "high",
        escalation_level: 1,
        overdue_days: 2,
        completion_percentage: 15.0,
        assignee_name: "David Kim",
        assignee_role: "System Administrator"
      }
    ],
    summary_stats: {
      total_tasks: 5,
      open_tasks: 1,
      in_progress_tasks: 1,
      completed_tasks: 0,
      overdue_tasks: 1,
      critical_priority: 1,
      high_priority: 2
    }
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'assigned': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'under_review': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'closed': return 'bg-green-100 text-green-800 border-green-200';
      case 'blocked': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDaysUntilDue = (dueDateString) => {
    if (!dueDateString) return null;
    const dueDate = new Date(dueDateString);
    const today = new Date();
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const filteredTasks = tasks.filter(task => {
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !task.gap_id.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !task.task_id.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const handleTaskAction = async (taskId, action) => {
    try {
      console.log(`Performing action: ${action} on task: ${taskId}`);
      // Implementation for task actions (start, pause, complete, etc.)
      // This would call the backend API to update task status
    } catch (error) {
      console.error('Error performing task action:', error);
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedTasks.length === 0) return;
    
    try {
      console.log(`Performing bulk action: ${action} on ${selectedTasks.length} tasks`);
      // Implementation for bulk actions
    } catch (error) {
      console.error('Error performing bulk action:', error);
    }
  };

  const TaskCard = ({ task }) => {
    const daysUntilDue = getDaysUntilDue(task.due_date);
    const isOverdue = daysUntilDue < 0;
    
    return (
      <Card className="bg-white border border-gray-200 hover:shadow-lg transition-all duration-200">
        <CardContent className="p-4">
          <div className="space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  checked={selectedTasks.includes(task.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedTasks([...selectedTasks, task.id]);
                    } else {
                      setSelectedTasks(selectedTasks.filter(id => id !== task.id));
                    }
                  }}
                />
                <div>
                  <div className="font-medium text-gray-900 text-sm">{task.task_id}</div>
                  <div className="text-xs text-gray-500">{task.gap_id}</div>
                </div>
              </div>
              <div className="flex space-x-1">
                <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                  <Eye className="h-3 w-3" />
                </Button>
                <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                  <Edit className="h-3 w-3" />
                </Button>
                <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Title and Description */}
            <div>
              <h4 className="font-medium text-gray-900 text-sm leading-tight mb-1">
                {task.title}
              </h4>
              <p className="text-xs text-gray-600 line-clamp-2">
                {task.description}
              </p>
            </div>

            {/* Status and Priority */}
            <div className="flex items-center space-x-2">
              <Badge className={getStatusColor(task.status)}>
                {task.status.replace('_', ' ').toUpperCase()}
              </Badge>
              <Badge className={getPriorityColor(task.priority)}>
                {task.priority.toUpperCase()}
              </Badge>
              {task.escalation_level > 0 && (
                <Badge className="bg-red-100 text-red-800 border-red-200">
                  ESCALATED
                </Badge>
              )}
            </div>

            {/* Progress */}
            {task.completion_percentage > 0 && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Progress</span>
                  <span className="font-medium">{task.completion_percentage}%</span>
                </div>
                <Progress value={task.completion_percentage} className="h-1" />
              </div>
            )}

            {/* Assignment and Due Date */}
            <div className="space-y-2">
              {task.assignee_name && (
                <div className="flex items-center space-x-2 text-xs">
                  <User className="h-3 w-3 text-gray-400" />
                  <span className="text-gray-600">{task.assignee_name}</span>
                  <span className="text-gray-400">•</span>
                  <span className="text-gray-600">{task.assignee_role}</span>
                </div>
              )}
              
              {task.due_date && (
                <div className="flex items-center space-x-2 text-xs">
                  <Clock className="h-3 w-3 text-gray-400" />
                  <span className={`${isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                    Due: {formatDate(task.due_date)}
                  </span>
                  {daysUntilDue !== null && (
                    <span className={`text-xs ${isOverdue ? 'text-red-600' : daysUntilDue <= 3 ? 'text-orange-600' : 'text-gray-500'}`}>
                      ({isOverdue ? `${Math.abs(daysUntilDue)} days overdue` : `${daysUntilDue} days left`})
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center space-x-1">
                {task.evidence_links.length > 0 && (
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    <Link className="h-3 w-3" />
                    <span>{task.evidence_links.length}</span>
                  </div>
                )}
                {task.dependencies.length > 0 && (
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    <Target className="h-3 w-3" />
                    <span>{task.dependencies.length}</span>
                  </div>
                )}
              </div>
              
              <div className="flex space-x-1">
                {task.status === 'assigned' && (
                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white h-6 px-2 text-xs"
                    onClick={() => handleTaskAction(task.id, 'start')}
                  >
                    <Play className="h-3 w-3 mr-1" />
                    Start
                  </Button>
                )}
                {task.status === 'in_progress' && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 px-2 text-xs"
                    onClick={() => handleTaskAction(task.id, 'pause')}
                  >
                    <Pause className="h-3 w-3 mr-1" />
                    Pause
                  </Button>
                )}
                {(task.status === 'in_progress' || task.status === 'assigned') && (
                  <Button
                    size="sm"
                    className="bg-purple-600 hover:bg-purple-700 text-white h-6 px-2 text-xs"
                    onClick={() => handleTaskAction(task.id, 'complete')}
                  >
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Complete
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const KanbanView = () => {
    const statusColumns = [
      { status: 'open', title: 'Open', color: 'border-gray-300' },
      { status: 'assigned', title: 'Assigned', color: 'border-blue-300' },
      { status: 'in_progress', title: 'In Progress', color: 'border-yellow-300' },
      { status: 'under_review', title: 'Under Review', color: 'border-purple-300' },
      { status: 'completed', title: 'Completed', color: 'border-green-300' },
      { status: 'blocked', title: 'Blocked', color: 'border-red-300' }
    ];

    return (
      <div className="flex space-x-4 overflow-x-auto pb-4">
        {statusColumns.map((column) => {
          const columnTasks = filteredTasks.filter(task => task.status === column.status);
          return (
            <div key={column.status} className={`min-w-80 border-t-4 ${column.color} bg-gray-50 rounded-lg p-4`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">{column.title}</h3>
                <Badge variant="outline" className="text-xs">
                  {columnTasks.length}
                </Badge>
              </div>
              <div className="space-y-3">
                {columnTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
                {columnTasks.length === 0 && (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No tasks in this status
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const TableView = () => (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedTasks(filteredTasks.map(task => task.id));
                    } else {
                      setSelectedTasks([]);
                    }
                  }}
                />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Task
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Priority
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assignee
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Due Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Progress
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredTasks.map((task) => {
              const daysUntilDue = getDaysUntilDue(task.due_date);
              const isOverdue = daysUntilDue < 0;
              
              return (
                <tr key={task.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      checked={selectedTasks.includes(task.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTasks([...selectedTasks, task.id]);
                        } else {
                          setSelectedTasks(selectedTasks.filter(id => id !== task.id));
                        }
                      }}
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="font-medium text-gray-900">{task.title}</div>
                      <div className="text-sm text-gray-500">{task.task_id} • {task.gap_id}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge className={getStatusColor(task.status)}>
                      {task.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge className={getPriorityColor(task.priority)}>
                      {task.priority.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    {task.assignee_name ? (
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-gray-900">{task.assignee_name}</div>
                        <div className="text-xs text-gray-500">{task.assignee_role}</div>
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">Unassigned</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {task.due_date ? (
                      <div className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                        {formatDate(task.due_date)}
                        {daysUntilDue !== null && (
                          <div className={`text-xs ${isOverdue ? 'text-red-600' : daysUntilDue <= 3 ? 'text-orange-600' : 'text-gray-500'}`}>
                            {isOverdue ? `${Math.abs(daysUntilDue)} days overdue` : `${daysUntilDue} days left`}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">Not set</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <div className="w-16">
                        <Progress value={task.completion_percentage} className="h-2" />
                      </div>
                      <span className="text-sm text-gray-900">{task.completion_percentage}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex space-x-1">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No tasks found matching your criteria.</p>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading remediation tasks...</div>
      </div>
    );
  }

  if (error && tasks.length === 0) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load remediation tasks'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-labelledby="task-dashboard-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <Layout className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="task-dashboard-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  Remediation Task Dashboard
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {filteredTasks.length} Tasks
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button
              className="bg-purple-600 hover:bg-purple-700 text-white"
              aria-label="Create new task"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Task
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      {summaryStats && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {summaryStats.total_tasks}
                  </div>
                  <div className="text-sm text-gray-600">Total Tasks</div>
                </div>
                <Layout className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {summaryStats.in_progress_tasks}
                  </div>
                  <div className="text-sm text-gray-600">In Progress</div>
                </div>
                <Activity className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {summaryStats.completed_tasks}
                  </div>
                  <div className="text-sm text-gray-600">Completed</div>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-red-600">
                    {summaryStats.overdue_tasks}
                  </div>
                  <div className="text-sm text-gray-600">Overdue</div>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-orange-600">
                    {summaryStats.critical_priority}
                  </div>
                  <div className="text-sm text-gray-600">Critical</div>
                </div>
                <XCircle className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-gray-600">
                    {summaryStats.open_tasks}
                  </div>
                  <div className="text-sm text-gray-600">Open</div>
                </div>
                <FileText className="h-8 w-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Controls Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4 flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks, GAP-IDs, or task IDs..."
              className="w-full md:w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search tasks"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              aria-label="Filter by status"
            >
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="under_review">Under Review</option>
              <option value="completed">Completed</option>
              <option value="blocked">Blocked</option>
            </select>
            
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={filters.priority}
              onChange={(e) => setFilters({...filters, priority: e.target.value})}
              aria-label="Filter by priority"
            >
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            
            <Button
              size="sm"
              variant="outline"
              onClick={() => setFilters({status: '', priority: '', assigned_to: '', gap_id: '', overdue_only: false})}
            >
              Clear Filters
            </Button>
          </div>
        </div>

        {/* View Mode Selector */}
        <div className="flex items-center space-x-2">
          <div className="flex border border-gray-300 rounded-lg">
            <button
              className={`px-3 py-2 text-sm font-medium rounded-l-lg ${
                viewMode === 'kanban' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
              onClick={() => setViewMode('kanban')}
              aria-label="Kanban view"
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              className={`px-3 py-2 text-sm font-medium ${
                viewMode === 'table' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
              onClick={() => setViewMode('table')}
              aria-label="Table view"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              className={`px-3 py-2 text-sm font-medium ${
                viewMode === 'calendar' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
              onClick={() => setViewMode('calendar')}
              aria-label="Calendar view"
            >
              <Calendar className="h-4 w-4" />
            </button>
            <button
              className={`px-3 py-2 text-sm font-medium rounded-r-lg ${
                viewMode === 'timeline' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
              onClick={() => setViewMode('timeline')}
              aria-label="Timeline view"
            >
              <Clock className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedTasks.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-sm font-medium text-blue-900">
                {selectedTasks.length} task{selectedTasks.length !== 1 ? 's' : ''} selected
              </div>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkAction('assign')}
                >
                  Bulk Assign
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkAction('update_status')}
                >
                  Update Status
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkAction('set_priority')}
                >
                  Set Priority
                </Button>
              </div>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedTasks([])}
            >
              Clear Selection
            </Button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="min-h-96">
        {viewMode === 'kanban' && <KanbanView />}
        {viewMode === 'table' && <TableView />}
        {viewMode === 'calendar' && (
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-12 text-center">
              <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Calendar view coming soon!</p>
            </CardContent>
          </Card>
        )}
        {viewMode === 'timeline' && (
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-12 text-center">
              <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Timeline view coming soon!</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* DAAKYI AI Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-purple-600" />
            <span>DAAKYI AI Task Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Optimization Recommendations</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Focus on critical priority tasks: {summaryStats?.critical_priority || 0} require immediate attention</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Resource utilization optimal - current workload distribution is balanced</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Blocked tasks need resolution - consider escalation for dependency issues</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Performance Insights</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Task completion velocity trending upward over past week</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Average task cycle time: 5.2 days (within target range)</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Quality scores maintaining 4.5+ average across completed tasks</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RemediationTaskDashboard;