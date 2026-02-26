import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import {
  Link,
  GitBranch,
  Target,
  CheckCircle,
  AlertTriangle,
  Clock,
  User,
  Eye,
  FileText,
  Search,
  Filter,
  ExternalLink,
  ArrowRight,
  Zap,
  Brain,
  Shield,
  Activity,
  BarChart3,
  Settings
} from 'lucide-react';

const GapIdLinkedTracker = ({ auditId }) => {
  const [gapMappings, setGapMappings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedGap, setSelectedGap] = useState(null);
  const [viewMode, setViewMode] = useState('matrix'); // 'matrix', 'timeline', 'hierarchy'
  const [filters, setFilters] = useState({
    framework: '',
    control_category: '',
    gap_status: '',
    remediation_status: ''
  });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (auditId) {
      fetchGapMappings();
    }
  }, [auditId, filters]);

  const fetchGapMappings = async () => {
    try {
      setLoading(true);
      setError(null);

      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      const token = localStorage.getItem('daakyi_token');

      if (!token || !backendUrl) {
        setError('Missing authentication token or backend URL');
        setLoading(false);
        return;
      }

      // Fetch real gap analysis data from the AI gap analysis API
      const gapResponse = await fetch(`${backendUrl}/api/ai-gap-analysis/detect`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (gapResponse.ok) {
        const apiData = await gapResponse.json();

        // Transform API gaps into the format expected by this component
        const transformedMappings = (apiData.gaps || []).map(gap => ({
          gap_id: gap.id,
          control_id: gap.missing_controls?.[0] || 'N/A',
          control_title: gap.title,
          framework: gap.affected_frameworks?.[0] || 'Unknown',
          category: gap.risk_category || 'compliance',
          severity: gap.severity,
          description: gap.description,
          identified_date: apiData.generated_at || new Date().toISOString(),
          target_resolution: new Date(Date.now() + (gap.estimated_effort_days || 30) * 24 * 60 * 60 * 1000).toISOString(),
          gap_status: gap.severity === 'critical' ? 'in_remediation' : 'identified',
          evidence_count: gap.missing_controls?.length || 0,
          risk_score: gap.risk_score || 5.0,
          business_impact: gap.severity === 'critical' ? 'high' : gap.severity === 'high' ? 'medium' : 'low',
          engagement_id: gap.engagement_id || null,
          engagement_name: gap.engagement_name || null,
          linked_tasks: (gap.remediation_steps || []).map((step, idx) => ({
            id: `task-${gap.id}-${idx}`,
            task_id: `TASK-${gap.id}-${idx}`,
            gap_id: gap.id,
            title: step,
            status: 'open',
            priority: gap.severity,
            estimated_effort_hours: gap.estimated_effort_days ? (gap.estimated_effort_days * 8) / (gap.remediation_steps?.length || 1) : 8,
            completion_percentage: 0,
            overdue_days: 0,
            created_at: new Date().toISOString()
          })),
          task_count: gap.remediation_steps?.length || 0,
          completed_tasks: 0,
          in_progress_tasks: 0,
          overdue_tasks: 0,
          total_effort_hours: gap.estimated_effort_days ? gap.estimated_effort_days * 8 : 0,
          completion_percentage: 0
        }));

        setGapMappings(transformedMappings);
      } else {
        const errData = await gapResponse.json().catch(() => ({}));
        setError(`Failed to fetch gap data: ${errData.detail || gapResponse.statusText}`);
      }
    } catch (error) {
      console.error('Error fetching gap mappings:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getGapStatusColor = (status) => {
    switch (status) {
      case 'identified': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'planning': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in_remediation': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
      case 'blocked': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const filteredMappings = gapMappings.filter(mapping => {
    if (searchQuery && !mapping.gap_id.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !mapping.control_title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !mapping.description.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (filters.framework && mapping.framework !== filters.framework) return false;
    if (filters.control_category && mapping.category !== filters.control_category) return false;
    if (filters.gap_status && mapping.gap_status !== filters.gap_status) return false;

    return true;
  });

  const MatrixView = () => (
    <div className="space-y-4">
      {filteredMappings.map((mapping) => (
        <Card
          key={mapping.gap_id}
          className={`bg-white border border-gray-200 hover:shadow-lg transition-all duration-200 ${selectedGap === mapping.gap_id ? 'ring-2 ring-purple-500' : ''
            }`}
        >
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Gap Header */}
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <GitBranch className="h-5 w-5 text-purple-600" />
                      <h3 className="text-lg font-semibold text-[#1a1b3a]">{mapping.gap_id}</h3>
                    </div>
                    <Badge className={getSeverityColor(mapping.severity)}>
                      {mapping.severity.toUpperCase()}
                    </Badge>
                    <Badge className={getGapStatusColor(mapping.gap_status)}>
                      {mapping.gap_status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span><strong>Control:</strong> {mapping.control_id}</span>
                    <span>•</span>
                    <span><strong>Category:</strong> {mapping.category}</span>
                    <span>•</span>
                    <span><strong>Framework:</strong> {mapping.framework}</span>
                  </div>
                  <h4 className="font-medium text-gray-900">{mapping.control_title}</h4>
                  <p className="text-sm text-gray-700 leading-relaxed">{mapping.description}</p>
                </div>
                <div className="text-right space-y-2">
                  <div className="text-2xl font-bold text-purple-600">
                    {mapping.completion_percentage.toFixed(0)}%
                  </div>
                  <div className="text-xs text-gray-500">Overall Progress</div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedGap(selectedGap === mapping.gap_id ? null : mapping.gap_id)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    {selectedGap === mapping.gap_id ? 'Hide' : 'View'} Tasks
                  </Button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Remediation Progress</span>
                  <span className="font-medium">{mapping.completion_percentage.toFixed(1)}%</span>
                </div>
                <Progress value={mapping.completion_percentage} className="h-2" />
              </div>

              {/* Gap Statistics */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded border">
                  <div className="text-lg font-bold text-gray-700">{mapping.task_count}</div>
                  <div className="text-xs text-gray-600">Total Tasks</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded border">
                  <div className="text-lg font-bold text-green-600">{mapping.completed_tasks}</div>
                  <div className="text-xs text-gray-600">Completed</div>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded border">
                  <div className="text-lg font-bold text-yellow-600">{mapping.in_progress_tasks}</div>
                  <div className="text-xs text-gray-600">In Progress</div>
                </div>
                <div className="text-center p-3 bg-red-50 rounded border">
                  <div className="text-lg font-bold text-red-600">{mapping.overdue_tasks}</div>
                  <div className="text-xs text-gray-600">Overdue</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded border">
                  <div className="text-lg font-bold text-blue-600">{mapping.total_effort_hours}h</div>
                  <div className="text-xs text-gray-600">Est. Effort</div>
                </div>
              </div>

              {/* Gap Metadata */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-200 text-sm text-gray-600">
                <div className="flex items-center space-x-4">
                  <span>Identified: {formatDate(mapping.identified_date)}</span>
                  <span>•</span>
                  <span>Target: {formatDate(mapping.target_resolution)}</span>
                  <span>•</span>
                  <span>Evidence: {mapping.evidence_count} items</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>Risk Score:</span>
                  <Badge className={`${mapping.risk_score >= 7 ? 'bg-red-100 text-red-800' :
                    mapping.risk_score >= 5 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'}`}>
                    {mapping.risk_score.toFixed(1)}
                  </Badge>
                </div>
              </div>

              {/* Linked Tasks (Expandable) */}
              {selectedGap === mapping.gap_id && mapping.linked_tasks.length > 0 && (
                <div className="mt-4 pt-4 border-t border-purple-200 bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-4">
                    <Link className="h-5 w-5 text-purple-600" />
                    <h5 className="font-medium text-purple-900">Linked Remediation Tasks</h5>
                    <Badge className="bg-purple-100 text-purple-800">
                      {mapping.linked_tasks.length}
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    {mapping.linked_tasks.map((task) => (
                      <div key={task.id} className="bg-white border border-purple-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2 flex-1">
                            <div className="flex items-center space-x-3">
                              <span className="font-medium text-gray-900">{task.task_id}</span>
                              <Badge className={
                                task.status === 'completed' ? 'bg-green-100 text-green-800 border-green-200' :
                                  task.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                    task.status === 'assigned' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                                      task.status === 'blocked' ? 'bg-red-100 text-red-800 border-red-200' :
                                        'bg-gray-100 text-gray-800 border-gray-200'
                              }>
                                {task.status.replace('_', ' ').toUpperCase()}
                              </Badge>
                              <Badge className={
                                task.priority === 'critical' ? 'bg-red-100 text-red-800 border-red-200' :
                                  task.priority === 'high' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                      'bg-green-100 text-green-800 border-green-200'
                              }>
                                {task.priority.toUpperCase()}
                              </Badge>
                            </div>
                            <h6 className="font-medium text-gray-900">{task.title}</h6>

                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                              {task.assignee_name && (
                                <>
                                  <div className="flex items-center space-x-1">
                                    <User className="h-4 w-4" />
                                    <span>{task.assignee_name} ({task.assignee_role})</span>
                                  </div>
                                  <span>•</span>
                                </>
                              )}
                              {task.due_date && (
                                <>
                                  <div className="flex items-center space-x-1">
                                    <Clock className="h-4 w-4" />
                                    <span>Due: {formatDate(task.due_date)}</span>
                                  </div>
                                  <span>•</span>
                                </>
                              )}
                              <span>Effort: {task.estimated_effort_hours}h</span>
                              {task.overdue_days > 0 && (
                                <>
                                  <span>•</span>
                                  <span className="text-red-600 font-medium">
                                    {task.overdue_days} days overdue
                                  </span>
                                </>
                              )}
                            </div>

                            {task.completion_percentage > 0 && (
                              <div className="space-y-1">
                                <div className="flex justify-between text-xs">
                                  <span className="text-gray-600">Task Progress</span>
                                  <span className="font-medium">{task.completion_percentage}%</span>
                                </div>
                                <Progress value={task.completion_percentage} className="h-1" />
                              </div>
                            )}
                          </div>

                          <div className="flex space-x-1 ml-4">
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex justify-end">
                    <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
                      <ArrowRight className="h-4 w-4 mr-2" />
                      View All Tasks for {mapping.gap_id}
                    </Button>
                  </div>
                </div>
              )}

              {selectedGap === mapping.gap_id && mapping.linked_tasks.length === 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200 bg-gray-50 rounded-lg p-4 text-center">
                  <Target className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">No remediation tasks have been created for this gap yet.</p>
                  <Button size="sm" className="mt-2 bg-purple-600 hover:bg-purple-700 text-white">
                    Create Remediation Task
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading GAP-ID mappings...</div>
      </div>
    );
  }

  if (error && gapMappings.length === 0) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load GAP-ID mapping data'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-labelledby="gap-tracker-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <GitBranch className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="gap-tracker-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  GAP-ID Linked Tracker
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {filteredMappings.length} Gaps Tracked
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">
              Complete Gap-to-Task Traceability
            </div>
          </div>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {gapMappings.length}
                </div>
                <div className="text-sm text-gray-600">Total Gaps</div>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {gapMappings.filter(g => g.gap_status === 'resolved').length}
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
                <div className="text-2xl font-bold text-yellow-600">
                  {gapMappings.filter(g => g.gap_status === 'in_remediation').length}
                </div>
                <div className="text-sm text-gray-600">In Remediation</div>
              </div>
              <Activity className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {gapMappings.reduce((sum, gap) => sum + gap.task_count, 0)}
                </div>
                <div className="text-sm text-gray-600">Linked Tasks</div>
              </div>
              <Link className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls and Filters */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4 flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search gaps, controls, or descriptions..."
              className="w-full md:w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search gaps"
            />
          </div>

          <div className="flex space-x-2">
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={filters.gap_status}
              onChange={(e) => setFilters({ ...filters, gap_status: e.target.value })}
              aria-label="Filter by gap status"
            >
              <option value="">All Gap Status</option>
              <option value="identified">Identified</option>
              <option value="planning">Planning</option>
              <option value="in_remediation">In Remediation</option>
              <option value="resolved">Resolved</option>
              <option value="blocked">Blocked</option>
            </select>

            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={filters.control_category}
              onChange={(e) => setFilters({ ...filters, control_category: e.target.value })}
              aria-label="Filter by control category"
            >
              <option value="">All Categories</option>
              <option value="Identify">Identify</option>
              <option value="Protect">Protect</option>
              <option value="Detect">Detect</option>
              <option value="Respond">Respond</option>
              <option value="Recover">Recover</option>
              <option value="Govern">Govern</option>
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setFilters({ framework: '', control_category: '', gap_status: '', remediation_status: '' })}
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="min-h-96">
        {viewMode === 'matrix' && <MatrixView />}
      </div>

      {filteredMappings.length === 0 && (
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-12 text-center">
            <GitBranch className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No gap mappings found matching your criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* DAAKYI AI Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-purple-600" />
            <span>DAAKYI AI Traceability Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Gap Resolution Analysis</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">
                    {Math.round((gapMappings.filter(g => g.gap_status === 'resolved').length / gapMappings.length) * 100)}% of identified gaps have been resolved
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">
                    Average {gapMappings.reduce((sum, gap) => sum + gap.task_count, 0) / gapMappings.length} tasks per gap for comprehensive remediation
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Critical priority gaps require immediate resource allocation</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Remediation Insights</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Strong traceability between gap identification and task execution</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Task completion rates align with gap resolution priorities</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Evidence collection supports comprehensive gap closure validation</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GapIdLinkedTracker;