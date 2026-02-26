import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Target, 
  Calendar, 
  Users, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  Plus,
  Filter,
  Download,
  ArrowLeft,
  Settings,
  TrendingUp,
  BarChart3,
  Zap,
  Eye,
  MessageCircle,
  X,
  FileText
} from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import CommentThread from '../collaboration/CommentThread';
import CollaborationAuditLog from '../collaboration/CollaborationAuditLog';

const RemediationTracker = () => {
  const [searchParams] = useSearchParams();
  const [remediationTasks, setRemediationTasks] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null); // For viewing task details with comments
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Check if we're coming from AI analysis with task suggestions
  const fromAIAnalysis = searchParams.get('from') === 'ai-analysis';
  const analysisId = searchParams.get('analysisId');

  useEffect(() => {
    // Simulate loading remediation tasks
    const loadRemediationTasks = async () => {
      setLoading(true);
      
      // Mock data - in real implementation, this would fetch from backend
      const mockTasks = [
        {
          id: 'REM-001',
          title: 'Enhance Governance Policy Implementation',
          description: 'Strengthen policy governance through comprehensive implementation guidance and regular review cycles',
          controlId: 'GV.PO-01',
          priority: 'high',
          status: 'in-progress',
          assignedTo: 'John Smith',
          assignedTeam: 'Governance Team',
          dueDate: '2025-03-15',
          progress: 35,
          estimatedEffort: '2-3 months',
          riskReduction: 65,
          createdDate: '2025-01-15',
          lastUpdated: '2025-01-25',
          dependencies: ['GV.OC-01', 'GV.RM-01'],
          implementationSteps: [
            { step: 'Develop detailed implementation guidelines', completed: true },
            { step: 'Establish quarterly policy review committee', completed: true },
            { step: 'Create policy awareness training program', completed: false },
            { step: 'Implement compliance monitoring dashboard', completed: false }
          ]
        },
        {
          id: 'REM-002',
          title: 'Access Control Monitoring Enhancement',
          description: 'Implement enhanced monitoring capabilities for access control systems',
          controlId: 'PR.AC-01',
          priority: 'medium',
          status: 'pending',
          assignedTo: 'Sarah Johnson',
          assignedTeam: 'Security Operations',
          dueDate: '2025-02-28',
          progress: 0,
          estimatedEffort: '1-2 months',
          riskReduction: 25,
          createdDate: '2025-01-20',
          lastUpdated: '2025-01-20',
          dependencies: ['DE.CM-01'],
          implementationSteps: [
            { step: 'Review current access control mechanisms', completed: false },
            { step: 'Design enhanced monitoring framework', completed: false },
            { step: 'Implement monitoring tools', completed: false },
            { step: 'Establish alerting procedures', completed: false }
          ]
        },
        {
          id: 'REM-003',
          title: 'Incident Response Process Documentation',
          description: 'Create comprehensive incident response procedures and playbooks',
          controlId: 'RS.RP-01',
          priority: 'high',
          status: 'completed',
          assignedTo: 'Mike Chen',
          assignedTeam: 'Incident Response',
          dueDate: '2025-01-31',
          progress: 100,
          estimatedEffort: '3-4 weeks',
          riskReduction: 45,
          createdDate: '2025-01-01',
          lastUpdated: '2025-01-28',
          dependencies: [],
          implementationSteps: [
            { step: 'Document current incident response procedures', completed: true },
            { step: 'Create incident classification matrix', completed: true },
            { step: 'Develop response playbooks', completed: true },
            { step: 'Train incident response team', completed: true }
          ]
        }
      ];

      // If coming from AI analysis, suggest creating new tasks
      if (fromAIAnalysis && analysisId) {
        toast({
          title: "AI Analysis Recommendations Ready",
          description: "Create tracking tasks for the identified remediation recommendations.",
          duration: 5000
        });
      }

      setRemediationTasks(mockTasks);
      setLoading(false);
    };

    loadRemediationTasks();
  }, [fromAIAnalysis, analysisId, toast]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-600 text-white';
      case 'in-progress': return 'bg-blue-600 text-white';
      case 'pending': return 'bg-yellow-600 text-white';
      case 'overdue': return 'bg-red-600 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-600 text-white';
      case 'high': return 'bg-red-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const filteredTasks = remediationTasks.filter(task => {
    const statusMatch = selectedStatus === 'all' || task.status === selectedStatus;
    const priorityMatch = selectedPriority === 'all' || task.priority === selectedPriority;
    return statusMatch && priorityMatch;
  });

  const statsData = {
    total: remediationTasks.length,
    completed: remediationTasks.filter(t => t.status === 'completed').length,
    inProgress: remediationTasks.filter(t => t.status === 'in-progress').length,
    pending: remediationTasks.filter(t => t.status === 'pending').length,
    avgProgress: Math.round(remediationTasks.reduce((acc, task) => acc + task.progress, 0) / remediationTasks.length),
    totalRiskReduction: remediationTasks.filter(t => t.status === 'completed').reduce((acc, task) => acc + task.riskReduction, 0)
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Target className="h-8 w-8 text-blue-600 animate-pulse mx-auto" />
          <div className="text-lg font-medium text-slate-900">Loading Remediation Tasks...</div>
          <div className="text-sm text-gray-600">Powered by DAAKYI CompaaS</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-r from-green-600 to-green-700 rounded-xl">
                <Target className="h-8 w-8 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Remediation Tracking</h1>
                <p className="text-lg text-gray-600">Monitor and manage compliance remediation efforts</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                variant="outline" 
                size="sm"
                className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Export remediation report"
              >
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
              <Button 
                onClick={() => setShowCreateForm(true)}
                className="bg-green-600 hover:bg-green-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                aria-label="Create new remediation task"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Task
              </Button>
              <Button 
                onClick={() => setShowAuditLog(!showAuditLog)}
                variant="outline"
                size="sm"
                className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Toggle collaboration audit log"
              >
                <FileText className="h-4 w-4 mr-2" />
                {showAuditLog ? 'Hide' : 'Show'} Audit Log
              </Button>
            </div>
          </div>

          {/* AI Analysis Integration Banner */}
          {fromAIAnalysis && (
            <Alert className="bg-blue-50 border-blue-200" role="banner" aria-label="AI analysis integration">
              <Zap className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <AlertDescription className="text-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900">AI Analysis Recommendations Available</div>
                    <div className="mt-1">
                      Convert AI-identified gaps and remediation recommendations into trackable tasks with deadlines and assignments.
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    className="bg-blue-600 hover:bg-blue-700 text-white ml-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    onClick={() => setShowCreateForm(true)}
                    aria-label="Create tasks from AI recommendations"
                  >
                    Create from AI Analysis
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Statistics Overview */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center">
              <BarChart3 className="mr-2 h-6 w-6 text-green-600" aria-hidden="true" />
              Remediation Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4" role="group" aria-label="Remediation statistics">
              <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200" aria-label="Total tasks">
                <div className="text-2xl font-bold text-blue-600">{statsData.total}</div>
                <div className="text-sm text-gray-600">Total Tasks</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200" aria-label="Completed tasks">
                <div className="text-2xl font-bold text-green-600">{statsData.completed}</div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200" aria-label="In progress tasks">
                <div className="text-2xl font-bold text-yellow-600">{statsData.inProgress}</div>
                <div className="text-sm text-gray-600">In Progress</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200" aria-label="Average progress">
                <div className="text-2xl font-bold text-purple-600">{statsData.avgProgress}%</div>
                <div className="text-sm text-gray-600">Avg Progress</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200" aria-label="Risk reduction achieved">
                <div className="text-2xl font-bold text-red-600">{statsData.totalRiskReduction}%</div>
                <div className="text-sm text-gray-600">Risk Reduced</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters and Actions */}
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-600" aria-hidden="true" />
                  <span className="text-sm font-medium text-gray-600">Filters:</span>
                </div>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="text-sm text-gray-600">
                Showing {filteredTasks.length} of {remediationTasks.length} tasks
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Remediation Tasks List */}
        <div className="space-y-4">
          {filteredTasks.map((task) => (
            <Card key={task.id} className="bg-white border border-gray-200 hover:border-green-300 transition-all duration-300 hover:shadow-lg">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-slate-900">{task.title}</h3>
                        <Badge variant="outline" className="border-blue-600 text-blue-600 font-mono">
                          {task.controlId}
                        </Badge>
                        <Badge className={getPriorityColor(task.priority)}>
                          {task.priority.toUpperCase()}
                        </Badge>
                        <Badge className={getStatusColor(task.status)}>
                          {task.status.replace('-', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-gray-600">{task.description}</p>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-2xl font-bold text-slate-900" aria-label={`${task.progress} percent complete`}>
                        {task.progress}%
                      </div>
                      <div className="text-xs text-gray-500">Complete</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <Progress 
                      value={task.progress} 
                      className="h-2 bg-gray-200"
                      aria-label={`Task progress: ${task.progress}% complete`}
                    />
                  </div>

                  {/* Metadata */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-gray-500" aria-hidden="true" />
                      <div>
                        <span className="font-medium text-gray-600">Assigned:</span>
                        <div className="text-slate-900">{task.assignedTo}</div>
                        <div className="text-gray-500 text-xs">{task.assignedTeam}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-500" aria-hidden="true" />
                      <div>
                        <span className="font-medium text-gray-600">Due Date:</span>
                        <div className="text-slate-900">{task.dueDate}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-500" aria-hidden="true" />
                      <div>
                        <span className="font-medium text-gray-600">Effort:</span>
                        <div className="text-slate-900">{task.estimatedEffort}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-4 w-4 text-gray-500" aria-hidden="true" />
                      <div>
                        <span className="font-medium text-gray-600">Risk Reduction:</span>
                        <div className="text-green-600 font-medium">{task.riskReduction}%</div>
                      </div>
                    </div>
                  </div>

                  {/* Implementation Steps Preview */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-slate-900">Implementation Progress</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {task.implementationSteps.map((step, index) => (
                        <div key={index} className="flex items-center space-x-2 text-sm">
                          {step.completed ? (
                            <CheckCircle className="w-4 h-4 text-green-500" aria-hidden="true" />
                          ) : (
                            <Clock className="w-4 h-4 text-gray-400" aria-hidden="true" />
                          )}
                          <span className={step.completed ? 'text-green-700' : 'text-gray-600'}>
                            {step.step}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="text-xs text-gray-500">
                      Last updated: {task.lastUpdated}
                    </div>
                    <div className="flex space-x-3">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedTask(task)}
                        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        aria-label={`View details and comments for ${task.title}`}
                      >
                        <MessageCircle className="w-3 h-3 mr-1" />
                        View & Comment
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        aria-label={`Edit ${task.title}`}
                      >
                        <Settings className="w-3 h-3 mr-1" />
                        Edit Task
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Audit Log Section */}
        {showAuditLog && (
          <CollaborationAuditLog 
            entityType="remediation"
            showFilters={true}
            maxHeight="max-h-80"
          />
        )}

        {/* Task Detail Modal with Comments */}
        {selectedTask && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{selectedTask.title}</h2>
                    <div className="flex items-center space-x-2 mt-2">
                      <Badge variant="outline" className="border-blue-600 text-blue-600 font-mono">
                        {selectedTask.controlId}
                      </Badge>
                      <Badge className={getPriorityColor(selectedTask.priority)}>
                        {selectedTask.priority.toUpperCase()}
                      </Badge>
                      <Badge className={getStatusColor(selectedTask.status)}>
                        {selectedTask.status.replace('-', ' ').toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedTask(null)}
                    className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    aria-label="Close task details"
                  >
                    <X className="h-6 w-6" />
                  </Button>
                </div>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[70vh]">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Task Details */}
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-3">Task Details</h3>
                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="font-medium text-gray-600">Description:</span>
                          <p className="text-gray-700 mt-1">{selectedTask.description}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="font-medium text-gray-600">Assigned To:</span>
                            <div className="text-slate-900">{selectedTask.assignedTo}</div>
                            <div className="text-gray-500 text-xs">{selectedTask.assignedTeam}</div>
                          </div>
                          <div>
                            <span className="font-medium text-gray-600">Due Date:</span>
                            <div className="text-slate-900">{selectedTask.dueDate}</div>
                          </div>
                          <div>
                            <span className="font-medium text-gray-600">Estimated Effort:</span>
                            <div className="text-slate-900">{selectedTask.estimatedEffort}</div>
                          </div>
                          <div>
                            <span className="font-medium text-gray-600">Risk Reduction:</span>
                            <div className="text-green-600 font-medium">{selectedTask.riskReduction}%</div>
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Dependencies:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {selectedTask.dependencies.map((dep, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {dep}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Implementation Steps */}
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-3">Implementation Steps</h3>
                      <div className="space-y-2">
                        {selectedTask.implementationSteps.map((step, index) => (
                          <div key={index} className="flex items-start space-x-3 p-2 rounded-md bg-gray-50">
                            {step.completed ? (
                              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" aria-hidden="true" />
                            ) : (
                              <Clock className="w-5 h-5 text-gray-400 mt-0.5" aria-hidden="true" />
                            )}
                            <div className="flex-1">
                              <div className={`text-sm ${step.completed ? 'text-green-700 line-through' : 'text-gray-700'}`}>
                                {step.step}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Comments Section */}
                  <div>
                    <CommentThread
                      entityType="remediation"
                      entityId={selectedTask.id}
                      entityTitle={selectedTask.title}
                      allowComments={true}
                      showNotifications={true}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredTasks.length === 0 && (
          <Card className="bg-white border border-gray-200">
            <CardContent className="text-center py-12">
              <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No Remediation Tasks Found</h3>
              <p className="text-gray-600 mb-4">
                {selectedStatus !== 'all' || selectedPriority !== 'all' 
                  ? 'No tasks match your current filters. Try adjusting the filters above.'
                  : 'Get started by creating your first remediation task or importing from AI analysis.'}
              </p>
              <Button 
                onClick={() => setShowCreateForm(true)}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create New Task
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default RemediationTracker;