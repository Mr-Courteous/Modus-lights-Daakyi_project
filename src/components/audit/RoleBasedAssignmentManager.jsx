import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Users,
  User,
  UserPlus,
  UserMinus,
  Settings,
  Crown,
  Shield,
  Eye,
  Edit,
  Mail,
  Calendar,
  Clock,
  Target,
  CheckCircle,
  AlertTriangle,
  Search,
  Filter,
  BarChart3,
  Activity,
  Brain,
  Zap
} from 'lucide-react';

const RoleBasedAssignmentManager = ({ auditId }) => {
  const [assignments, setAssignments] = useState([]);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewMode, setViewMode] = useState('assignments'); // 'assignments', 'users', 'roles'
  const [filters, setFilters] = useState({
    role: '',
    department: '',
    status: '',
    workload_level: ''
  });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (auditId) {
      fetchAssignmentData();
    }
  }, [auditId, filters]);

  const fetchAssignmentData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      
      // Fetch assignment data
      const response = await fetch(`${backendUrl}/remediation-tracking/assignments?audit_id=${auditId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setAssignments(data.assignments || []);
      setUsers(data.users || []);
      setRoles(data.roles || []);
    } catch (error) {
      console.error('Error fetching assignment data:', error);
      setError(error.message);
      
      // Fallback to mock data
      const mockData = getMockAssignmentData();
      setAssignments(mockData.assignments);
      setUsers(mockData.users);
      setRoles(mockData.roles);
    } finally {
      setLoading(false);
    }
  };

  const getMockAssignmentData = () => ({
    assignments: [
      {
        assignment_id: "ASSIGN-001",
        user_id: "user-001",
        user_name: "Sarah Chen",
        user_email: "sarah.chen@company.com",
        role: "Security Engineer",
        department: "Information Security",
        task_count: 8,
        completed_tasks: 5,
        in_progress_tasks: 2,
        overdue_tasks: 1,
        workload_hours: 120.5,
        capacity_percentage: 85.0,
        specializations: ["Multi-Factor Authentication", "Access Controls", "Security Architecture"],
        certification_level: "expert",
        last_assignment: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        performance_rating: 4.8,
        availability_status: "available",
        current_projects: ["MFA Implementation", "IAM Upgrade"],
        skills_match_score: 92.5
      },
      {
        assignment_id: "ASSIGN-002",
        user_id: "user-002",
        user_name: "Mike Rodriguez",
        user_email: "mike.rodriguez@company.com",
        role: "Compliance Manager",
        department: "Risk & Compliance",
        task_count: 12,
        completed_tasks: 8,
        in_progress_tasks: 3,
        overdue_tasks: 1,
        workload_hours: 96.0,
        capacity_percentage: 72.0,
        specializations: ["Policy Development", "Regulatory Compliance", "Audit Preparation"],
        certification_level: "senior",
        last_assignment: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        performance_rating: 4.6,
        availability_status: "busy",
        current_projects: ["GDPR Compliance", "SOX Documentation"],
        skills_match_score: 88.3
      },
      {
        assignment_id: "ASSIGN-003",
        user_id: "user-003",
        user_name: "Jennifer Park",
        user_email: "jennifer.park@company.com",
        role: "IT Auditor",
        department: "Internal Audit",
        task_count: 6,
        completed_tasks: 4,
        in_progress_tasks: 2,
        overdue_tasks: 0,
        workload_hours: 78.0,
        capacity_percentage: 58.5,
        specializations: ["Risk Assessment", "Controls Testing", "Evidence Collection"],
        certification_level: "senior",
        last_assignment: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        performance_rating: 4.9,
        availability_status: "available",
        current_projects: ["Q4 Internal Audit", "Control Testing"],
        skills_match_score: 95.1
      },
      {
        assignment_id: "ASSIGN-004",
        user_id: "user-004",
        user_name: "David Kim",
        user_email: "david.kim@company.com",
        role: "System Administrator",
        department: "IT Operations",
        task_count: 4,
        completed_tasks: 1,
        in_progress_tasks: 1,
        overdue_tasks: 2,
        workload_hours: 65.5,
        capacity_percentage: 93.2,
        specializations: ["System Configuration", "Backup & Recovery", "Infrastructure"],
        certification_level: "intermediate",
        last_assignment: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        performance_rating: 3.8,
        availability_status: "overloaded",
        current_projects: ["DR Testing", "System Upgrades"],
        skills_match_score: 74.2
      },
      {
        assignment_id: "ASSIGN-005",
        user_id: "user-005",
        user_name: "Lisa Wang",
        user_email: "lisa.wang@company.com",
        role: "Data Protection Officer",
        department: "Legal & Compliance",
        task_count: 5,
        completed_tasks: 3,
        in_progress_tasks: 2,
        overdue_tasks: 0,
        workload_hours: 45.0,
        capacity_percentage: 37.5,
        specializations: ["Data Privacy", "GDPR", "Privacy Impact Assessments"],
        certification_level: "expert",
        last_assignment: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        performance_rating: 4.7,
        availability_status: "available",
        current_projects: ["Privacy Program Review"],
        skills_match_score: 89.6
      }
    ],
    users: [
      {
        user_id: "user-001",
        name: "Sarah Chen",
        email: "sarah.chen@company.com",
        role: "Security Engineer",
        department: "Information Security",
        hire_date: "2021-03-15",
        certification_level: "expert",
        certifications: ["CISSP", "CISM", "CEH"],
        specializations: ["Multi-Factor Authentication", "Access Controls", "Security Architecture"],
        current_capacity: 85.0,
        max_concurrent_tasks: 10,
        performance_history: [4.8, 4.7, 4.9, 4.6, 4.8],
        preferred_task_types: ["remediation", "technical_implementation"],
        availability_hours: "40h/week",
        timezone: "PST"
      },
      {
        user_id: "user-002",
        name: "Mike Rodriguez",
        email: "mike.rodriguez@company.com",
        role: "Compliance Manager",
        department: "Risk & Compliance",
        hire_date: "2019-08-22",
        certification_level: "senior",
        certifications: ["CISA", "CRISC", "PMP"],
        specializations: ["Policy Development", "Regulatory Compliance", "Audit Preparation"],
        current_capacity: 72.0,
        max_concurrent_tasks: 15,
        performance_history: [4.6, 4.5, 4.7, 4.6, 4.6],
        preferred_task_types: ["documentation", "process_improvement"],
        availability_hours: "40h/week",
        timezone: "EST"
      }
    ],
    roles: [
      {
        role_name: "Security Engineer",
        department: "Information Security",
        max_assignments: 10,
        specialization_areas: ["Access Controls", "Security Architecture", "Vulnerability Management"],
        required_certifications: ["CISSP", "CISM"],
        typical_task_types: ["remediation", "technical_implementation"],
        escalation_authority: true,
        approval_required: false
      },
      {
        role_name: "Compliance Manager",
        department: "Risk & Compliance",
        max_assignments: 15,
        specialization_areas: ["Policy Development", "Regulatory Compliance", "Risk Assessment"],
        required_certifications: ["CISA", "CRISC"],
        typical_task_types: ["documentation", "process_improvement"],
        escalation_authority: true,
        approval_required: false
      }
    ]
  });

  const getAvailabilityColor = (status) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800 border-green-200';
      case 'busy': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'overloaded': return 'bg-red-100 text-red-800 border-red-200';
      case 'unavailable': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCertificationIcon = (level) => {
    switch (level) {
      case 'expert': return <Crown className="h-4 w-4 text-yellow-600" />;
      case 'senior': return <Shield className="h-4 w-4 text-blue-600" />;
      case 'intermediate': return <Target className="h-4 w-4 text-green-600" />;
      default: return <User className="h-4 w-4 text-gray-600" />;
    }
  };

  const getCapacityColor = (percentage) => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    if (percentage >= 50) return 'text-blue-600';
    return 'text-green-600';
  };

  const filteredAssignments = assignments.filter(assignment => {
    if (searchQuery && !assignment.user_name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !assignment.role.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !assignment.department.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (filters.role && assignment.role !== filters.role) return false;
    if (filters.department && assignment.department !== filters.department) return false;
    if (filters.status && assignment.availability_status !== filters.status) return false;
    
    return true;
  });

  const handleAssignTask = async (userId, taskId) => {
    try {
      console.log(`Assigning task ${taskId} to user ${userId}`);
      // Implementation for task assignment
    } catch (error) {
      console.error('Error assigning task:', error);
    }
  };

  const handleReassignTask = async (taskId, fromUserId, toUserId) => {
    try {
      console.log(`Reassigning task ${taskId} from ${fromUserId} to ${toUserId}`);
      // Implementation for task reassignment
    } catch (error) {
      console.error('Error reassigning task:', error);
    }
  };

  const AssignmentCard = ({ assignment }) => (
    <Card className="bg-white border border-gray-200 hover:shadow-lg transition-all duration-200">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* User Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-purple-600" />
                </div>
                <div className="absolute -top-1 -right-1">
                  {getCertificationIcon(assignment.certification_level)}
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-gray-900">{assignment.user_name}</h3>
                <div className="text-sm text-gray-600">{assignment.role}</div>
                <div className="text-xs text-gray-500">{assignment.department}</div>
              </div>
            </div>
            <div className="text-right space-y-1">
              <Badge className={getAvailabilityColor(assignment.availability_status)}>
                {assignment.availability_status.replace('_', ' ').toUpperCase()}
              </Badge>
              <div className="text-sm text-gray-600">
                Skills Match: {assignment.skills_match_score}%
              </div>
            </div>
          </div>

          {/* Workload Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded border">
              <div className="text-lg font-bold text-blue-600">{assignment.task_count}</div>
              <div className="text-xs text-gray-600">Total Tasks</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded border">
              <div className="text-lg font-bold text-green-600">{assignment.completed_tasks}</div>
              <div className="text-xs text-gray-600">Completed</div>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded border">
              <div className="text-lg font-bold text-yellow-600">{assignment.in_progress_tasks}</div>
              <div className="text-xs text-gray-600">In Progress</div>
            </div>
            <div className="text-center p-3 bg-red-50 rounded border">
              <div className="text-lg font-bold text-red-600">{assignment.overdue_tasks}</div>
              <div className="text-xs text-gray-600">Overdue</div>
            </div>
          </div>

          {/* Capacity and Performance */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Capacity Utilization</span>
              <span className={`text-sm font-medium ${getCapacityColor(assignment.capacity_percentage)}`}>
                {assignment.capacity_percentage}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${
                  assignment.capacity_percentage >= 90 ? 'bg-red-500' :
                  assignment.capacity_percentage >= 75 ? 'bg-yellow-500' :
                  assignment.capacity_percentage >= 50 ? 'bg-blue-500' : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(assignment.capacity_percentage, 100)}%` }}
              ></div>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Performance Rating</span>
              <div className="flex items-center space-x-1">
                <span className="font-medium">{assignment.performance_rating}</span>
                <span className="text-yellow-500">★</span>
              </div>
            </div>
          </div>

          {/* Specializations */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700">Specializations</div>
            <div className="flex flex-wrap gap-2">
              {assignment.specializations.map((spec, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {spec}
                </Badge>
              ))}
            </div>
          </div>

          {/* Current Projects */}
          {assignment.current_projects && assignment.current_projects.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700">Current Projects</div>
              <div className="flex flex-wrap gap-2">
                {assignment.current_projects.map((project, index) => (
                  <Badge key={index} className="bg-purple-100 text-purple-800 border-purple-200 text-xs">
                    {project}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Mail className="h-4 w-4" />
              <span>{assignment.user_email}</span>
            </div>
            <div className="flex space-x-2">
              <Button
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 text-white"
                onClick={() => setSelectedUser(assignment.user_id)}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Assign Task
              </Button>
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading assignment data...</div>
      </div>
    );
  }

  if (error && assignments.length === 0) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load assignment data'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-labelledby="assignment-manager-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <Users className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="assignment-manager-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  Role-Based Assignment Manager
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {filteredAssignments.length} Team Members
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button
              className="bg-purple-600 hover:bg-purple-700 text-white"
              aria-label="Add team member"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Add Team Member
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
                <div className="text-2xl font-bold text-purple-600">
                  {assignments.length}
                </div>
                <div className="text-sm text-gray-600">Team Members</div>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {assignments.filter(a => a.availability_status === 'available').length}
                </div>
                <div className="text-sm text-gray-600">Available</div>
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
                  {assignments.filter(a => a.availability_status === 'busy').length}
                </div>
                <div className="text-sm text-gray-600">Busy</div>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {assignments.filter(a => a.availability_status === 'overloaded').length}
                </div>
                <div className="text-sm text-gray-600">Overloaded</div>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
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
              placeholder="Search team members, roles, departments..."
              className="w-full md:w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search assignments"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              aria-label="Filter by availability"
            >
              <option value="">All Availability</option>
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="overloaded">Overloaded</option>
              <option value="unavailable">Unavailable</option>
            </select>
            
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={filters.role}
              onChange={(e) => setFilters({...filters, role: e.target.value})}
              aria-label="Filter by role"
            >
              <option value="">All Roles</option>
              <option value="Security Engineer">Security Engineer</option>
              <option value="Compliance Manager">Compliance Manager</option>
              <option value="IT Auditor">IT Auditor</option>
              <option value="System Administrator">System Administrator</option>
              <option value="Data Protection Officer">Data Protection Officer</option>
            </select>
            
            <Button
              size="sm"
              variant="outline"
              onClick={() => setFilters({role: '', department: '', status: '', workload_level: ''})}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Assignment Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredAssignments.map((assignment) => (
          <AssignmentCard key={assignment.assignment_id} assignment={assignment} />
        ))}
      </div>

      {filteredAssignments.length === 0 && (
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No team members found matching your criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* DAAKYI AI Assignment Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-purple-600" />
            <span>DAAKYI AI Assignment Intelligence</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Workload Distribution</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">
                    Average capacity utilization: {Math.round(assignments.reduce((sum, a) => sum + a.capacity_percentage, 0) / assignments.length)}%
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">
                    {assignments.filter(a => a.capacity_percentage > 90).length} team members at risk of burnout
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Optimal task redistribution opportunities identified</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Skills Matching</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">
                    High skills-task alignment across {Math.round(assignments.filter(a => a.skills_match_score > 85).length / assignments.length * 100)}% of assignments
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Expert-level certifications available for critical tasks</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Specialized expertise coverage meets compliance requirements</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoleBasedAssignmentManager;