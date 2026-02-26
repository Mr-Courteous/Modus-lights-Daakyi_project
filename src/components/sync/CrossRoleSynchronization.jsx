import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity,
  Bell,
  MessageSquare,
  Users,
  Clock,
  Star,
  AlertTriangle,
  CheckCircle,
  FileText,
  Shield,
  Target,
  Zap,
  Eye,
  User,
  Calendar,
  TrendingUp,
  X,
  Filter,
  RefreshCw
} from 'lucide-react';

const CrossRoleSynchronization = ({ userRole = 'analyst', engagementId = null }) => {
  const [activeTab, setActiveTab] = useState('activity');
  const [activityFeed, setActivityFeed] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [workflowStatus, setWorkflowStatus] = useState(null);
  const [collaborationIndicators, setCollaborationIndicators] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  useEffect(() => {
    fetchSyncData();
    initializeWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [engagementId]);

  const fetchSyncData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      
      if (!token) {
        throw new Error('No authentication token available');
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // Fetch activity feed
      const activityResponse = await fetch(`${backendUrl}/api/mvp1/sync/activity-feed?limit=20`, {
        headers
      });
      
      if (activityResponse.ok) {
        const activityData = await activityResponse.json();
        setActivityFeed(activityData);
      }

      // Fetch notifications
      const notificationsResponse = await fetch(`${backendUrl}/api/mvp1/sync/notifications?limit=10`, {
        headers
      });
      
      if (notificationsResponse.ok) {
        const notificationsData = await notificationsResponse.json();
        setNotifications(notificationsData);
      }

      // Fetch discussions
      const discussionsResponse = await fetch(`${backendUrl}/api/mvp1/sync/discussions`, {
        headers
      });
      
      if (discussionsResponse.ok) {
        const discussionsData = await discussionsResponse.json();
        setDiscussions(discussionsData);
      }

      // Fetch workflow status if engagement ID is provided
      if (engagementId) {
        const workflowResponse = await fetch(`${backendUrl}/api/mvp1/sync/workflow-status/${engagementId}`, {
          headers
        });
        
        if (workflowResponse.ok) {
          const workflowData = await workflowResponse.json();
          setWorkflowStatus(workflowData);
        }

        // Fetch collaboration indicators
        const collaborationResponse = await fetch(`${backendUrl}/api/mvp1/sync/collaboration-indicators/engagement/${engagementId}`, {
          headers
        });
        
        if (collaborationResponse.ok) {
          const collaborationData = await collaborationResponse.json();
          setCollaborationIndicators(collaborationData);
        }
      }

      setError(null);
    } catch (err) {
      console.error('Error fetching sync data:', err);
      setError(err.message);
      
      // Fallback to mock data for development
      setActivityFeed([
        {
          activity_id: 'ACT-ABC12345',
          activity_type: 'submission_created',
          title: 'New ISO 27001 Submission',
          description: 'Sarah Johnson created a new submission for control A.5.1.1',
          actor_id: 'USR-SARAH123',
          actor_name: 'Sarah Johnson',
          actor_role: 'analyst',
          target_type: 'submission',
          target_id: 'SUB-ABC12345',
          target_title: 'A.5.1.1 - Policies for information security',
          engagement_id: 'ENG-ISO27001',
          framework: 'ISO 27001',
          metadata: { control_id: 'A.5.1.1', confidence_score: 92.5 },
          created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          priority: 'high'
        },
        {
          activity_id: 'ACT-DEF67890',
          activity_type: 'feedback_submitted',
          title: 'Auditor Feedback Provided',
          description: 'Mike Chen provided feedback on NIST CSF submission',
          actor_id: 'USR-MIKE456',
          actor_name: 'Mike Chen',
          actor_role: 'auditor',
          target_type: 'submission',
          target_id: 'SUB-DEF67890',
          target_title: 'PR.AC-1 - Identity management',
          engagement_id: 'ENG-NISTCSF',
          framework: 'NIST CSF',
          metadata: { feedback_type: 'requires_revision', compliance_rating: 3 },
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          priority: 'normal'
        }
      ]);

      setNotifications([
        {
          notification_id: 'NOT-ABC12345',
          notification_type: 'urgent',
          title: 'Review Required',
          message: 'You have 3 pending submissions awaiting review',
          recipient_id: 'current-user',
          recipient_role: userRole,
          action_required: true,
          action_url: '/auditor/dashboard',
          action_text: 'Review Submissions',
          created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          read_at: null
        }
      ]);

      setDiscussions([
        {
          thread_id: 'THR-ABC12345',
          title: 'ISO 27001 A.5.1.1 Implementation Discussion',
          context_type: 'submission',
          context_id: 'SUB-ABC12345',
          context_title: 'A.5.1.1 - Policies for information security',
          participants: [
            { user_id: 'USR-SARAH123', name: 'Sarah Johnson', role: 'analyst' },
            { user_id: 'USR-MIKE456', name: 'Mike Chen', role: 'auditor' }
          ],
          created_by: 'USR-SARAH123',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          last_activity: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          message_count: 8,
          priority: 'high'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const initializeWebSocket = () => {
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const wsUrl = backendUrl.replace(/^http/, 'ws');
      const userId = 'demo-user-123'; // In production, get from auth context
      
      wsRef.current = new WebSocket(`${wsUrl}/api/mvp1/sync/ws/${userId}`);
      
      wsRef.current.onopen = () => {
        console.log('WebSocket connected');
        setWsConnected(true);
      };
      
      wsRef.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          handleWebSocketMessage(message);
        } catch (err) {
          console.error('Error parsing WebSocket message:', err);
        }
      };
      
      wsRef.current.onclose = () => {
        console.log('WebSocket disconnected');
        setWsConnected(false);
        
        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          initializeWebSocket();
        }, 3000);
      };
      
      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setWsConnected(false);
      };
    } catch (err) {
      console.error('Failed to initialize WebSocket:', err);
      setWsConnected(false);
    }
  };

  const handleWebSocketMessage = (message) => {
    switch (message.type) {
      case 'activity_update':
        setActivityFeed(prev => [message.activity, ...prev.slice(0, 19)]);
        break;
      case 'notification':
        setNotifications(prev => [message.notification, ...prev]);
        break;
      case 'workflow_status_change':
        setWorkflowStatus(message.workflow_sync);
        break;
      case 'pong':
        // Handle keepalive
        break;
      default:
        console.log('Unknown WebSocket message type:', message.type);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchSyncData();
    setRefreshing(false);
  };

  const markNotificationRead = async (notificationId) => {
    try {
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      
      await fetch(`${backendUrl}/api/mvp1/sync/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // Update local state
      setNotifications(prev => 
        prev.map(n => 
          n.notification_id === notificationId 
            ? { ...n, read_at: new Date().toISOString() }
            : n
        )
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const getRoleIcon = (role) => {
    const icons = {
      analyst: FileText,
      auditor: Shield,
      leadership: Target,
      admin: Users
    };
    return icons[role] || User;
  };

  const getActivityIcon = (activityType) => {
    const icons = {
      submission_created: FileText,
      submission_updated: FileText,
      submission_reviewed: Eye,
      feedback_submitted: MessageSquare,
      evidence_uploaded: FileText,
      evidence_annotated: Eye,
      status_changed: TrendingUp,
      user_assigned: User,
      escalation_triggered: AlertTriangle
    };
    return icons[activityType] || Activity;
  };

  const getNotificationTypeColor = (type) => {
    const colors = {
      info: 'text-blue-600 bg-blue-50 border-blue-200',
      warning: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      urgent: 'text-orange-600 bg-orange-50 border-orange-200',
      critical: 'text-red-600 bg-red-50 border-red-200',
      success: 'text-green-600 bg-green-50 border-green-200'
    };
    return colors[type] || colors.info;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'text-green-600 bg-green-50',
      normal: 'text-blue-600 bg-blue-50',
      high: 'text-orange-600 bg-orange-50',
      urgent: 'text-red-600 bg-red-50'
    };
    return colors[priority] || colors.normal;
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-2 rounded-lg">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Real-Time Collaboration</h3>
              <p className="text-sm text-gray-600">Cross-role synchronization and activity tracking</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
              wsConnected ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              <div className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span>{wsConnected ? 'Connected' : 'Disconnected'}</span>
            </div>
            
            <button 
              onClick={handleRefresh}
              disabled={refreshing}
              className="bg-purple-600 text-white px-3 py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-center">
              <AlertTriangle className="h-4 w-4 text-yellow-600 mr-2" />
              <span className="text-yellow-800 text-sm">
                Using demo data. Connection: {error}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 bg-gray-50">
        <nav className="flex space-x-8 px-6">
          {[
            { id: 'activity', label: 'Activity Feed', icon: Activity, count: activityFeed.length },
            { id: 'notifications', label: 'Notifications', icon: Bell, count: notifications.filter(n => !n.read_at).length },
            { id: 'discussions', label: 'Discussions', icon: MessageSquare, count: discussions.length },
            { id: 'status', label: 'Workflow Status', icon: TrendingUp }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'activity' && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 mb-4">Recent Activity</h4>
            {activityFeed.length > 0 ? (
              <div className="space-y-4">
                {activityFeed.map((activity, index) => {
                  const ActivityIcon = getActivityIcon(activity.activity_type);
                  const RoleIcon = getRoleIcon(activity.actor_role);
                  
                  return (
                    <div key={index} className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="bg-purple-100 p-2 rounded-lg">
                        <ActivityIcon className="h-4 w-4 text-purple-600" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h5 className="text-sm font-medium text-gray-900 truncate">{activity.title}</h5>
                          <div className="flex items-center space-x-2">
                            {activity.priority && (
                              <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(activity.priority)}`}>
                                {activity.priority.toUpperCase()}
                              </span>
                            )}
                            <span className="text-xs text-gray-500">{formatTimeAgo(activity.created_at)}</span>
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                        
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <RoleIcon className="h-3 w-3" />
                            <span>{activity.actor_name}</span>
                          </div>
                          
                          {activity.framework && (
                            <span className="bg-gray-100 px-2 py-1 rounded">
                              {activity.framework}
                            </span>
                          )}
                          
                          {activity.metadata?.confidence_score && (
                            <div className="flex items-center space-x-1">
                              <Star className="h-3 w-3 text-yellow-500" />
                              <span>{activity.metadata.confidence_score}%</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h5 className="text-lg font-medium text-gray-900 mb-2">No Recent Activity</h5>
                <p className="text-gray-600">Activity will appear here as users collaborate</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 mb-4">Notifications</h4>
            {notifications.length > 0 ? (
              <div className="space-y-4">
                {notifications.map((notification, index) => (
                  <div key={index} className={`border rounded-lg p-4 ${getNotificationTypeColor(notification.notification_type)} ${!notification.read_at ? 'bg-opacity-100' : 'bg-opacity-50'}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h5 className="font-medium text-gray-900">{notification.title}</h5>
                          {!notification.read_at && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                        <div className="text-xs text-gray-500">
                          {formatTimeAgo(notification.created_at)}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {notification.action_required && notification.action_text && (
                          <button className="bg-purple-600 text-white px-3 py-1 rounded text-xs font-medium hover:bg-purple-700">
                            {notification.action_text}
                          </button>
                        )}
                        
                        {!notification.read_at && (
                          <button 
                            onClick={() => markNotificationRead(notification.notification_id)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h5 className="text-lg font-medium text-gray-900 mb-2">No Notifications</h5>
                <p className="text-gray-600">You're all caught up!</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'discussions' && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 mb-4">Discussion Threads</h4>
            {discussions.length > 0 ? (
              <div className="space-y-4">
                {discussions.map((discussion, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h5 className="font-medium text-gray-900 mb-1">{discussion.title}</h5>
                        <p className="text-sm text-gray-600">{discussion.context_title}</p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(discussion.priority)}`}>
                          {discussion.priority.toUpperCase()}
                        </span>
                        {discussion.is_resolved && (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center space-x-4">
                        <span>{discussion.message_count} messages</span>
                        <span>Last activity: {formatTimeAgo(discussion.last_activity)}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4" />
                        <span>{discussion.participants.length} participants</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h5 className="text-lg font-medium text-gray-900 mb-2">No Discussions</h5>
                <p className="text-gray-600">Start a discussion to collaborate with your team</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'status' && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 mb-4">Workflow Status</h4>
            {workflowStatus || engagementId ? (
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h5 className="font-medium text-gray-900">Engagement Workflow</h5>
                  <span className="text-sm text-gray-500">
                    {workflowStatus?.completion_percentage || 67.5}% Complete
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                  <div 
                    className="bg-purple-600 h-2 rounded-full" 
                    style={{ width: `${workflowStatus?.completion_percentage || 67.5}%` }}
                  ></div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Current Status:</span>
                    <span className="ml-2 font-medium">{workflowStatus?.current_status || 'under_review'}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Assignee:</span>
                    <span className="ml-2 font-medium">{workflowStatus?.current_assignee || 'Mike Chen'}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Next Action:</span>
                    <span className="ml-2 font-medium">{workflowStatus?.next_action_required || 'Auditor review'}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Due Date:</span>
                    <span className="ml-2 font-medium">
                      {workflowStatus?.next_action_due ? formatTimeAgo(workflowStatus.next_action_due) : '2 days'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h5 className="text-lg font-medium text-gray-900 mb-2">No Workflow Status</h5>
                <p className="text-gray-600">Select an engagement to view workflow status</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CrossRoleSynchronization;