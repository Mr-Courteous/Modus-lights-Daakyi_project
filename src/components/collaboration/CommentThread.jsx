import React, { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  MessageCircle, 
  Reply, 
  Edit3, 
  Trash2, 
  AtSign, 
  Bell, 
  Clock,
  Eye,
  MoreVertical,
  Send,
  X,
  Shield,
  User,
  AlertCircle
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/use-toast';
import CollaborationExportButton from './CollaborationExportButton';

const CommentThread = ({ 
  entityType = 'assessment', // 'assessment', 'remediation', 'evidence'
  entityId, 
  entityTitle,
  allowComments = true,
  showNotifications = true 
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingComment, setEditingComment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMentionSuggestions, setShowMentionSuggestions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef(null);

  // Mock team members for @mentions
  const teamMembers = [
    { id: '1', name: 'John Smith', email: 'john.smith@company.com', role: 'admin', avatar: null },
    { id: '2', name: 'Sarah Johnson', email: 'sarah.johnson@company.com', role: 'user', avatar: null },
    { id: '3', name: 'Mike Chen', email: 'mike.chen@company.com', role: 'user', avatar: null },
    { id: '4', name: 'Lisa Davis', email: 'lisa.davis@company.com', role: 'admin', avatar: null }
  ];

  useEffect(() => {
    loadComments();
  }, [entityId, entityType]);

  const loadComments = async () => {
    setLoading(true);
    
    // Mock comment data - in real implementation, this would fetch from backend
    const mockComments = [
      {
        id: 'comment-1',
        content: 'The governance policy implementation looks comprehensive. However, I think we need to clarify the quarterly review process mentioned in step 2.',
        author: {
          id: '2',
          name: 'Sarah Johnson',
          email: 'sarah.johnson@company.com',
          role: 'user',
          avatar: null
        },
        createdAt: '2025-01-25T10:30:00Z',
        updatedAt: '2025-01-25T10:30:00Z',
        parentId: null,
        mentions: [],
        isEdited: false,
        reactions: [
          { type: 'thumbs_up', count: 2, users: ['John Smith', 'Mike Chen'] }
        ],
        replies: [
          {
            id: 'comment-1-reply-1',
            content: '@sarah.johnson You\'re absolutely right. I\'ll update the implementation guidelines to include specific details about the quarterly review committee structure and meeting cadence.',
            author: {
              id: '1',
              name: 'John Smith',
              email: 'john.smith@company.com',
              role: 'admin',
              avatar: null
            },
            createdAt: '2025-01-25T14:15:00Z',
            updatedAt: '2025-01-25T14:15:00Z',
            parentId: 'comment-1',
            mentions: [{ id: '2', name: 'Sarah Johnson' }],
            isEdited: false,
            reactions: []
          }
        ]
      },
      {
        id: 'comment-2',
        content: 'Task priority has been updated to "high" based on the recent risk assessment findings. @mike.chen please review the updated timeline.',
        author: {
          id: '4',
          name: 'Lisa Davis',
          email: 'lisa.davis@company.com',
          role: 'admin',
          avatar: null
        },
        createdAt: '2025-01-26T09:45:00Z',
        updatedAt: '2025-01-26T09:45:00Z',
        parentId: null,
        mentions: [{ id: '3', name: 'Mike Chen' }],
        isEdited: false,
        reactions: [],
        replies: []
      }
    ];

    setComments(mockComments);
    setLoading(false);

    // Show notification if user was mentioned
    const userMentioned = mockComments.some(comment => 
      comment.mentions.some(mention => mention.name === user.name) ||
      comment.replies?.some(reply => 
        reply.mentions.some(mention => mention.name === user.name)
      )
    );

    if (userMentioned && showNotifications) {
      toast({
        title: "You were mentioned",
        description: `New mention in ${entityType}: ${entityTitle}`,
        duration: 5000
      });
    }
  };

  const handleCommentSubmit = async (content, parentId = null) => {
    if (!content.trim()) return;

    const mentions = extractMentions(content);
    
    const newCommentData = {
      id: `comment-${Date.now()}`,
      content: content.trim(),
      author: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      parentId,
      mentions,
      isEdited: false,
      reactions: [],
      replies: parentId ? undefined : []
    };

    try {
      // In real implementation, this would be an API call
      if (parentId) {
        // Add as reply
        setComments(prev => prev.map(comment => 
          comment.id === parentId 
            ? { ...comment, replies: [...(comment.replies || []), newCommentData] }
            : comment
        ));
      } else {
        // Add as top-level comment
        setComments(prev => [newCommentData, ...prev]);
      }

      // Clear form
      setNewComment('');
      setReplyingTo(null);

      // Show success notification
      toast({
        title: "Comment added",
        description: mentions.length > 0 
          ? `Comment posted with ${mentions.length} mention(s)`
          : "Your comment has been posted successfully"
      });

      // Log audit trail
      logAuditEvent('comment_created', {
        commentId: newCommentData.id,
        entityType,
        entityId,
        mentions: mentions.map(m => m.name)
      });

    } catch (error) {
      toast({
        title: "Failed to post comment",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const handleCommentEdit = async (commentId, newContent) => {
    const mentions = extractMentions(newContent);
    
    try {
      setComments(prev => prev.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            content: newContent,
            updatedAt: new Date().toISOString(),
            isEdited: true,
            mentions
          };
        }
        // Check replies
        if (comment.replies) {
          return {
            ...comment,
            replies: comment.replies.map(reply => 
              reply.id === commentId 
                ? { ...reply, content: newContent, updatedAt: new Date().toISOString(), isEdited: true, mentions }
                : reply
            )
          };
        }
        return comment;
      }));

      setEditingComment(null);
      
      toast({
        title: "Comment updated",
        description: "Your comment has been updated successfully"
      });

      // Log audit trail
      logAuditEvent('comment_edited', {
        commentId,
        entityType,
        entityId
      });

    } catch (error) {
      toast({
        title: "Failed to update comment",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const handleCommentDelete = async (commentId, parentId = null) => {
    try {
      if (parentId) {
        // Delete reply
        setComments(prev => prev.map(comment => 
          comment.id === parentId 
            ? { ...comment, replies: comment.replies.filter(reply => reply.id !== commentId) }
            : comment
        ));
      } else {
        // Delete top-level comment
        setComments(prev => prev.filter(comment => comment.id !== commentId));
      }

      toast({
        title: "Comment deleted",
        description: "The comment has been removed"
      });

      // Log audit trail
      logAuditEvent('comment_deleted', {
        commentId,
        entityType,
        entityId
      });

    } catch (error) {
      toast({
        title: "Failed to delete comment",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const extractMentions = (content) => {
    const mentions = [];
    const mentionRegex = /@(\w+(?:\.\w+)*)/g;
    let match;

    while ((match = mentionRegex.exec(content)) !== null) {
      const mentionEmail = match[1];
      const member = teamMembers.find(m => m.email.startsWith(mentionEmail));
      if (member && !mentions.some(m => m.id === member.id)) {
        mentions.push({ id: member.id, name: member.name });
      }
    }

    return mentions;
  };

  const handleTextareaChange = (e) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;
    
    setNewComment(value);
    setCursorPosition(cursorPos);

    // Check for @mention
    const textBeforeCursor = value.substring(0, cursorPos);
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/);
    
    if (mentionMatch) {
      setMentionQuery(mentionMatch[1]);
      setShowMentionSuggestions(true);
    } else {
      setShowMentionSuggestions(false);
      setMentionQuery('');
    }
  };

  const insertMention = (member) => {
    const textBeforeCursor = newComment.substring(0, cursorPosition);
    const textAfterCursor = newComment.substring(cursorPosition);
    
    // Replace the @query with @member.email
    const mentionText = textBeforeCursor.replace(/@\w*$/, `@${member.email.split('@')[0]} `);
    const newText = mentionText + textAfterCursor;
    
    setNewComment(newText);
    setShowMentionSuggestions(false);
    setMentionQuery('');
    
    // Focus textarea
    setTimeout(() => {
      if (textareaRef.current) {
        const newCursorPos = mentionText.length;
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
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

  const filteredMembers = teamMembers.filter(member => 
    member.name.toLowerCase().includes(mentionQuery.toLowerCase()) ||
    member.email.toLowerCase().includes(mentionQuery.toLowerCase())
  );

  const canEditComment = (comment) => {
    return comment.author.id === user.id || user.role === 'admin';
  };

  const canDeleteComment = (comment) => {
    return comment.author.id === user.id || user.role === 'admin';
  };

  const formatTimeStamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading) {
    return (
      <Card className="bg-white border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5 text-gray-400 animate-pulse" />
            <span className="text-gray-600">Loading comments...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Comment Thread Header */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MessageCircle className="h-6 w-6 text-blue-600" aria-hidden="true" />
              <span>Discussion Thread</span>
              <Badge variant="outline" className="text-xs">
                {comments.length + comments.reduce((acc, c) => acc + (c.replies?.length || 0), 0)} comments
              </Badge>
            </div>
            <div className="flex items-center space-x-2">
              <CollaborationExportButton
                entityType={entityType}
                entityId={entityId}
                entityTitle={entityTitle}
                variant="ghost"
                size="sm"
                showText={false}
                showIcon={true}
              />
              {showNotifications && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-gray-600 hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label="Notification settings"
                >
                  <Bell className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        
        {allowComments && (
          <CardContent className="space-y-4">
            {/* New Comment Form */}
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="bg-blue-600 text-white text-sm">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2 relative">
                  <Textarea
                    ref={textareaRef}
                    value={newComment}
                    onChange={handleTextareaChange}
                    placeholder="Add a comment... Use @username to mention team members"
                    className="min-h-[80px] resize-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    aria-label="Write a new comment"
                  />
                  
                  {/* Mention Suggestions */}
                  {showMentionSuggestions && filteredMembers.length > 0 && (
                    <Card className="absolute top-full left-0 right-0 z-10 mt-1 bg-white border border-gray-200 shadow-lg">
                      <CardContent className="p-2">
                        <div className="space-y-1">
                          {filteredMembers.slice(0, 5).map((member) => (
                            <button
                              key={member.id}
                              onClick={() => insertMention(member)}
                              className="w-full flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                              aria-label={`Mention ${member.name}`}
                            >
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={member.avatar} alt={member.name} />
                                <AvatarFallback className="bg-gray-600 text-white text-xs">
                                  {member.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="text-sm font-medium text-slate-900">{member.name}</div>
                                <div className="text-xs text-gray-500">{member.email}</div>
                              </div>
                              {member.role === 'admin' && (
                                <Shield className="h-3 w-3 text-blue-600 ml-auto" aria-hidden="true" />
                              )}
                            </button>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-gray-500">
                      Tip: Use @username to mention team members
                    </div>
                    <Button
                      onClick={() => handleCommentSubmit(newComment)}
                      disabled={!newComment.trim()}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      aria-label="Post comment"
                    >
                      <Send className="h-3 w-3 mr-1" />
                      Post
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Comments List */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentCard
            key={comment.id}
            comment={comment}
            user={user}
            onReply={(content) => handleCommentSubmit(content, comment.id)}
            onEdit={(commentId, content) => handleCommentEdit(commentId, content)}
            onDelete={(commentId) => handleCommentDelete(commentId)}
            canEdit={canEditComment(comment)}
            canDelete={canDeleteComment(comment)}
            formatTimeStamp={formatTimeStamp}
            teamMembers={teamMembers}
          />
        ))}
      </div>

      {comments.length === 0 && (
        <Card className="bg-white border border-gray-200">
          <CardContent className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No comments yet</h3>
            <p className="text-gray-600">
              Start the discussion by adding the first comment above.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Individual Comment Card Component
const CommentCard = ({ 
  comment, 
  user, 
  onReply, 
  onEdit, 
  onDelete, 
  canEdit, 
  canDelete, 
  formatTimeStamp, 
  teamMembers,
  isReply = false 
}) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);

  const handleReplySubmit = () => {
    if (replyContent.trim()) {
      onReply(replyContent);
      setReplyContent('');
      setShowReplyForm(false);
    }
  };

  const handleEditSubmit = () => {
    if (editContent.trim() && editContent !== comment.content) {
      onEdit(comment.id, editContent);
    }
    setIsEditing(false);
  };

  const renderMentions = (content) => {
    return content.replace(/@(\w+(?:\.\w+)*)/g, (match, email) => {
      const member = teamMembers.find(m => m.email.startsWith(email));
      return member ? `<span class="text-blue-600 font-medium bg-blue-50 px-1 rounded">@${member.name}</span>` : match;
    });
  };

  return (
    <Card className={`bg-white border border-gray-200 ${isReply ? 'ml-12' : ''}`}>
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Comment Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={comment.author.avatar} alt={comment.author.name} />
                <AvatarFallback className="bg-gray-600 text-white text-sm">
                  {comment.author.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-slate-900">{comment.author.name}</span>
                  {comment.author.role === 'admin' && (
                    <Badge className="bg-blue-600 text-white text-xs">
                      <Shield className="h-2 w-2 mr-1" />
                      Admin
                    </Badge>
                  )}
                  <span className="text-xs text-gray-500">{formatTimeStamp(comment.createdAt)}</span>
                  {comment.isEdited && (
                    <Badge variant="outline" className="text-xs">
                      <Edit3 className="h-2 w-2 mr-1" />
                      Edited
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-gray-500">{comment.author.email}</div>
              </div>
            </div>
            
            {/* Comment Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label="Comment options"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!isReply && (
                  <DropdownMenuItem onClick={() => setShowReplyForm(true)}>
                    <Reply className="mr-2 h-4 w-4" />
                    Reply
                  </DropdownMenuItem>
                )}
                {canEdit && (
                  <DropdownMenuItem onClick={() => setIsEditing(true)}>
                    <Edit3 className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => onDelete(comment.id)}
                      className="text-red-600 focus:text-red-600"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Comment Content */}
          {isEditing ? (
            <div className="space-y-2">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="min-h-[60px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Edit comment"
              />
              <div className="flex space-x-2">
                <Button 
                  onClick={handleEditSubmit}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Save
                </Button>
                <Button 
                  onClick={() => {
                    setIsEditing(false);
                    setEditContent(comment.content);
                  }}
                  variant="outline"
                  size="sm"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div 
              className="text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: renderMentions(comment.content) }}
            />
          )}

          {/* Reply Form */}
          {showReplyForm && (
            <div className="space-y-2 pt-2 border-t border-gray-200">
              <div className="flex items-start space-x-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="bg-blue-600 text-white text-xs">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <Textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder={`Reply to ${comment.author.name}...`}
                    className="min-h-[60px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    aria-label={`Reply to ${comment.author.name}`}
                  />
                  <div className="flex space-x-2">
                    <Button 
                      onClick={handleReplySubmit}
                      disabled={!replyContent.trim()}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Reply
                    </Button>
                    <Button 
                      onClick={() => {
                        setShowReplyForm(false);
                        setReplyContent('');
                      }}
                      variant="outline"
                      size="sm"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>

      {/* Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="space-y-2 ml-4 border-l-2 border-gray-200 pl-4">
          {comment.replies.map((reply) => (
            <CommentCard
              key={reply.id}
              comment={reply}
              user={user}
              onReply={onReply}
              onEdit={(replyId, content) => onEdit(replyId, content)}
              onDelete={(replyId) => onDelete(replyId, comment.id)}
              canEdit={canEdit}
              canDelete={canDelete}
              formatTimeStamp={formatTimeStamp}
              teamMembers={teamMembers}
              isReply={true}
            />
          ))}
        </div>
      )}
    </Card>
  );
};

export default CommentThread;