import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { 
  Bell, 
  BellRing,
  CheckCircle,
  AlertTriangle,
  Info,
  Clock,
  X,
  Settings,
  MoreHorizontal,
  ArrowRight
} from 'lucide-react';

const NotificationsPanel = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(5);

  // Mock data for notifications (in production, this would come from API)
  useEffect(() => {
    setNotifications([
      {
        id: 1,
        type: 'audit_alert',
        title: 'ISO 27001 Audit Due',
        message: 'Your ISO 27001 audit is scheduled for next week. Please ensure all evidence is uploaded.',
        timestamp: '5 min ago',
        read: false,
        priority: 'high',
        actionable: true,
        icon: AlertTriangle,
        iconColor: 'text-red-500'
      },
      {
        id: 2,
        type: 'approval_request',
        title: 'Evidence Review Required',
        message: 'Sarah Martinez has submitted evidence for SOC 2 control SC-7.1 that requires your review.',
        timestamp: '12 min ago',
        read: false,
        priority: 'medium',
        actionable: true,
        icon: CheckCircle,
        iconColor: 'text-blue-500'
      },
      {
        id: 3,
        type: 'system_update',
        title: 'Platform Update Available',
        message: 'New AI-powered gap analysis features are now available. Update recommended.',
        timestamp: '1 hour ago',
        read: false,
        priority: 'low',
        actionable: false,
        icon: Info,
        iconColor: 'text-purple-500'
      },
      {
        id: 4,
        type: 'task_reminder',
        title: 'Task Due Tomorrow',
        message: 'Complete NIST CSF current state assessment for network security controls.',
        timestamp: '2 hours ago',
        read: true,
        priority: 'medium',
        actionable: true,
        icon: Clock,
        iconColor: 'text-orange-500'
      },
      {
        id: 5,
        type: 'collaboration',
        title: 'Discussion Update',
        message: 'New comments in "Q1 Audit Preparation" discussion thread.',
        timestamp: '3 hours ago',
        read: false,
        priority: 'low',
        actionable: false,
        icon: Info,
        iconColor: 'text-green-500'
      },
      {
        id: 6,
        type: 'approval_complete',
        title: 'Evidence Approved',
        message: 'Your access control policy evidence has been approved by the audit team.',
        timestamp: '5 hours ago',
        read: true,
        priority: 'low',
        actionable: false,
        icon: CheckCircle,
        iconColor: 'text-green-500'
      }
    ]);
  }, []);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-50 border-l-red-500';
      case 'medium':
        return 'bg-orange-50 border-l-orange-500';
      case 'low':
        return 'bg-blue-50 border-l-blue-500';
      default:
        return 'bg-gray-50 border-l-gray-500';
    }
  };

  const markAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
    setUnreadCount(0);
  };

  const dismissNotification = (notificationId) => {
    setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
    const notification = notifications.find(n => n.id === notificationId);
    if (notification && !notification.read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  return (
    <div className="relative">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="relative h-8 w-8 rounded-full hover:bg-gray-100/80 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1"
            aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
          >
            {unreadCount > 0 ? (
              <BellRing className="h-4 w-4 text-purple-600 animate-pulse" />
            ) : (
              <Bell className="h-4 w-4 text-gray-600" />
            )}
            {unreadCount > 0 && (
              <Badge 
                className="absolute -top-1 -right-1 h-4 w-4 p-0 bg-red-500 text-white text-xs border-white border-2 flex items-center justify-center rounded-full"
                style={{ minWidth: '16px' }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent 
          className="w-96 bg-white/95 backdrop-blur-sm border border-gray-200/50 shadow-lg rounded-xl max-h-[32rem] overflow-hidden" 
          align="end"
          forceMount
        >
          <DropdownMenuLabel className="text-gray-900 pb-2 px-4 pt-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bell className="h-4 w-4 text-purple-600" />
                <span className="font-semibold">Notifications</span>
                {unreadCount > 0 && (
                  <Badge className="bg-purple-100 text-purple-700 text-xs">
                    {unreadCount} new
                  </Badge>
                )}
              </div>
              <div className="flex items-center space-x-1">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs text-purple-600 hover:bg-purple-100 rounded"
                    onClick={markAllAsRead}
                  >
                    Mark all read
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 hover:bg-gray-100 rounded-full text-gray-500"
                  aria-label="Notification settings"
                >
                  <Settings className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </DropdownMenuLabel>
          
          <DropdownMenuSeparator className="bg-gray-200/50 mx-2" />
          
          {/* Notifications List */}
          <div className="px-2 py-1 max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="text-center py-8">
                <Bell className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No notifications</p>
              </div>
            ) : (
              <div className="space-y-1">
                {notifications.map((notification) => {
                  const IconComponent = notification.icon;
                  return (
                    <div
                      key={notification.id}
                      className={`relative rounded-lg border-l-4 p-3 ${getPriorityColor(notification.priority)} ${
                        notification.read ? 'opacity-70' : 'opacity-100'
                      } transition-opacity duration-150`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          <IconComponent className={`h-4 w-4 ${notification.iconColor} mt-0.5`} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <p className={`text-sm font-medium ${notification.read ? 'text-gray-600' : 'text-gray-900'}`}>
                              {notification.title}
                              {!notification.read && (
                                <span className="ml-1 h-1.5 w-1.5 bg-blue-500 rounded-full inline-block"></span>
                              )}
                            </p>
                            
                            <div className="flex items-center space-x-1 ml-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-5 w-5 p-0 hover:bg-gray-200/80 rounded-full text-gray-400 hover:text-gray-600"
                                onClick={() => dismissNotification(notification.id)}
                                aria-label="Dismiss notification"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                              
                              {notification.actionable && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 w-5 p-0 hover:bg-gray-200/80 rounded-full text-gray-400 hover:text-gray-600"
                                  aria-label="More options"
                                >
                                  <MoreHorizontal className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                          
                          <p className={`text-xs mt-1 ${notification.read ? 'text-gray-500' : 'text-gray-700'}`}>
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                              {notification.timestamp}
                            </span>
                            
                            <div className="flex items-center space-x-2">
                              {!notification.read && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 px-2 text-xs text-blue-600 hover:bg-blue-100 rounded"
                                  onClick={() => markAsRead(notification.id)}
                                >
                                  Mark read
                                </Button>
                              )}
                              
                              {notification.actionable && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 px-2 text-xs text-purple-600 hover:bg-purple-100 rounded"
                                >
                                  Take Action
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          <DropdownMenuSeparator className="bg-gray-200/50 mx-2" />
          
          {/* Footer Action */}
          <div className="px-2 py-2">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-center text-purple-600 hover:text-purple-700 hover:bg-purple-50/80 rounded-lg transition-colors duration-150"
            >
              View All Notifications
              <ArrowRight className="ml-2 h-3 w-3" />
            </Button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default NotificationsPanel;