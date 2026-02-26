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
  MessageCircle, 
  Users, 
  Clock,
  Pin,
  Plus,
  ArrowRight
} from 'lucide-react';

const DiscussionsDropdown = () => {
  const [recentDiscussions, setRecentDiscussions] = useState([]);
  const [unreadCount, setUnreadCount] = useState(3);

  // Mock data for discussions (in production, this would come from API)
  useEffect(() => {
    setRecentDiscussions([
      {
        id: 1,
        title: 'ISO 27001 Evidence Review',
        participants: ['John D.', 'Sarah M.', 'Mike R.'],
        lastActivity: '2 min ago',
        unread: true,
        priority: 'high',
        type: 'evidence_review'
      },
      {
        id: 2,
        title: 'Q1 Audit Preparation',
        participants: ['Lisa K.', 'David P.'],
        lastActivity: '15 min ago',
        unread: true,
        priority: 'medium',
        type: 'audit_prep'
      },
      {
        id: 3,
        title: 'NIST CSF Gap Analysis',
        participants: ['Alex T.', 'Jennifer L.', 'Mark S.', 'Emma W.'],
        lastActivity: '1 hour ago',
        unread: false,
        priority: 'low',
        type: 'gap_analysis'
      },
      {
        id: 4,
        title: 'SOC 2 Documentation',
        participants: ['Robert C.', 'Amy L.'],
        lastActivity: '3 hours ago',
        unread: false,
        priority: 'medium',
        type: 'documentation'
      },
      {
        id: 5,
        title: 'Risk Assessment Updates',
        participants: ['Peter M.', 'Nancy H.', 'Tom B.'],
        lastActivity: 'Yesterday',
        unread: false,
        priority: 'high',
        type: 'risk_assessment'
      }
    ]);
  }, []);

  const getDiscussionIcon = (type) => {
    switch (type) {
      case 'evidence_review':
        return '📄';
      case 'audit_prep':
        return '🔍';
      case 'gap_analysis':
        return '📊';
      case 'documentation':
        return '📝';
      case 'risk_assessment':
        return '⚠️';
      default:
        return '💬';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'medium':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low':
        return 'text-green-600 bg-green-50 border-green-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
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
            aria-label={`Discussions ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
          >
            <MessageCircle className="h-4 w-4 text-gray-600" />
            {unreadCount > 0 && (
              <Badge 
                className="absolute -top-1 -right-1 h-4 w-4 p-0 bg-red-500 text-white text-xs border-white border-2 flex items-center justify-center rounded-full"
                style={{ minWidth: '16px' }}
              >
                {unreadCount}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent 
          className="w-80 bg-white/95 backdrop-blur-sm border border-gray-200/50 shadow-lg rounded-xl max-h-96 overflow-hidden" 
          align="end"
          forceMount
        >
          <DropdownMenuLabel className="text-gray-900 pb-2 px-4 pt-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MessageCircle className="h-4 w-4 text-purple-600" />
                <span className="font-semibold">Discussions</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 hover:bg-purple-100 rounded-full text-purple-600"
                aria-label="Start new discussion"
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </DropdownMenuLabel>
          
          <DropdownMenuSeparator className="bg-gray-200/50 mx-2" />
          
          {/* Quick Actions */}
          <div className="px-2 py-2 space-y-1">
            <DropdownMenuItem className="text-gray-700 hover:text-purple-700 hover:bg-purple-50/80 cursor-pointer rounded-lg mx-1">
              <Plus className="mr-2 h-3 w-3 text-purple-600" />
              <span className="text-sm">Start New Discussion</span>
            </DropdownMenuItem>
            
            <DropdownMenuItem className="text-gray-700 hover:text-purple-700 hover:bg-purple-50/80 cursor-pointer rounded-lg mx-1">
              <Users className="mr-2 h-3 w-3 text-purple-600" />
              <span className="text-sm">Browse All Discussions</span>
              <ArrowRight className="ml-auto h-3 w-3" />
            </DropdownMenuItem>
          </div>
          
          <DropdownMenuSeparator className="bg-gray-200/50 mx-2" />
          
          {/* Recent Discussions */}
          <div className="px-2 py-1">
            <div className="text-xs text-gray-500 px-2 py-1 font-medium">
              Recent Activity
            </div>
            
            <div className="max-h-64 overflow-y-auto space-y-1">
              {recentDiscussions.map((discussion) => (
                <DropdownMenuItem
                  key={discussion.id}
                  className="text-gray-700 hover:text-gray-900 hover:bg-gray-50/80 cursor-pointer rounded-lg mx-1 px-3 py-2 h-auto"
                >
                  <div className="flex items-start space-x-3 w-full">
                    <div className="text-lg mt-0.5 flex-shrink-0">
                      {getDiscussionIcon(discussion.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <p className={`text-sm font-medium truncate ${discussion.unread ? 'text-gray-900' : 'text-gray-700'}`}>
                          {discussion.title}
                          {discussion.unread && (
                            <span className="ml-1 h-1.5 w-1.5 bg-blue-500 rounded-full inline-block"></span>
                          )}
                        </p>
                        <Badge 
                          className={`text-xs px-1.5 py-0.5 ml-2 flex-shrink-0 ${getPriorityColor(discussion.priority)}`}
                        >
                          {discussion.priority}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between mt-1">
                        <div className="flex items-center space-x-1">
                          <Users className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-500 truncate">
                            {discussion.participants.slice(0, 2).join(', ')}
                            {discussion.participants.length > 2 && ` +${discussion.participants.length - 2}`}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-1 flex-shrink-0">
                          <Clock className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-500">{discussion.lastActivity}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </DropdownMenuItem>
              ))}
            </div>
          </div>
          
          <DropdownMenuSeparator className="bg-gray-200/50 mx-2" />
          
          {/* Footer Action */}
          <div className="px-2 py-2">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-center text-purple-600 hover:text-purple-700 hover:bg-purple-50/80 rounded-lg transition-colors duration-150"
            >
              View All Discussions
              <ArrowRight className="ml-2 h-3 w-3" />
            </Button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default DiscussionsDropdown;