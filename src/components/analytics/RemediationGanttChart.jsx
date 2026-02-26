import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Calendar, 
  EyeOff, 
  Clock,
  CheckCircle,
  AlertTriangle,
  Pause,
  Play,
  Users,
  Filter,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';

const RemediationGanttChart = ({ 
  data, 
  onToggleVisibility = () => {} 
}) => {
  const [selectedFramework, setSelectedFramework] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedTimeframe, setSelectedTimeframe] = useState('6m'); // '3m', '6m', '1y'
  const [currentDate, setCurrentDate] = useState(new Date());

  if (!data || data.length === 0) {
    return (
      <Card className="bg-white border border-gray-200">
        <CardContent className="p-6 text-center">
          <Calendar className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <div className="text-sm text-gray-600">Loading remediation timeline...</div>
        </CardContent>
      </Card>
    );
  }

  // Filter tasks based on selected criteria
  const filteredTasks = data.filter(task => {
    const frameworkMatch = selectedFramework === 'all' || task.framework.toLowerCase() === selectedFramework.toLowerCase();
    const statusMatch = selectedStatus === 'all' || task.status === selectedStatus;
    return frameworkMatch && statusMatch;
  });

  // Generate timeline based on selected timeframe
  const getTimelineRange = () => {
    const today = new Date();
    const startDate = new Date(today);
    const endDate = new Date(today);
    
    switch (selectedTimeframe) {
      case '3m':
        startDate.setMonth(today.getMonth() - 1);
        endDate.setMonth(today.getMonth() + 2);
        break;
      case '6m':
        startDate.setMonth(today.getMonth() - 2);
        endDate.setMonth(today.getMonth() + 4);
        break;
      case '1y':
        startDate.setMonth(today.getMonth() - 4);
        endDate.setMonth(today.getMonth() + 8);
        break;
      default:
        startDate.setMonth(today.getMonth() - 2);
        endDate.setMonth(today.getMonth() + 4);
    }
    
    return { startDate, endDate };
  };

  const { startDate, endDate } = getTimelineRange();
  
  // Generate month columns
  const generateMonthColumns = () => {
    const months = [];
    const current = new Date(startDate);
    
    while (current <= endDate) {
      months.push({
        date: new Date(current),
        label: current.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        shortLabel: current.toLocaleDateString('en-US', { month: 'short' })
      });
      current.setMonth(current.getMonth() + 1);
    }
    
    return months;
  };

  const monthColumns = generateMonthColumns();

  // Calculate task position and width on timeline
  const calculateTaskPosition = (task) => {
    const taskStart = new Date(task.startDate);
    const taskEnd = new Date(task.endDate);
    const timelineStart = startDate;
    const timelineEnd = endDate;
    
    // Calculate position as percentage
    const totalTimelineMs = timelineEnd.getTime() - timelineStart.getTime();
    const taskStartMs = Math.max(taskStart.getTime() - timelineStart.getTime(), 0);
    const taskEndMs = Math.min(taskEnd.getTime() - timelineStart.getTime(), totalTimelineMs);
    
    const leftPercent = (taskStartMs / totalTimelineMs) * 100;
    const widthPercent = ((taskEndMs - taskStartMs) / totalTimelineMs) * 100;
    
    return {
      left: `${leftPercent}%`,
      width: `${Math.max(widthPercent, 2)}%` // Minimum 2% width for visibility
    };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-600 border-green-700';
      case 'in-progress': return 'bg-blue-600 border-blue-700';
      case 'pending': return 'bg-yellow-600 border-yellow-700';
      case 'overdue': return 'bg-red-600 border-red-700';
      default: return 'bg-gray-500 border-gray-600';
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-3 w-3" />;
      case 'in-progress': return <Play className="h-3 w-3" />;
      case 'pending': return <Pause className="h-3 w-3" />;
      case 'overdue': return <AlertTriangle className="h-3 w-3" />;
      default: return <Clock className="h-3 w-3" />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const calculateDuration = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) return `${diffDays} days`;
    if (diffDays < 365) return `${Math.ceil(diffDays / 30)} months`;
    return `${Math.ceil(diffDays / 365)} years`;
  };

  const taskStats = {
    total: filteredTasks.length,
    completed: filteredTasks.filter(t => t.status === 'completed').length,
    inProgress: filteredTasks.filter(t => t.status === 'in-progress').length,
    pending: filteredTasks.filter(t => t.status === 'pending').length,
    overdue: filteredTasks.filter(t => {
      const today = new Date();
      const endDate = new Date(t.endDate);
      return endDate < today && t.status !== 'completed';
    }).length
  };

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-900 flex items-center space-x-2">
            <Calendar className="h-6 w-6 text-green-600" aria-hidden="true" />
            <span>Remediation Timeline - Gantt Chart</span>
            <Badge variant="outline" className="text-xs">
              {filteredTasks.length} tasks
            </Badge>
          </CardTitle>
          
          <div className="flex items-center space-x-2">
            <Select value={selectedFramework} onValueChange={setSelectedFramework}>
              <SelectTrigger className="w-32 h-8">
                <SelectValue placeholder="Framework" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Frameworks</SelectItem>
                <SelectItem value="nist">NIST</SelectItem>
                <SelectItem value="iso27001">ISO 27001</SelectItem>
                <SelectItem value="soc2">SOC 2</SelectItem>
                <SelectItem value="gdpr">GDPR</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-32 h-8">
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
            
            <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
              <SelectTrigger className="w-24 h-8">
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3m">3 Months</SelectItem>
                <SelectItem value="6m">6 Months</SelectItem>
                <SelectItem value="1y">12 Months</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              onClick={onToggleVisibility}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Toggle Gantt chart visibility"
            >
              <EyeOff className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          Interactive timeline view of remediation tasks with dependencies and progress tracking
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Task Statistics */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Timeline Statistics</h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-900">{taskStats.total}</div>
              <div className="text-gray-600">Total Tasks</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{taskStats.completed}</div>
              <div className="text-gray-600">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{taskStats.inProgress}</div>
              <div className="text-gray-600">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{taskStats.pending}</div>
              <div className="text-gray-600">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{taskStats.overdue}</div>
              <div className="text-gray-600">Overdue</div>
            </div>
          </div>
        </div>

        {/* Gantt Chart */}
        <div className="space-y-4">
          {/* Timeline Header */}
          <div className="flex border-b border-gray-200 pb-2">
            <div className="w-80 flex-shrink-0">
              <h4 className="text-sm font-semibold text-slate-900">Task Details</h4>
            </div>
            <div className="flex-1 grid grid-cols-6 gap-1 min-w-0">
              {monthColumns.map((month, index) => (
                <div key={index} className="text-center">
                  <div className="text-xs font-medium text-gray-700">{month.shortLabel}</div>
                  <div className="text-xs text-gray-500">{month.date.getFullYear()}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Task Rows */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredTasks
              .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
              .map((task, index) => {
                const position = calculateTaskPosition(task);
                const isOverdue = new Date(task.endDate) < new Date() && task.status !== 'completed';
                
                return (
                  <div key={index} className="flex items-center group hover:bg-gray-50 rounded-lg p-2 transition-colors">
                    {/* Task Info */}
                    <div className="w-80 flex-shrink-0 space-y-2">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs font-mono">
                          {task.id}
                        </Badge>
                        <Badge className={getPriorityColor(task.priority)}>
                          {task.priority.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {task.framework}
                        </Badge>
                      </div>
                      
                      <div>
                        <h5 className="text-sm font-medium text-slate-900 truncate" title={task.title}>
                          {task.title}
                        </h5>
                        <div className="flex items-center space-x-4 text-xs text-gray-600 mt-1">
                          <div className="flex items-center space-x-1">
                            <Users className="h-3 w-3" />
                            <span>{task.assignee}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3" />
                            <span>{calculateDuration(task.startDate, task.endDate)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(task.status)}
                            <span className="capitalize">{task.status.replace('-', ' ')}</span>
                          </div>
                          <span>{task.progress}%</span>
                        </div>
                        <Progress 
                          value={task.progress} 
                          className="h-1.5"
                          aria-label={`${task.title} progress: ${task.progress}%`}
                        />
                      </div>
                    </div>

                    {/* Timeline Bar */}
                    <div className="flex-1 relative h-8 min-w-0">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className={`absolute top-1 h-6 rounded border-2 transition-all duration-200 hover:shadow-lg cursor-pointer ${getStatusColor(task.status)} ${
                                isOverdue ? 'animate-pulse' : ''
                              }`}
                              style={position}
                              role="button"
                              tabindex="0"
                              aria-label={`${task.title}: ${formatDate(task.startDate)} to ${formatDate(task.endDate)}, ${task.progress}% complete`}
                            >
                              <div className="h-full w-full flex items-center justify-center px-1">
                                <div className="text-xs text-white font-medium truncate">
                                  {task.progress}%
                                </div>
                              </div>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-2 text-sm">
                              <div className="font-semibold">{task.title}</div>
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div>Start: {formatDate(task.startDate)}</div>
                                <div>End: {formatDate(task.endDate)}</div>
                                <div>Progress: {task.progress}%</div>
                                <div>Status: {task.status}</div>
                              </div>
                              {task.dependencies && task.dependencies.length > 0 && (
                                <div className="text-xs border-t pt-2">
                                  <div className="font-medium">Dependencies:</div>
                                  <div>{task.dependencies.join(', ')}</div>
                                </div>
                              )}
                              {isOverdue && (
                                <div className="text-red-600 text-xs font-medium">
                                  ⚠️ Task is overdue
                                </div>
                              )}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Today Indicator */}
        <div className="relative">
          <div className="absolute top-0 h-full w-0.5 bg-red-500 z-10" 
               style={{ 
                 left: `${((new Date().getTime() - startDate.getTime()) / (endDate.getTime() - startDate.getTime())) * 100}%` 
               }}>
            <div className="absolute -top-2 -left-4 bg-red-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
              Today
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900">Status Legend</h4>
          <div className="flex flex-wrap gap-4 text-sm">
            {[
              { status: 'completed', color: 'bg-green-600', label: 'Completed' },
              { status: 'in-progress', color: 'bg-blue-600', label: 'In Progress' },
              { status: 'pending', color: 'bg-yellow-600', label: 'Pending' },
              { status: 'overdue', color: 'bg-red-600', label: 'Overdue' }
            ].map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div className={`w-4 h-4 rounded ${item.color}`} aria-hidden="true"></div>
                <span className="text-gray-700">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RemediationGanttChart;