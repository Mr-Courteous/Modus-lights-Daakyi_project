import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Target,
  Users,
  AlertTriangle,
  CheckCircle,
  Play,
  Pause
} from 'lucide-react';

const AuditPreparationTimeline = ({ selectedAudit }) => {
  const [timelineData, setTimelineData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('timeline'); // 'timeline' or 'gantt'

  useEffect(() => {
    if (selectedAudit) {
      fetchTimelineData(selectedAudit.id);
    }
  }, [selectedAudit]);

  const fetchTimelineData = async (auditId) => {
    try {
      setLoading(true);
      
      // In production, this would be: process.env.REACT_APP_BACKEND_URL
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const response = await fetch(`${backendUrl}/api/audit-readiness/${auditId}/timeline`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}` || 'mock-token'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTimelineData(data);
      } else {
        console.warn('API call failed, using mock data');
        setTimelineData(getMockTimelineData());
      }
    } catch (error) {
      console.warn('Error fetching timeline data, using mock data:', error);
      setTimelineData(getMockTimelineData());
    } finally {
      setLoading(false);
    }
  };

  const getMockTimelineData = () => {
    const currentTime = new Date();
    return {
      audit_id: selectedAudit?.id || "audit-001",
      timeline_start: new Date(currentTime.getTime() - 15 * 24 * 60 * 60 * 1000),
      timeline_end: new Date(currentTime.getTime() + 45 * 24 * 60 * 60 * 1000),
      current_date: currentTime,
      audit_date: new Date(currentTime.getTime() + 45 * 24 * 60 * 60 * 1000),
      phases: [
        {
          id: "phase-001",
          name: "Initial Preparation",
          start_date: new Date(currentTime.getTime() - 15 * 24 * 60 * 60 * 1000),
          end_date: new Date(currentTime.getTime() + 5 * 24 * 60 * 60 * 1000),
          status: "in_progress",
          completion_percentage: 75,
          color: "#3b82f6",
          description: "Foundation setup, team assignment, and initial documentation review",
          tasks: [
            "Assign audit preparation team",
            "Review previous audit findings",
            "Set up project timeline",
            "Identify key stakeholders"
          ]
        },
        {
          id: "phase-002",
          name: "Documentation Review",
          start_date: new Date(currentTime.getTime() - 5 * 24 * 60 * 60 * 1000),
          end_date: new Date(currentTime.getTime() + 15 * 24 * 60 * 60 * 1000),
          status: "in_progress",
          completion_percentage: 60,
          color: "#f59e0b",
          description: "Comprehensive review and update of all documentation",
          tasks: [
            "Review ISMS policies",
            "Update procedures and work instructions",
            "Validate document versions",
            "Obtain management approvals"
          ]
        },
        {
          id: "phase-003",
          name: "Evidence Collection",
          start_date: new Date(currentTime.getTime() + 5 * 24 * 60 * 60 * 1000),
          end_date: new Date(currentTime.getTime() + 25 * 24 * 60 * 60 * 1000),
          status: "scheduled",
          completion_percentage: 0,
          color: "#10b981",
          description: "Gather and organize evidence for all controls",
          tasks: [
            "Collect implementation evidence",
            "Document control effectiveness",
            "Prepare evidence repository",
            "Validate evidence completeness"
          ]
        },
        {
          id: "phase-004",
          name: "Final Review & Validation",
          start_date: new Date(currentTime.getTime() + 20 * 24 * 60 * 60 * 1000),
          end_date: new Date(currentTime.getTime() + 40 * 24 * 60 * 60 * 1000),
          status: "scheduled",
          completion_percentage: 0,
          color: "#8b5cf6",
          description: "Final preparation and audit readiness validation",
          tasks: [
            "Conduct readiness assessment",
            "Perform mock audit",
            "Address final gaps",
            "Team final preparation"
          ]
        }
      ],
      milestones: [
        {
          id: "milestone-001",
          name: "ISMS Documentation Complete",
          date: new Date(currentTime.getTime() + 12 * 24 * 60 * 60 * 1000),
          status: "upcoming",
          critical: true,
          description: "All ISMS documentation reviewed and approved"
        },
        {
          id: "milestone-002",
          name: "All Training Records Updated",
          date: new Date(currentTime.getTime() + 20 * 24 * 60 * 60 * 1000),
          status: "upcoming",
          critical: true,
          description: "Complete employee training records and certificates"
        },
        {
          id: "milestone-003",
          name: "Vendor Assessments Complete",
          date: new Date(currentTime.getTime() + 25 * 24 * 60 * 60 * 1000),
          status: "upcoming",
          critical: false,
          description: "All vendor risk assessments completed"
        },
        {
          id: "milestone-004",
          name: "Audit Preparation Complete",
          date: new Date(currentTime.getTime() + 40 * 24 * 60 * 60 * 1000),
          status: "upcoming",
          critical: true,
          description: "Final audit preparation and readiness validation"
        }
      ],
      dependencies: [
        {
          from: "phase-001",
          to: "phase-002",
          type: "finish_to_start"
        },
        {
          from: "phase-002",
          to: "phase-003",
          type: "finish_to_start"
        },
        {
          from: "phase-003",
          to: "phase-004",
          type: "finish_to_start"
        }
      ]
    };
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getDateRange = (startDate, endDate) => {
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-600 hover:bg-green-700 text-white';
      case 'in_progress': return 'bg-blue-600 hover:bg-blue-700 text-white';
      case 'scheduled': return 'bg-gray-600 hover:bg-gray-700 text-white';
      case 'overdue': return 'bg-red-600 hover:bg-red-700 text-white';
      default: return 'bg-gray-600 hover:bg-gray-700 text-white';
    }
  };

  const calculatePosition = (date, startDate, endDate) => {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const current = new Date(date).getTime();
    return ((current - start) / (end - start)) * 100;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Loading timeline data...</div>
      </div>
    );
  }

  if (!timelineData || !selectedAudit) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Select an audit to view timeline</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Timeline Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 flex items-center">
            <Calendar className="mr-2 h-5 w-5 text-purple-600" />
            Audit Preparation Timeline
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {selectedAudit.audit_name} • {formatDate(timelineData.audit_date)}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={viewMode === 'timeline' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('timeline')}
            className={viewMode === 'timeline' ? 'bg-purple-600 hover:bg-purple-700' : ''}
          >
            Timeline View
          </Button>
          <Button
            variant={viewMode === 'gantt' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('gantt')}
            className={viewMode === 'gantt' ? 'bg-purple-600 hover:bg-purple-700' : ''}
          >
            Gantt View
          </Button>
        </div>
      </div>

      {viewMode === 'timeline' ? (
        // Timeline View
        <div className="space-y-6">
          {/* Progress Overview */}
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Overall Progress</span>
                <div className="text-sm text-gray-600">
                  {Math.round(timelineData.phases.reduce((acc, phase) => acc + phase.completion_percentage, 0) / timelineData.phases.length)}% Complete
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {timelineData.phases.map((phase) => (
                  <div key={phase.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: phase.color }}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-gray-900">{phase.name}</span>
                        <Badge className={getStatusColor(phase.status)}>
                          {phase.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <span className="text-sm font-medium">{phase.completion_percentage}%</span>
                    </div>
                    <div className="ml-6">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="h-2 rounded-full transition-all duration-300"
                          style={{ 
                            width: `${phase.completion_percentage}%`,
                            backgroundColor: phase.color
                          }}
                          aria-label={`${phase.name} progress: ${phase.completion_percentage}%`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Phase Details */}
          <div className="grid gap-6">
            {timelineData.phases.map((phase) => (
              <Card key={phase.id} className="bg-white border border-gray-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: phase.color }}
                      />
                      <CardTitle className="text-lg">{phase.name}</CardTitle>
                      <Badge className={getStatusColor(phase.status)}>
                        {phase.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-600">
                      {getDateRange(phase.start_date, phase.end_date)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-gray-600">{phase.description}</p>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Key Tasks</h4>
                      <ul className="space-y-1">
                        {phase.tasks.map((task, index) => (
                          <li key={index} className="flex items-center space-x-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="text-sm text-gray-600">
                        Progress: {phase.completion_percentage}%
                      </div>
                      <div className="flex space-x-2">
                        {phase.status === 'in_progress' && (
                          <>
                            <Button size="sm" variant="outline">
                              <Pause className="h-3 w-3 mr-1" />
                              Pause
                            </Button>
                            <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                              Update Progress
                            </Button>
                          </>
                        )}
                        {phase.status === 'scheduled' && (
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            <Play className="h-3 w-3 mr-1" />
                            Start Phase
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Milestones */}
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="mr-2 h-5 w-5 text-purple-600" />
                Key Milestones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {timelineData.milestones.map((milestone) => (
                  <div key={milestone.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        milestone.critical ? 'bg-red-500' : 'bg-blue-500'
                      }`} />
                      <div>
                        <div className="font-medium text-gray-900">{milestone.name}</div>
                        <div className="text-sm text-gray-600">{milestone.description}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{formatDate(milestone.date)}</div>
                      <div className="text-xs text-gray-500">
                        {milestone.critical && (
                          <span className="text-red-600 font-medium">Critical</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        // Gantt View (Simplified)
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle>Gantt Chart View</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Timeline Header */}
              <div className="flex items-center justify-between text-sm text-gray-600 pb-2 border-b">
                <div className="w-1/3">Phase</div>
                <div className="w-2/3 grid grid-cols-8 gap-1 text-center">
                  {Array.from({ length: 8 }, (_, i) => {
                    const date = new Date(timelineData.timeline_start);
                    date.setDate(date.getDate() + (i * 7));
                    return (
                      <div key={i} className="text-xs">
                        {formatDate(date)}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Gantt Bars */}
              {timelineData.phases.map((phase) => (
                <div key={phase.id} className="flex items-center space-x-4">
                  <div className="w-1/3">
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: phase.color }}
                      />
                      <span className="text-sm font-medium">{phase.name}</span>
                    </div>
                  </div>
                  <div className="w-2/3 relative h-8 bg-gray-100 rounded">
                    <div 
                      className="absolute h-6 rounded top-1 flex items-center justify-center text-white text-xs font-medium"
                      style={{
                        backgroundColor: phase.color,
                        left: `${calculatePosition(phase.start_date, timelineData.timeline_start, timelineData.timeline_end)}%`,
                        width: `${calculatePosition(phase.end_date, timelineData.timeline_start, timelineData.timeline_end) - calculatePosition(phase.start_date, timelineData.timeline_start, timelineData.timeline_end)}%`
                      }}
                    >
                      {phase.completion_percentage}%
                    </div>
                  </div>
                </div>
              ))}

              {/* Current Date Indicator */}
              <div className="relative">
                <div 
                  className="absolute top-0 w-0.5 h-full bg-red-500"
                  style={{
                    left: `calc(33.33% + ${calculatePosition(timelineData.current_date, timelineData.timeline_start, timelineData.timeline_end) * 0.6667}%)`
                  }}
                />
                <div 
                  className="absolute -top-2 text-xs text-red-600 font-medium transform -translate-x-1/2"
                  style={{
                    left: `calc(33.33% + ${calculatePosition(timelineData.current_date, timelineData.timeline_start, timelineData.timeline_end) * 0.6667}%)`
                  }}
                >
                  Today
                </div>
              </div>

              {/* Milestones on Gantt */}
              <div className="relative mt-6">
                <div className="text-sm font-medium text-gray-900 mb-2">Milestones</div>
                <div className="relative h-4">
                  {timelineData.milestones.map((milestone) => (
                    <div 
                      key={milestone.id}
                      className="absolute"
                      style={{
                        left: `calc(33.33% + ${calculatePosition(milestone.date, timelineData.timeline_start, timelineData.timeline_end) * 0.6667}%)`
                      }}
                    >
                      <div className={`w-3 h-3 transform rotate-45 ${
                        milestone.critical ? 'bg-red-500' : 'bg-blue-500'
                      }`} />
                      <div className="absolute -bottom-6 text-xs text-gray-600 transform -translate-x-1/2 whitespace-nowrap">
                        {milestone.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AuditPreparationTimeline;