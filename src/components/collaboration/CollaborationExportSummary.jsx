import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { 
  Download,
  FileText,
  MessageCircle,
  Users,
  Clock,
  CheckCircle,
  Calendar,
  Filter,
  Settings,
  Eye,
  Mail,
  Share2,
  BookOpen,
  Zap,
  Shield,
  X,
  Plus
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Checkbox } from '../ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Alert, AlertDescription } from '../ui/alert';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/use-toast';
// import { DatePicker } from '../ui/date-picker'; // Removed - component not available

const CollaborationExportSummary = ({ 
  entityType = 'assessment', // 'assessment', 'remediation', 'evidence'
  entityId,
  entityTitle,
  onClose = () => {}
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [exportConfig, setExportConfig] = useState({
    title: '',
    description: '',
    format: 'PDF', // 'PDF', 'DOCX'
    dateRange: {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      end: new Date()
    },
    includeComments: true,
    includeReplies: true,
    includeMentions: true,
    includeStatusChanges: true,
    includeDecisionLogs: true,
    includeResolutionSummaries: true,
    includeAuditTrail: true,
    includeTimestamps: true,
    includeUserProfiles: true,
    includeAttachments: false,
    filterByUsers: [],
    filterByActions: [],
    recipients: [],
    deliveryNote: '',
    watermark: 'CONFIDENTIAL',
    includeSignature: true
  });
  
  const [summaryData, setSummaryData] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('content');

  // Mock data for available users and collaboration statistics
  const mockUsers = [
    { id: '1', name: 'John Smith', email: 'john.smith@company.com', role: 'admin', avatar: null, commentCount: 12 },
    { id: '2', name: 'Sarah Johnson', email: 'sarah.johnson@company.com', role: 'user', avatar: null, commentCount: 8 },
    { id: '3', name: 'Mike Chen', email: 'mike.chen@company.com', role: 'user', avatar: null, commentCount: 6 },
    { id: '4', name: 'Lisa Davis', email: 'lisa.davis@company.com', role: 'admin', avatar: null, commentCount: 15 }
  ];

  useEffect(() => {
    loadSummaryData();
    setAvailableUsers(mockUsers);
    
    // Set default title based on entity
    if (entityTitle) {
      setExportConfig(prev => ({
        ...prev,
        title: `${entityType.charAt(0).toUpperCase() + entityType.slice(1)} Collaboration Summary: ${entityTitle}`,
        description: `Comprehensive collaboration summary for ${entityType} including comments, decisions, and resolution tracking with complete audit trail.`
      }));
    }
  }, [entityType, entityId, entityTitle]);

  const loadSummaryData = async () => {
    // Mock collaboration summary data
    const mockSummaryData = {
      totalComments: 24,
      totalReplies: 18,
      totalMentions: 12,
      totalParticipants: 4,
      statusChanges: 6,
      decisionPoints: 8,
      resolutionItems: 5,
      collaborationPeriod: {
        start: '2025-01-15T00:00:00Z',
        end: '2025-01-26T23:59:59Z'
      },
      topContributors: [
        { user: mockUsers[3], contributions: 15 },
        { user: mockUsers[0], contributions: 12 },
        { user: mockUsers[1], contributions: 8 },
        { user: mockUsers[2], contributions: 6 }
      ],
      keyDecisions: [
        {
          id: 'decision-1',
          summary: 'Governance policy implementation approach approved',
          participants: ['John Smith', 'Sarah Johnson'],
          timestamp: '2025-01-25T14:30:00Z',
          status: 'approved'
        },
        {
          id: 'decision-2', 
          summary: 'Quarterly review process structure finalized',
          participants: ['Lisa Davis', 'Mike Chen'],
          timestamp: '2025-01-24T10:15:00Z',
          status: 'implemented'
        }
      ],
      resolutions: [
        {
          id: 'resolution-1',
          summary: 'Access control monitoring enhancement completed',
          assignee: 'Mike Chen',
          completedAt: '2025-01-26T12:00:00Z',
          comments: 8
        },
        {
          id: 'resolution-2',
          summary: 'Incident response documentation updated',
          assignee: 'Lisa Davis', 
          completedAt: '2025-01-25T16:30:00Z',
          comments: 6
        }
      ]
    };
    
    setSummaryData(mockSummaryData);
  };

  const handleExport = async () => {
    if (!exportConfig.title.trim()) {
      toast({
        title: "Title Required",
        description: "Please enter a title for the collaboration summary",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      // In real implementation, this would call backend API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const exportData = {
        ...exportConfig,
        entityType,
        entityId,
        entityTitle,
        summaryData,
        generatedAt: new Date().toISOString(),
        generatedBy: {
          id: user.id,
          name: user.name,
          email: user.email
        }
      };

      console.log('Exporting collaboration summary:', exportData);
      
      toast({
        title: "Export Started",
        description: `Collaboration summary export initiated. You'll receive an email when ready.`,
        duration: 5000
      });

      // Log audit event
      logAuditEvent('collaboration_export_created', {
        entityType,
        entityId,
        format: exportConfig.format,
        dateRange: exportConfig.dateRange
      });

      onClose();

    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Please try again later",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRecipientAdd = () => {
    const email = document.getElementById('collab-recipient-email').value.trim();
    if (email && email.includes('@') && !exportConfig.recipients.includes(email)) {
      setExportConfig(prev => ({
        ...prev,
        recipients: [...prev.recipients, email]
      }));
      document.getElementById('collab-recipient-email').value = '';
    }
  };

  const handleRecipientRemove = (email) => {
    setExportConfig(prev => ({
      ...prev,
      recipients: prev.recipients.filter(r => r !== email)
    }));
  };

  const handleUserFilterToggle = (userId) => {
    setExportConfig(prev => ({
      ...prev,
      filterByUsers: prev.filterByUsers.includes(userId)
        ? prev.filterByUsers.filter(id => id !== userId)
        : [...prev.filterByUsers, userId]
    }));
  };

  const logAuditEvent = (action, data) => {
    console.log('Audit Log:', {
      action,
      timestamp: new Date().toISOString(),
      user: { id: user.id, name: user.name, email: user.email },
      ...data
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-slate-900">
                  Export Collaboration Summary
                </DialogTitle>
                <p className="text-sm text-gray-600">
                  {entityType.charAt(0).toUpperCase() + entityType.slice(1)}: {entityTitle}
                </p>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* DAAKYI AI Enhancement Alert */}
          <Alert className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <Zap className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900">DAAKYI AI-Enhanced Summary</div>
                  <div className="mt-1 text-sm">
                    Includes intelligent analysis of collaboration patterns, decision tracking, and automated insights.
                  </div>
                </div>
                <Badge className="bg-blue-600 text-white">
                  <Zap className="h-3 w-3 mr-1" />
                  SMART
                </Badge>
              </div>
            </AlertDescription>
          </Alert>

          {/* Summary Statistics */}
          {summaryData && (
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg text-slate-900">Collaboration Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <MessageCircle className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-slate-900">{summaryData.totalComments}</div>
                    <div className="text-xs text-gray-600">Comments</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Users className="h-6 w-6 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-slate-900">{summaryData.totalParticipants}</div>
                    <div className="text-xs text-gray-600">Participants</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-slate-900">{summaryData.decisionPoints}</div>
                    <div className="text-xs text-gray-600">Decisions</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <BookOpen className="h-6 w-6 text-yellow-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-slate-900">{summaryData.resolutionItems}</div>
                    <div className="text-xs text-gray-600">Resolutions</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="content">Content & Scope</TabsTrigger>
              <TabsTrigger value="filters">Filters & Users</TabsTrigger>
              <TabsTrigger value="format">Format & Security</TabsTrigger>
              <TabsTrigger value="delivery">Delivery & Recipients</TabsTrigger>
            </TabsList>

            {/* Content & Scope Tab */}
            <TabsContent value="content" className="space-y-4">
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-900">Export Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="export-title" className="text-sm font-medium text-gray-700">
                        Summary Title *
                      </Label>
                      <Input
                        id="export-title"
                        value={exportConfig.title}
                        onChange={(e) => setExportConfig(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Enter summary title..."
                        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="export-format" className="text-sm font-medium text-gray-700">
                        Export Format
                      </Label>
                      <Select 
                        value={exportConfig.format} 
                        onValueChange={(value) => setExportConfig(prev => ({ ...prev, format: value }))}
                      >
                        <SelectTrigger id="export-format">
                          <SelectValue placeholder="Select format" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PDF">PDF Document</SelectItem>
                          <SelectItem value="DOCX">Word Document</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="export-description" className="text-sm font-medium text-gray-700">
                      Description
                    </Label>
                    <Textarea
                      id="export-description"
                      value={exportConfig.description}
                      onChange={(e) => setExportConfig(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter summary description..."
                      rows={3}
                      className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900">Include in Summary</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={exportConfig.includeComments}
                            onCheckedChange={(checked) => 
                              setExportConfig(prev => ({ ...prev, includeComments: checked }))
                            }
                          />
                          <Label className="text-sm text-gray-700">Comment Threads</Label>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={exportConfig.includeReplies}
                            onCheckedChange={(checked) => 
                              setExportConfig(prev => ({ ...prev, includeReplies: checked }))
                            }
                          />
                          <Label className="text-sm text-gray-700">Comment Replies</Label>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={exportConfig.includeMentions}
                            onCheckedChange={(checked) => 
                              setExportConfig(prev => ({ ...prev, includeMentions: checked }))
                            }
                          />
                          <Label className="text-sm text-gray-700">User Mentions</Label>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={exportConfig.includeStatusChanges}
                            onCheckedChange={(checked) => 
                              setExportConfig(prev => ({ ...prev, includeStatusChanges: checked }))
                            }
                          />
                          <Label className="text-sm text-gray-700">Status Changes</Label>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={exportConfig.includeDecisionLogs}
                            onCheckedChange={(checked) => 
                              setExportConfig(prev => ({ ...prev, includeDecisionLogs: checked }))
                            }
                          />
                          <Label className="text-sm text-gray-700">Decision Logs</Label>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={exportConfig.includeResolutionSummaries}
                            onCheckedChange={(checked) => 
                              setExportConfig(prev => ({ ...prev, includeResolutionSummaries: checked }))
                            }
                          />
                          <Label className="text-sm text-gray-700">Resolution Summaries</Label>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={exportConfig.includeAuditTrail}
                            onCheckedChange={(checked) => 
                              setExportConfig(prev => ({ ...prev, includeAuditTrail: checked }))
                            }
                          />
                          <Label className="text-sm text-gray-700">Audit Trail</Label>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={exportConfig.includeTimestamps}
                            onCheckedChange={(checked) => 
                              setExportConfig(prev => ({ ...prev, includeTimestamps: checked }))
                            }
                          />
                          <Label className="text-sm text-gray-700">Timestamps</Label>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Filters & Users Tab */}
            <TabsContent value="filters" className="space-y-4">
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-900">Date Range & Filters</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Start Date</Label>
                      <div className="text-sm text-gray-600 p-2 border rounded">
                        {formatDate(exportConfig.dateRange.start)}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">End Date</Label>
                      <div className="text-sm text-gray-600 p-2 border rounded">
                        {formatDate(exportConfig.dateRange.end)}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900">Filter by Participants</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {availableUsers.map((userItem) => (
                        <div
                          key={userItem.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-all duration-200 ${
                            exportConfig.filterByUsers.includes(userItem.id)
                              ? 'border-blue-300 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => handleUserFilterToggle(userItem.id)}
                        >
                          <div className="flex items-center space-x-3">
                            <Checkbox
                              checked={exportConfig.filterByUsers.includes(userItem.id)}
                              onChange={() => handleUserFilterToggle(userItem.id)}
                            />
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={userItem.avatar} alt={userItem.name} />
                              <AvatarFallback className="bg-gray-600 text-white text-sm">
                                {userItem.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="text-sm font-medium text-slate-900 flex items-center space-x-2">
                                <span>{userItem.name}</span>
                                {userItem.role === 'admin' && (
                                  <Badge className="bg-blue-600 text-white text-xs">
                                    <Shield className="h-2 w-2 mr-1" />
                                    Admin
                                  </Badge>
                                )}
                              </div>
                              <div className="text-xs text-gray-500">
                                {userItem.commentCount} contributions
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <Alert className="bg-blue-50 border-blue-200">
                      <Users className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-blue-800">
                        <div className="font-semibold mb-1">Smart Filtering</div>
                        Leave unchecked to include all participants. Select specific users to focus on their contributions only.
                      </AlertDescription>
                    </Alert>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Format & Security Tab */}
            <TabsContent value="format" className="space-y-4">
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-900 flex items-center space-x-2">
                    <Shield className="h-5 w-5 text-purple-600" />
                    <span>Format & Security Settings</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-gray-900">Document Options</h4>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-sm text-gray-700">Include User Profiles</Label>
                          <p className="text-xs text-gray-600">Add participant information section</p>
                        </div>
                        <Checkbox
                          checked={exportConfig.includeUserProfiles}
                          onCheckedChange={(checked) => 
                            setExportConfig(prev => ({ ...prev, includeUserProfiles: checked }))
                          }
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-sm text-gray-700">Include Attachments</Label>
                          <p className="text-xs text-gray-600">Embed file attachments in summary</p>
                        </div>
                        <Checkbox
                          checked={exportConfig.includeAttachments}
                          onCheckedChange={(checked) => 
                            setExportConfig(prev => ({ ...prev, includeAttachments: checked }))
                          }
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-sm text-gray-700">Digital Signature</Label>
                          <p className="text-xs text-gray-600">Add DAAKYI CompaaS signature</p>
                        </div>
                        <Checkbox
                          checked={exportConfig.includeSignature}
                          onCheckedChange={(checked) => 
                            setExportConfig(prev => ({ ...prev, includeSignature: checked }))
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-gray-900">Security Options</h4>
                      
                      <div className="space-y-2">
                        <Label htmlFor="watermark" className="text-sm font-medium text-gray-700">
                          Document Watermark
                        </Label>
                        <Select 
                          value={exportConfig.watermark} 
                          onValueChange={(value) => setExportConfig(prev => ({ ...prev, watermark: value }))}
                        >
                          <SelectTrigger id="watermark">
                            <SelectValue placeholder="Select watermark" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="CONFIDENTIAL">CONFIDENTIAL</SelectItem>
                            <SelectItem value="RESTRICTED">RESTRICTED</SelectItem>
                            <SelectItem value="INTERNAL USE">INTERNAL USE</SelectItem>
                            <SelectItem value="DRAFT">DRAFT</SelectItem>
                            <SelectItem value="none">No Watermark</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <Alert className="bg-green-50 border-green-200">
                    <Shield className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      <div className="font-semibold mb-1">Role-Based Access</div>
                      Only users with appropriate permissions can view collaboration summaries. 
                      All exports include metadata for audit compliance.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Delivery & Recipients Tab */}
            <TabsContent value="delivery" className="space-y-4">
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-900 flex items-center space-x-2">
                    <Mail className="h-5 w-5 text-purple-600" />
                    <span>Delivery Settings</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="collab-recipient-email" className="text-sm font-medium text-gray-700">
                        Email Recipients
                      </Label>
                      <div className="flex space-x-2">
                        <Input
                          id="collab-recipient-email"
                          type="email"
                          placeholder="Enter email address..."
                          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleRecipientAdd();
                            }
                          }}
                        />
                        <Button 
                          onClick={handleRecipientAdd}
                          type="button"
                          variant="outline"
                          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {exportConfig.recipients.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-gray-700">Current Recipients:</Label>
                        <div className="flex flex-wrap gap-2">
                          {exportConfig.recipients.map((email) => (
                            <Badge 
                              key={email} 
                              variant="secondary" 
                              className="flex items-center space-x-1"
                            >
                              <span>{email}</span>
                              <button
                                onClick={() => handleRecipientRemove(email)}
                                className="ml-1 hover:text-red-600"
                                aria-label={`Remove ${email}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="delivery-note" className="text-sm font-medium text-gray-700">
                        Delivery Note (Optional)
                      </Label>
                      <Textarea
                        id="delivery-note"
                        value={exportConfig.deliveryNote}
                        onChange={(e) => setExportConfig(prev => ({ ...prev, deliveryNote: e.target.value }))}
                        placeholder="Add a note for recipients..."
                        rows={3}
                        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      />
                    </div>
                  </div>

                  <Alert className="bg-blue-50 border-blue-200">
                    <Mail className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-800">
                      <div className="font-semibold mb-1">Secure Delivery</div>
                      All collaboration summaries are delivered via encrypted email with secure download links. 
                      Recipients will receive access notifications and download tracking is enabled.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Export Summary */}
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Eye className="w-5 h-5 text-blue-600" />
                  <div>
                    <div className="font-semibold text-slate-900">Export Summary</div>
                    <div className="text-sm text-gray-700">
                      {exportConfig.format} format • {exportConfig.watermark !== 'none' ? 'Watermarked' : 'No watermark'}
                      {exportConfig.recipients.length > 0 && ` • ${exportConfig.recipients.length} recipients`}
                      {exportConfig.filterByUsers.length > 0 && ` • ${exportConfig.filterByUsers.length} user filter(s)`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={onClose}
                    variant="outline"
                    className="focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-500"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleExport}
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {loading ? 'Exporting...' : 'Export Summary'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CollaborationExportSummary;