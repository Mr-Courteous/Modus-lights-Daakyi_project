import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Calendar,
  Clock,
  Mail,
  Plus,
  Play,
  Pause,
  Edit,
  Trash2,
  Settings,
  Users,
  FileText,
  CheckCircle,
  AlertTriangle,
  Eye,
  Target,
  Zap,
  Brain,
  Bell
} from 'lucide-react';

const ReportSchedulingInterface = ({ auditId }) => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [newSchedule, setNewSchedule] = useState({
    name: '',
    template_id: '',
    audit_id: auditId,
    frequency: 'weekly',
    recipients: [''],
    export_formats: ['pdf'],
    trigger_conditions: {}
  });

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const response = await fetch(`${backendUrl}/compliance-reporting/schedules?audit_id=${auditId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setSchedules(data.schedules || []);
    } catch (error) {
      console.error('Error fetching schedules:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      setSchedules(getMockSchedules());
    } finally {
      setLoading(false);
    }
  };

  const getMockSchedules = () => [
    {
      id: "schedule-001",
      name: "Weekly Executive Summary",
      template_id: "template-executive-001",
      audit_id: auditId,
      frequency: "weekly",
      schedule_config: {
        day_of_week: "monday",
        time: "09:00",
        timezone: "UTC"
      },
      export_formats: ["pdf", "pptx"],
      recipients: [
        { email: "ceo@company.com", role: "executive" },
        { email: "ciso@company.com", role: "executive" },
        { email: "board@company.com", role: "board" }
      ],
      stakeholder_filters: ["executive"],
      is_active: true,
      last_run: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      next_run: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      trigger_conditions: {},
      email_template: {
        subject: "Weekly Compliance Summary - {{audit_name}}",
        body: "Please find attached the weekly compliance summary report."
      },
      created_by: "user-123"
    },
    {
      id: "schedule-002",
      name: "Monthly Detailed Audit Report",
      template_id: "template-auditor-002",
      audit_id: auditId,
      frequency: "monthly",
      schedule_config: {
        day_of_month: 1,
        time: "06:00",
        timezone: "UTC"
      },
      export_formats: ["pdf", "xlsx"],
      recipients: [
        { email: "auditor@external.com", role: "auditor" },
        { email: "compliance@company.com", role: "compliance" }
      ],
      stakeholder_filters: ["auditor", "compliance"],
      is_active: true,
      last_run: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      next_run: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      trigger_conditions: {},
      email_template: {
        subject: "Monthly Audit Report - {{current_month}}",
        body: "Monthly comprehensive audit report is attached."
      },
      created_by: "user-456"
    },
    {
      id: "schedule-003",
      name: "Milestone-Triggered Status Report",
      template_id: "template-technical-003",
      audit_id: auditId,
      frequency: "milestone_based",
      schedule_config: {},
      export_formats: ["pdf"],
      recipients: [
        { email: "team@company.com", role: "technical" }
      ],
      stakeholder_filters: ["technical"],
      is_active: true,
      last_run: null,
      next_run: null,
      trigger_conditions: {
        milestone_completion: true,
        gap_closure: true,
        days_before_audit: 7
      },
      email_template: {
        subject: "Milestone Achievement - {{milestone_name}}",
        body: "A key milestone has been completed. Status report attached."
      },
      created_by: "user-789"
    }
  ];

  const getFrequencyIcon = (frequency) => {
    switch (frequency) {
      case 'weekly': return Clock;
      case 'monthly': return Calendar;
      case 'quarterly': return Target;
      case 'milestone_based': return CheckCircle;
      default: return Calendar;
    }
  };

  const getFrequencyColor = (frequency) => {
    switch (frequency) {
      case 'weekly': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'monthly': return 'bg-green-100 text-green-800 border-green-200';
      case 'quarterly': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'milestone_based': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCreateSchedule = async () => {
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const response = await fetch(`${backendUrl}/compliance-reporting/schedules`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newSchedule)
      });

      if (response.ok) {
        const data = await response.json();
        setSchedules([data.schedule_data, ...schedules]);
        setShowCreateModal(false);
        setNewSchedule({
          name: '',
          template_id: '',
          audit_id: auditId,
          frequency: 'weekly',
          recipients: [''],
          export_formats: ['pdf'],
          trigger_conditions: {}
        });
      }
    } catch (error) {
      console.error('Error creating schedule:', error);
    }
  };

  const handleToggleSchedule = async (scheduleId, currentStatus) => {
    try {
      // Implementation for toggling schedule status
      console.log('Toggling schedule:', scheduleId, !currentStatus);
      setSchedules(schedules.map(schedule => 
        schedule.id === scheduleId 
          ? { ...schedule, is_active: !currentStatus }
          : schedule
      ));
    } catch (error) {
      console.error('Error toggling schedule:', error);
    }
  };

  const addRecipient = () => {
    setNewSchedule({
      ...newSchedule,
      recipients: [...newSchedule.recipients, '']
    });
  };

  const updateRecipient = (index, email) => {
    const updatedRecipients = [...newSchedule.recipients];
    updatedRecipients[index] = email;
    setNewSchedule({
      ...newSchedule,
      recipients: updatedRecipients
    });
  };

  const removeRecipient = (index) => {
    setNewSchedule({
      ...newSchedule,
      recipients: newSchedule.recipients.filter((_, i) => i !== index)
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading report schedules...</div>
      </div>
    );
  }

  if (error && schedules.length === 0) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load report schedules'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-labelledby="scheduling-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <Calendar className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="scheduling-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  Report Scheduling Interface
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {schedules.filter(s => s.is_active).length} Active Schedules
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <Button 
            className="bg-purple-600 hover:bg-purple-700 text-white"
            onClick={() => setShowCreateModal(true)}
            aria-label="Create new schedule"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Schedule
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {schedules.filter(s => s.is_active).length}
                </div>
                <div className="text-sm font-medium text-gray-700">Active Schedules</div>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {schedules.filter(s => s.next_run && new Date(s.next_run) < new Date(Date.now() + 24 * 60 * 60 * 1000)).length}
                </div>
                <div className="text-sm font-medium text-gray-700">Due Today</div>
              </div>
              <Bell className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {schedules.reduce((total, schedule) => total + (schedule.recipients?.length || 0), 0)}
                </div>
                <div className="text-sm font-medium text-gray-700">Total Recipients</div>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {schedules.filter(s => s.frequency === 'milestone_based').length}
                </div>
                <div className="text-sm font-medium text-gray-700">Event-Based</div>
              </div>
              <Target className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Schedules List */}
      <div className="space-y-4">
        {schedules.length === 0 ? (
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-12 text-center">
              <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No report schedules configured. Create your first schedule above.</p>
            </CardContent>
          </Card>
        ) : (
          schedules.map((schedule) => {
            const FrequencyIcon = getFrequencyIcon(schedule.frequency);
            return (
              <Card key={schedule.id} className="bg-white border border-gray-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <FrequencyIcon className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-lg font-semibold text-[#1a1b3a]">{schedule.name}</h3>
                          <Badge className={getFrequencyColor(schedule.frequency)}>
                            {schedule.frequency.replace('_', ' ').toUpperCase()}
                          </Badge>
                          <Badge className={schedule.is_active ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200'}>
                            {schedule.is_active ? 'ACTIVE' : 'INACTIVE'}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-6 text-sm text-gray-600">
                          <div className="flex items-center space-x-1">
                            <Mail className="h-4 w-4" />
                            <span>{schedule.recipients?.length || 0} recipients</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <FileText className="h-4 w-4" />
                            <span>{schedule.export_formats?.join(', ').toUpperCase() || 'PDF'}</span>
                          </div>
                          {schedule.last_run && (
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>Last run: {formatDate(schedule.last_run)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {schedule.next_run && (
                        <div className="text-right mr-4">
                          <div className="text-sm font-medium text-gray-700">Next Run</div>
                          <div className="text-sm text-gray-600">{formatDate(schedule.next_run)}</div>
                        </div>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleSchedule(schedule.id, schedule.is_active)}
                      >
                        {schedule.is_active ? (
                          <>
                            <Pause className="h-4 w-4 mr-1" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 mr-1" />
                            Activate
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingSchedule(schedule)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>

                  {/* Schedule Details */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Schedule Configuration</h4>
                        <div className="text-sm text-gray-600">
                          {schedule.frequency === 'weekly' && schedule.schedule_config?.day_of_week && (
                            <div>Every {schedule.schedule_config.day_of_week} at {schedule.schedule_config.time}</div>
                          )}
                          {schedule.frequency === 'monthly' && schedule.schedule_config?.day_of_month && (
                            <div>Day {schedule.schedule_config.day_of_month} of each month at {schedule.schedule_config.time}</div>
                          )}
                          {schedule.frequency === 'milestone_based' && (
                            <div>Triggered by milestone events</div>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Recipients</h4>
                        <div className="space-y-1">
                          {schedule.recipients?.slice(0, 3).map((recipient, index) => (
                            <div key={index} className="text-sm text-gray-600">
                              {typeof recipient === 'string' ? recipient : recipient.email}
                            </div>
                          ))}
                          {schedule.recipients?.length > 3 && (
                            <div className="text-sm text-gray-500">
                              +{schedule.recipients.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Trigger Conditions</h4>
                        <div className="space-y-1">
                          {Object.keys(schedule.trigger_conditions || {}).length > 0 ? (
                            Object.entries(schedule.trigger_conditions).map(([key, value]) => (
                              <div key={key} className="text-sm text-gray-600">
                                {key.replace('_', ' ')}: {String(value)}
                              </div>
                            ))
                          ) : (
                            <div className="text-sm text-gray-500">Time-based only</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Create Schedule Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#1a1b3a]">Create New Report Schedule</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </Button>
            </div>

            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Schedule Name *
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    value={newSchedule.name}
                    onChange={(e) => setNewSchedule({...newSchedule, name: e.target.value})}
                    placeholder="Enter schedule name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    value={newSchedule.frequency}
                    onChange={(e) => setNewSchedule({...newSchedule, frequency: e.target.value})}
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="milestone_based">Milestone-Based</option>
                  </select>
                </div>
              </div>

              {/* Recipients */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Recipients
                </label>
                <div className="space-y-2">
                  {newSchedule.recipients.map((recipient, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="email"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        value={recipient}
                        onChange={(e) => updateRecipient(index, e.target.value)}
                        placeholder="Enter email address"
                      />
                      {newSchedule.recipients.length > 1 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeRecipient(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={addRecipient}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Recipient
                  </Button>
                </div>
              </div>

              {/* Export Formats */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Export Formats
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['pdf', 'docx', 'xlsx', 'pptx'].map((format) => (
                    <label key={format} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                        checked={newSchedule.export_formats.includes(format)}
                        onChange={(e) => {
                          const formats = e.target.checked
                            ? [...newSchedule.export_formats, format]
                            : newSchedule.export_formats.filter(f => f !== format);
                          setNewSchedule({...newSchedule, export_formats: formats});
                        }}
                      />
                      <span className="text-sm font-medium text-gray-700 uppercase">{format}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                  onClick={handleCreateSchedule}
                  disabled={!newSchedule.name || newSchedule.recipients.some(r => !r)}
                >
                  Create Schedule
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DAAKYI AI Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-purple-600" />
            <span>DAAKYI AI Scheduling Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Optimization Recommendations</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Weekly executive reports show highest engagement rates</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Consider milestone-based triggers for operational teams</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">PDF format preferred for formal audit documentation</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Best Practices</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Schedule reports during low-activity periods for system performance</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Include multiple formats for different stakeholder preferences</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Set up milestone triggers for proactive compliance monitoring</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportSchedulingInterface;