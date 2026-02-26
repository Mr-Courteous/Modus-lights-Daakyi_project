import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Bell, 
  BellOff, 
  MessageCircle, 
  AtSign, 
  CheckCircle, 
  Clock, 
  X,
  Settings,
  Filter,
  MarkAsRead,
  Trash2,
  Eye,
  EyeOff,
  ArrowRight
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from '../ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/use-toast';
import { Link } from 'react-router-dom';

const NotificationCenter = ({ 
  isOpen = false, 
  onClose = () => {}, 
  showAsDropdown = true 
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'mentions', 'comments'
  const [notificationSettings, setNotificationSettings] = useState({
    mentions: true,
    comments: true,
    statusChanges: true,
    emailNotifications: false,
    pushNotifications: true
  });

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    filterNotifications();
  }, [notifications, filter]);

  const loadNotifications = async () => {
    setLoading(true);
    
    // Mock notification data - in real implementation, this would fetch from backend
    const mockNotifications = [
      {
        id: 'notif-1',
        type: 'mention',
        title: 'You were mentioned in a comment',
        message: 'Sarah Johnson mentioned you in "Governance Policy Implementation"',
        entityType: 'remediation',
        entityId: 'REM-001',
        entityTitle: 'Enhance Governance Policy Implementation',
        from: {
          id: '2',
          name: 'Sarah Johnson',
          email: 'sarah.johnson@company.com',
          avatar: null
        },
        createdAt: '2025-01-26T14:30:00Z',
        isRead: false,
        actionUrl: '/remediation/REM-001#comment-1'
      },
      {
        id: 'notif-2',
        type: 'comment',
        title: 'New comment on your task',
        message: 'Mike Chen added a comment to "Access Control Monitoring Enhancement"',
        entityType: 'remediation',
        entityId: 'REM-002',
        entityTitle: 'Access Control Monitoring Enhancement',
        from: {
          id: '3',
          name: 'Mike Chen',
          email: 'mike.chen@company.com',
          avatar: null
        },
        createdAt: '2025-01-26T12:15:00Z',
        isRead: false,
        actionUrl: '/remediation/REM-002#comment-2'
      },
      {
        id: 'notif-3',
        type: 'status_change',
        title: 'Task status updated',
        message: 'Lisa Davis changed status of "Incident Response Process Documentation" to Completed',
        entityType: 'remediation',
        entityId: 'REM-003',
        entityTitle: 'Incident Response Process Documentation',
        from: {
          id: '4',
          name: 'Lisa Davis',
          email: 'lisa.davis@company.com',
          role: 'admin',
          avatar: null
        },
        createdAt: '2025-01-26T10:45:00Z',
        isRead: true,
        actionUrl: '/remediation/REM-003'
      },
      {
        id: 'notif-4',
        type: 'mention',
        title: 'You were mentioned in AI analysis',
        message: 'John Smith mentioned you in Advanced AI Analysis discussion',
        entityType: 'evidence',
        entityId: 'ev-123',
        entityTitle: 'Cybersecurity Policy Document Analysis',
        from: {
          id: '1',
          name: 'John Smith',
          email: 'john.smith@company.com',
          role: 'admin',
          avatar: null
        },
        createdAt: '2025-01-25T16:20:00Z',
        isRead: true,
        actionUrl: '/ai/analysis/ev-123#comment-thread'
      },
      {
        id: 'notif-5',
        type: 'comment',
        title: 'New reply to your comment',
        message: 'Sarah Johnson replied to your comment in "Q4 2025 NIST CSF Assessment"',
        entityType: 'assessment',
        entityId: 'assess-456',
        entityTitle: 'Q4 2025 NIST CSF Assessment',
        from: {
          id: '2',
          name: 'Sarah Johnson',
          email: 'sarah.johnson@company.com',
          avatar: null
        },
        createdAt: '2025-01-25T14:10:00Z',
        isRead: true,
        actionUrl: '/assessments/assess-456#comment-reply-1'
      }
    ];

    setNotifications(mockNotifications);
    setLoading(false);
  };

  const filterNotifications = () => {
    let filtered = notifications;
    
    switch (filter) {
      case 'unread':
        filtered = notifications.filter(n => !n.isRead);
        break;
      case 'mentions':
        filtered = notifications.filter(n => n.type === 'mention');
        break;
      case 'comments':
        filtered = notifications.filter(n => n.type === 'comment');
        break;
      case 'status':
        filtered = notifications.filter(n => n.type === 'status_change');
        break;
      default:
        filtered = notifications;
    }
    
    setFilteredNotifications(filtered);
  };

  const markAsRead = async (notificationId) => {
    try {
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId 
            ? { ...notif, isRead: true }
            : notif
        )
      );

      // Log audit event
      logAuditEvent('notification_read', { notificationId });
    } catch (error) {
      toast({
        title: "Failed to mark as read",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const markAllAsRead = async () => {
    try {
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, isRead: true }))
      );

      toast({
        title: "All notifications marked as read",
        description: `${notifications.filter(n => !n.isRead).length} notifications updated`
      });

      // Log audit event
      logAuditEvent('notifications_mark_all_read', { 
        count: notifications.filter(n => !n.isRead).length 
      });
    } catch (error) {
      toast({
        title: "Failed to mark all as read",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      setNotifications(prev => 
        prev.filter(notif => notif.id !== notificationId)
      );

      toast({
        title: "Notification deleted",
        description: "The notification has been removed"
      });

      // Log audit event
      logAuditEvent('notification_deleted', { notificationId });
    } catch (error) {
      toast({
        title: "Failed to delete notification",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const updateNotificationSettings = async (newSettings) => {
    try {
      setNotificationSettings(newSettings);
      
      toast({
        title: "Notification settings updated",
        description: "Your preferences have been saved"
      });

      // Log audit event
      logAuditEvent('notification_settings_updated', { settings: newSettings });
    } catch (error) {
      toast({
        title: "Failed to update settings",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const logAuditEvent = (action, data) => {
    // In real implementation, this would send to audit logging service
    console.log('Audit Log:', {
      action,
      timestamp: new Date().toISOString(),
      user: { id: user.id, name: user.name, email: user.email },
      ...data
    });
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'mention':
        return <AtSign className="h-4 w-4 text-blue-600" />;
      case 'comment':
        return <MessageCircle className="h-4 w-4 text-green-600" />;
      case 'status_change':
        return <CheckCircle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Bell className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatTimeStamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 168) { // 7 days
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const NotificationContent = () => (
    <Card className="bg-white border border-gray-200 w-full max-w-md">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-900 flex items-center space-x-2">
            <Bell className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <span>Notifications</span>
            {unreadCount > 0 && (
              <Badge className="bg-red-600 text-white text-xs">
                {unreadCount}
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center space-x-1">
            {/* Settings Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label="Notification settings"
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>Notification Settings</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem
                  checked={notificationSettings.mentions}
                  onCheckedChange={(checked) => 
                    updateNotificationSettings({...notificationSettings, mentions: checked})
                  }
                >
                  Mentions
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={notificationSettings.comments}
                  onCheckedChange={(checked) => 
                    updateNotificationSettings({...notificationSettings, comments: checked})
                  }
                >
                  Comments & Replies
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={notificationSettings.statusChanges}
                  onCheckedChange={(checked) => 
                    updateNotificationSettings({...notificationSettings, statusChanges: checked})
                  }
                >
                  Status Changes
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem
                  checked={notificationSettings.emailNotifications}
                  onCheckedChange={(checked) => 
                    updateNotificationSettings({...notificationSettings, emailNotifications: checked})
                  }
                >
                  Email Notifications
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={notificationSettings.pushNotifications}
                  onCheckedChange={(checked) => 
                    updateNotificationSettings({...notificationSettings, pushNotifications: checked})
                  }
                >
                  Push Notifications
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {showAsDropdown && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Close notifications"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        
        {/* Filter and Actions */}
        <div className="flex items-center justify-between pt-2">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-32 h-8">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All ({notifications.length})</SelectItem>
              <SelectItem value="unread">Unread ({unreadCount})</SelectItem>
              <SelectItem value="mentions">Mentions</SelectItem>
              <SelectItem value="comments">Comments</SelectItem>
              <SelectItem value="status">Status</SelectItem>
            </SelectContent>
          </Select>
          
          {unreadCount > 0 && (
            <Button 
              onClick={markAllAsRead}
              variant="ghost" 
              size="sm"
              className="text-xs text-blue-600 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Mark all read
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-0 max-h-96 overflow-y-auto">
        {loading ? (
          <div className="p-6 text-center">
            <Bell className="h-8 w-8 text-gray-400 animate-pulse mx-auto mb-2" />
            <div className="text-sm text-gray-600">Loading notifications...</div>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="p-6 text-center">
            <Bell className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <div className="text-sm text-gray-600">
              {filter === 'all' ? 'No notifications yet' : `No ${filter} notifications`}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                  !notification.isRead ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
                }`}
              >
                <div className="flex items-start space-x-3">
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarImage src={notification.from.avatar} alt={notification.from.name} />
                    <AvatarFallback className="bg-gray-600 text-white text-xs">
                      {notification.from.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center space-x-2">
                      {getNotificationIcon(notification.type)}
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {notification.title}
                      </span>
                      {!notification.isRead && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0" aria-label="Unread notification" />
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {notification.message}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>{formatTimeStamp(notification.createdAt)}</span>
                        <Badge variant="outline" className="text-xs">
                          {notification.entityType}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        {notification.actionUrl && (
                          <Link to={notification.actionUrl}>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => !notification.isRead && markAsRead(notification.id)}
                              className="h-6 px-2 text-xs text-blue-600 hover:text-blue-700 focus:outline-none focus-visible:ring-1 focus-visible:ring-blue-500"
                              aria-label={`View ${notification.entityTitle}`}
                            >
                              View
                              <ArrowRight className="h-3 w-3 ml-1" />
                            </Button>
                          </Link>
                        )}
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="h-6 w-6 p-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-blue-500"
                              aria-label="Notification actions"
                            >
                              <MoreVertical className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {!notification.isRead ? (
                              <DropdownMenuItem onClick={() => markAsRead(notification.id)}>
                                <Eye className="mr-2 h-3 w-3" />
                                Mark as read
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => markAsRead(notification.id)}>
                                <EyeOff className="mr-2 h-3 w-3" />
                                Mark as unread
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem 
                              onClick={() => deleteNotification(notification.id)}
                              className="text-red-600 focus:text-red-600"
                            >
                              <Trash2 className="mr-2 h-3 w-3" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (showAsDropdown) {
    return (
      <div className="absolute top-full right-0 mt-2 z-50 shadow-lg rounded-lg">
        <NotificationContent />
      </div>
    );
  }

  return <NotificationContent />;
};

// Notification Bell Button Component
export const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3); // This would come from context/state management

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative h-10 w-10 rounded-full hover:bg-gray-100 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
      >
        <Bell className="h-5 w-5 text-gray-700" />
        {unreadCount > 0 && (
          <div className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {unreadCount > 9 ? '9+' : unreadCount}
          </div>
        )}
      </Button>
      
      {isOpen && (
        <NotificationCenter
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          showAsDropdown={true}
        />
      )}
    </div>
  );
};

export default NotificationCenter;