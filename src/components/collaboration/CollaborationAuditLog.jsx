import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Input } from '../ui/input';
import { 
  FileText, 
  MessageCircle, 
  Edit3, 
  Trash2, 
  UserPlus, 
  AtSign, 
  Clock,
  Filter,
  Download,
  Search,
  Calendar,
  User,
  Shield,
  Eye,
  CheckCircle,
  AlertTriangle,
  Settings
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/use-toast';

const CollaborationAuditLog = ({ 
  entityType = null, // null for all, or 'assessment', 'remediation', 'evidence'
  entityId = null,
  showFilters = true,
  maxHeight = 'max-h-96'
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [auditLogs, setAuditLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [dateRange, setDateRange] = useState('7d'); // '24h', '7d', '30d', 'all'

  useEffect(() => {
    loadAuditLogs();
  }, [entityType, entityId]);

  useEffect(() => {
    filterLogs();
  }, [auditLogs, searchQuery, actionFilter, userFilter, dateRange]);

  const loadAuditLogs = async () => {
    setLoading(true);
    
    // Mock audit log data - in real implementation, this would fetch from backend
    const mockAuditLogs = [
      {
        id: 'audit-1',
        action: 'comment_created',
        description: 'Added a comment to task discussion',
        user: {
          id: '2',
          name: 'Sarah Johnson',
          email: 'sarah.johnson@company.com',
          role: 'user',
          avatar: null
        },
        entityType: 'remediation',
        entityId: 'REM-001',
        entityTitle: 'Enhance Governance Policy Implementation',
        timestamp: '2025-01-26T14:30:00Z',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        details: {
          commentId: 'comment-1',
          content: 'The governance policy implementation looks comprehensive...',
          mentions: []
        }
      },
      {
        id: 'audit-2',
        action: 'comment_reply',
        description: 'Replied to a comment with user mention',
        user: {
          id: '1',
          name: 'John Smith',
          email: 'john.smith@company.com',
          role: 'admin',
          avatar: null
        },
        entityType: 'remediation',
        entityId: 'REM-001',
        entityTitle: 'Enhance Governance Policy Implementation',
        timestamp: '2025-01-26T14:15:00Z',
        ipAddress: '192.168.1.105',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        details: {
          commentId: 'comment-1-reply-1',
          parentCommentId: 'comment-1',
          mentions: [{ id: '2', name: 'Sarah Johnson' }]
        }
      },
      {
        id: 'audit-3',
        action: 'task_status_changed',
        description: 'Changed task status from In Progress to Completed',
        user: {
          id: '4',
          name: 'Lisa Davis',
          email: 'lisa.davis@company.com',
          role: 'admin',
          avatar: null
        },
        entityType: 'remediation',
        entityId: 'REM-003',
        entityTitle: 'Incident Response Process Documentation',
        timestamp: '2025-01-26T10:45:00Z',
        ipAddress: '192.168.1.110',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        details: {
          oldStatus: 'in-progress',
          newStatus: 'completed',
          reason: 'All implementation steps completed and validated'
        }
      },
      {
        id: 'audit-4',
        action: 'user_mentioned',
        description: 'Mentioned user in comment discussion',
        user: {
          id: '4',
          name: 'Lisa Davis',
          email: 'lisa.davis@company.com',
          role: 'admin',
          avatar: null
        },
        entityType: 'remediation',
        entityId: 'REM-002',
        entityTitle: 'Access Control Monitoring Enhancement',
        timestamp: '2025-01-26T09:45:00Z',
        ipAddress: '192.168.1.110',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        details: {
          commentId: 'comment-2',
          mentionedUsers: [{ id: '3', name: 'Mike Chen' }]
        }
      },
      {
        id: 'audit-5',
        action: 'comment_edited',
        description: 'Edited a comment in task discussion',
        user: {
          id: '2',
          name: 'Sarah Johnson',
          email: 'sarah.johnson@company.com',
          role: 'user',
          avatar: null
        },
        entityType: 'assessment',
        entityId: 'assess-456',
        entityTitle: 'Q4 2025 NIST CSF Assessment',
        timestamp: '2025-01-25T16:20:00Z',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        details: {
          commentId: 'comment-5',
          originalContent: 'I think this control needs more attention',
          newContent: 'I think this control needs more attention, especially the implementation timeline'
        }
      },
      {
        id: 'audit-6',
        action: 'notification_read',
        description: 'Marked notification as read',
        user: {
          id: '3',
          name: 'Mike Chen',
          email: 'mike.chen@company.com',
          role: 'user',
          avatar: null
        },
        entityType: 'notification',
        entityId: 'notif-1',
        entityTitle: 'Mention notification',
        timestamp: '2025-01-25T14:30:00Z',
        ipAddress: '192.168.1.115',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        details: {
          notificationId: 'notif-1',
          notificationType: 'mention'
        }
      },
      {
        id: 'audit-7',
        action: 'comment_deleted',
        description: 'Deleted a comment from discussion',
        user: {
          id: '1',
          name: 'John Smith',
          email: 'john.smith@company.com',
          role: 'admin',
          avatar: null
        },
        entityType: 'evidence',
        entityId: 'ev-123',
        entityTitle: 'Cybersecurity Policy Document Analysis',
        timestamp: '2025-01-25T12:15:00Z',
        ipAddress: '192.168.1.105',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        details: {
          commentId: 'comment-deleted-1',
          reason: 'Inappropriate content removed by administrator'
        }
      }
    ];

    // Filter by entity if specified
    let logs = mockAuditLogs;
    if (entityType && entityId) {
      logs = mockAuditLogs.filter(log => 
        log.entityType === entityType && log.entityId === entityId
      );
    } else if (entityType) {
      logs = mockAuditLogs.filter(log => log.entityType === entityType);
    }

    setAuditLogs(logs);
    setLoading(false);
  };

  const filterLogs = () => {
    let filtered = auditLogs;

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(log => 
        log.description.toLowerCase().includes(query) ||
        log.user.name.toLowerCase().includes(query) ||
        log.entityTitle.toLowerCase().includes(query) ||
        log.action.toLowerCase().includes(query)
      );
    }

    // Action filter
    if (actionFilter !== 'all') {
      filtered = filtered.filter(log => {
        switch (actionFilter) {
          case 'comments':
            return ['comment_created', 'comment_reply', 'comment_edited', 'comment_deleted'].includes(log.action);
          case 'mentions':
            return ['user_mentioned'].includes(log.action) || 
                   (log.details?.mentions && log.details.mentions.length > 0);
          case 'status':
            return log.action.includes('status_changed');
          case 'notifications':
            return log.action.includes('notification');
          default:
            return log.action === actionFilter;
        }
      });
    }

    // User filter
    if (userFilter !== 'all') {
      filtered = filtered.filter(log => log.user.id === userFilter);
    }

    // Date range filter
    if (dateRange !== 'all') {
      const now = new Date();
      const cutoffTime = new Date();
      
      switch (dateRange) {
        case '24h':
          cutoffTime.setHours(now.getHours() - 24);
          break;
        case '7d':
          cutoffTime.setDate(now.getDate() - 7);
          break;
        case '30d':
          cutoffTime.setDate(now.getDate() - 30);
          break;
        default:
          break;
      }
      
      if (dateRange !== 'all') {
        filtered = filtered.filter(log => new Date(log.timestamp) >= cutoffTime);
      }
    }

    setFilteredLogs(filtered);
  };

  const exportAuditLog = async () => {
    try {
      // In real implementation, this would generate and download a report
      const exportData = filteredLogs.map(log => ({
        timestamp: log.timestamp,
        action: log.action,
        user: log.user.name,
        userEmail: log.user.email,
        userRole: log.user.role,
        entityType: log.entityType,
        entityId: log.entityId,
        entityTitle: log.entityTitle,
        description: log.description,
        ipAddress: log.ipAddress,
        details: JSON.stringify(log.details)
      }));

      console.log('Exporting audit log:', exportData);
      
      toast({
        title: "Audit log exported",
        description: `${filteredLogs.length} entries exported successfully`
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'comment_created':
      case 'comment_reply':
        return <MessageCircle className="h-4 w-4 text-blue-600" />;
      case 'comment_edited':
        return <Edit3 className="h-4 w-4 text-yellow-600" />;
      case 'comment_deleted':
        return <Trash2 className="h-4 w-4 text-red-600" />;
      case 'user_mentioned':
        return <AtSign className="h-4 w-4 text-green-600" />;
      case 'task_status_changed':
        return <CheckCircle className="h-4 w-4 text-purple-600" />;
      case 'notification_read':
        return <Eye className="h-4 w-4 text-gray-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatActionName = (action) => {
    return action
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString()
    };
  };

  const uniqueUsers = [...new Set(auditLogs.map(log => log.user.id))]
    .map(userId => auditLogs.find(log => log.user.id === userId).user);

  if (loading) {
    return (
      <Card className="bg-white border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-gray-400 animate-pulse" />
            <span className="text-gray-600">Loading audit log...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-900 flex items-center space-x-2">
            <FileText className="h-6 w-6 text-blue-600" aria-hidden="true" />
            <span>Collaboration Audit Log</span>
            <Badge variant="outline" className="text-xs">
              {filteredLogs.length} entries
            </Badge>
          </CardTitle>
          
          <Button
            onClick={exportAuditLog}
            variant="outline"
            size="sm"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Export audit log"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>

        {showFilters && (
          <div className="space-y-3 pt-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search audit log..."
                className="pl-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              />
            </div>

            {/* Filters */}
            <div className="flex items-center space-x-3 text-sm">
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-gray-600" aria-hidden="true" />
                <span className="text-gray-600">Filters:</span>
              </div>
              
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-32 h-8">
                  <SelectValue placeholder="Action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="comments">Comments</SelectItem>
                  <SelectItem value="mentions">Mentions</SelectItem>
                  <SelectItem value="status">Status Changes</SelectItem>
                  <SelectItem value="notifications">Notifications</SelectItem>
                </SelectContent>
              </Select>

              <Select value={userFilter} onValueChange={setUserFilter}>
                <SelectTrigger className="w-32 h-8">
                  <SelectValue placeholder="User" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  {uniqueUsers.map(user => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-28 h-8">
                  <SelectValue placeholder="Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24h">Last 24h</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="all">All time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent className="p-0">
        <div className={`${maxHeight} overflow-y-auto`}>
          {filteredLogs.length === 0 ? (
            <div className="p-6 text-center">
              <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <div className="text-sm text-gray-600">
                {searchQuery || actionFilter !== 'all' || userFilter !== 'all' || dateRange !== 'all'
                  ? 'No audit entries match your filters'
                  : 'No audit entries found'
                }
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredLogs.map((log) => {
                const timestamp = formatTimestamp(log.timestamp);
                
                return (
                  <div
                    key={log.id}
                    className="p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 pt-1">
                        {getActionIcon(log.action)}
                      </div>
                      
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-slate-900">
                                {formatActionName(log.action)}
                              </span>
                              <Badge variant="outline" className="text-xs">
                                {log.entityType}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2">
                              {log.description}
                            </p>
                            <div className="text-xs text-gray-500">
                              <span className="font-medium">{log.entityTitle}</span>
                              {log.entityId && (
                                <span className="ml-1">({log.entityId})</span>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right text-xs text-gray-500 ml-4">
                            <div>{timestamp.date}</div>
                            <div>{timestamp.time}</div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={log.user.avatar} alt={log.user.name} />
                              <AvatarFallback className="bg-gray-600 text-white text-xs">
                                {log.user.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div className="text-xs">
                              <div className="font-medium text-slate-900">{log.user.name}</div>
                              <div className="text-gray-500">{log.user.email}</div>
                            </div>
                            {log.user.role === 'admin' && (
                              <Badge className="bg-blue-600 text-white text-xs">
                                <Shield className="h-2 w-2 mr-1" />
                                Admin
                              </Badge>
                            )}
                          </div>
                          
                          <div className="text-xs text-gray-500 text-right">
                            <div>IP: {log.ipAddress}</div>
                            {log.details && Object.keys(log.details).length > 0 && (
                              <button 
                                className="text-blue-600 hover:text-blue-700 focus:outline-none focus-visible:ring-1 focus-visible:ring-blue-500"
                                onClick={() => console.log('Details:', log.details)}
                                aria-label="View audit log details"
                              >
                                View Details
                              </button>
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
      </CardContent>
    </Card>
  );
};

export default CollaborationAuditLog;