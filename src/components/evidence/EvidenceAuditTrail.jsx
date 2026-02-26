import React, { useState, useEffect } from 'react';
import { 
  X, Clock, User, FileText, CheckCircle, XCircle, AlertTriangle, 
  MessageSquare, Calendar, ChevronDown, ChevronRight, Eye, 
  Download, Edit, RotateCcw, ArrowRight, Activity
} from 'lucide-react';

const EvidenceAuditTrail = ({ isOpen, onClose, evidenceId, evidenceName }) => {
  const [auditTrail, setAuditTrail] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedItems, setExpandedItems] = useState(new Set());
  const [selectedTimeframe, setSelectedTimeframe] = useState('all');

  useEffect(() => {
    if (isOpen && evidenceId) {
      fetchAuditTrail();
    }
  }, [isOpen, evidenceId]);

  const fetchAuditTrail = async () => {
    try {
      setLoading(true);
      // In a real implementation, this would fetch from the API
      // For now, we'll use mock data
      setAuditTrail(getMockAuditTrail());
    } catch (error) {
      console.error('Error fetching audit trail:', error);
      setAuditTrail(getMockAuditTrail());
    } finally {
      setLoading(false);
    }
  };

  const getMockAuditTrail = () => [
    {
      id: '1',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      action: 'Evidence Uploaded',
      actor: 'John Smith',
      actor_role: 'Security Analyst',
      details: {
        file_name: evidenceName || 'Access Control Policy v2.1.pdf',
        file_size: '2.1 MB',
        evidence_type: 'policy'
      },
      status: 'completed',
      category: 'upload'
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
      action: 'Automatic Quality Analysis',
      actor: 'AI Quality Engine',
      actor_role: 'System',
      details: {
        quality_score: 85.2,
        completeness_score: 88.5,
        relevance_score: 82.0,
        confidence_level: 0.92,
        detected_issues: []
      },
      status: 'completed',
      category: 'analysis'
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
      action: 'Review Assignment',
      actor: 'Sarah Wilson',
      actor_role: 'Compliance Manager',
      details: {
        assigned_to: 'Mike Chen',
        assignment_reason: 'Subject matter expert for access control policies',
        priority: 'high',
        due_date: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
      },
      status: 'completed',
      category: 'assignment'
    },
    {
      id: '4',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      action: 'Review Started',
      actor: 'Mike Chen',
      actor_role: 'Senior Security Reviewer',
      details: {
        review_type: 'comprehensive',
        estimated_duration: '2 hours'
      },
      status: 'completed',
      category: 'review'
    },
    {
      id: '5',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      action: 'Inline Comment Added',
      actor: 'Mike Chen',
      actor_role: 'Senior Security Reviewer',
      details: {
        comment: 'Section 3.2 needs more specific role definitions. Please clarify the access matrix for privileged accounts.',
        section: 'Access Control Procedures',
        comment_type: 'suggestion'
      },
      status: 'completed',
      category: 'comment'
    },
    {
      id: '6',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      action: 'Revision Requested',
      actor: 'Mike Chen',
      actor_role: 'Senior Security Reviewer',
      details: {
        revision_reason: 'Policy needs additional technical implementation details',
        required_changes: [
          'Add specific role-based access control matrices',
          'Include implementation timeline and milestones',
          'Clarify exception handling procedures'
        ],
        severity: 'medium',
        estimated_revision_time: '4-6 hours'
      },
      status: 'completed',
      category: 'revision'
    },
    {
      id: '7',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      action: 'Notification Sent',
      actor: 'Notification System',
      actor_role: 'System',
      details: {
        notification_type: 'revision_required',
        recipients: ['john.smith@company.com'],
        delivery_status: 'delivered'
      },
      status: 'completed',
      category: 'notification'
    },
    {
      id: '8',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      action: 'Evidence Revision Uploaded',
      actor: 'John Smith',
      actor_role: 'Security Analyst',
      details: {
        file_name: 'Access Control Policy v2.2.pdf',
        file_size: '2.4 MB',
        changes_summary: 'Added role-based access matrices, implementation timeline, and exception procedures',
        version: '2.2'
      },
      status: 'completed',
      category: 'upload'
    },
    {
      id: '9',
      timestamp: new Date().toISOString(),
      action: 'Final Review In Progress',
      actor: 'Mike Chen',
      actor_role: 'Senior Security Reviewer',
      details: {
        review_stage: 'final_approval',
        progress: 75
      },
      status: 'in_progress',
      category: 'review'
    }
  ];

  const getActionIcon = (category, status) => {
    if (status === 'in_progress') {
      return <Activity className="w-5 h-5 text-blue-600 animate-pulse" />;
    }

    switch (category) {
      case 'upload':
        return <FileText className="w-5 h-5 text-green-600" />;
      case 'analysis':
        return <Eye className="w-5 h-5 text-purple-600" />;
      case 'assignment':
        return <User className="w-5 h-5 text-blue-600" />;
      case 'review':
        return <CheckCircle className="w-5 h-5 text-orange-600" />;
      case 'comment':
        return <MessageSquare className="w-5 h-5 text-cyan-600" />;
      case 'revision':
        return <RotateCcw className="w-5 h-5 text-yellow-600" />;
      case 'notification':
        return <ArrowRight className="w-5 h-5 text-slate-600" />;
      default:
        return <Activity className="w-5 h-5 text-slate-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'in_progress':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'failed':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return {
        relative: `${diffDays}d ago`,
        absolute: date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      };
    } else if (diffHours > 0) {
      return {
        relative: `${diffHours}h ago`,
        absolute: date.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      };
    } else {
      return {
        relative: 'Just now',
        absolute: date.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      };
    }
  };

  const toggleItemExpansion = (itemId) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const renderDetails = (details, category) => {
    if (!details || Object.keys(details).length === 0) return null;

    return (
      <div className="mt-3 p-3 bg-slate-50 rounded-lg">
        <h4 className="text-sm font-medium text-slate-700 mb-2">Details</h4>
        <div className="space-y-2">
          {Object.entries(details).map(([key, value]) => {
            if (Array.isArray(value)) {
              return (
                <div key={key}>
                  <span className="text-xs font-medium text-slate-600 capitalize">
                    {key.replace(/_/g, ' ')}:
                  </span>
                  <ul className="mt-1 ml-4 text-xs text-slate-700">
                    {value.map((item, index) => (
                      <li key={index} className="list-disc">
                        {typeof item === 'object' ? JSON.stringify(item) : item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            } else if (typeof value === 'object') {
              return (
                <div key={key}>
                  <span className="text-xs font-medium text-slate-600 capitalize">
                    {key.replace(/_/g, ' ')}:
                  </span>
                  <div className="mt-1 ml-4 text-xs text-slate-700">
                    {JSON.stringify(value, null, 2)}
                  </div>
                </div>
              );
            } else {
              return (
                <div key={key} className="flex justify-between">
                  <span className="text-xs font-medium text-slate-600 capitalize">
                    {key.replace(/_/g, ' ')}:
                  </span>
                  <span className="text-xs text-slate-700">
                    {typeof value === 'number' && key.includes('score') 
                      ? `${value.toFixed(1)}%` 
                      : String(value)
                    }
                  </span>
                </div>
              );
            }
          })}
        </div>
      </div>
    );
  };

  const filteredAuditTrail = auditTrail.filter(item => {
    if (selectedTimeframe === 'all') return true;
    
    const itemDate = new Date(item.timestamp);
    const now = new Date();
    const diffHours = (now - itemDate) / (1000 * 60 * 60);
    
    switch (selectedTimeframe) {
      case '24h':
        return diffHours <= 24;
      case '7d':
        return diffHours <= 24 * 7;
      case '30d':
        return diffHours <= 24 * 30;
      default:
        return true;
    }
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Evidence Audit Trail</h2>
            <p className="text-sm text-slate-600 mt-1">
              Complete history for: {evidenceName || 'Selected Evidence'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 transition-colors duration-150"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <label className="text-sm font-medium text-slate-700">Timeframe:</label>
              <select
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value)}
                className="px-3 py-1 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="all">All Time</option>
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>
            <div className="text-sm text-slate-600">
              {filteredAuditTrail.length} event{filteredAuditTrail.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>

        {/* Audit Trail Content */}
        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-slate-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-slate-200 rounded w-1/4 mb-2"></div>
                      <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-200"></div>
              
              <div className="space-y-6">
                {filteredAuditTrail.map((item, index) => {
                  const timeData = formatTimestamp(item.timestamp);
                  const isExpanded = expandedItems.has(item.id);
                  const hasDetails = item.details && Object.keys(item.details).length > 0;
                  
                  return (
                    <div key={item.id} className="relative flex items-start space-x-4">
                      {/* Timeline Dot */}
                      <div className="relative z-10 flex items-center justify-center w-12 h-12 bg-white border-2 border-slate-200 rounded-full shadow-sm">
                        {getActionIcon(item.category, item.status)}
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <h3 className="text-lg font-semibold text-slate-900">
                                  {item.action}
                                </h3>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                                  {item.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                </span>
                              </div>
                              
                              <div className="flex items-center space-x-4 text-sm text-slate-600 mb-2">
                                <div className="flex items-center space-x-1">
                                  <User className="w-4 h-4" />
                                  <span className="font-medium">{item.actor}</span>
                                  <span className="text-slate-500">({item.actor_role})</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Clock className="w-4 h-4" />
                                  <span title={timeData.absolute}>{timeData.relative}</span>
                                </div>
                              </div>
                              
                              {/* Quick summary based on category */}
                              {item.category === 'comment' && item.details?.comment && (
                                <div className="mt-2 p-2 bg-blue-50 border-l-4 border-blue-400 rounded">
                                  <p className="text-sm text-blue-800">"{item.details.comment}"</p>
                                </div>
                              )}
                              
                              {item.category === 'revision' && item.details?.required_changes && (
                                <div className="mt-2 p-2 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                                  <p className="text-sm text-yellow-800 font-medium mb-1">Required Changes:</p>
                                  <ul className="text-sm text-yellow-700 ml-4">
                                    {item.details.required_changes.slice(0, 2).map((change, i) => (
                                      <li key={i} className="list-disc">{change}</li>
                                    ))}
                                    {item.details.required_changes.length > 2 && (
                                      <li className="text-yellow-600">...and {item.details.required_changes.length - 2} more</li>
                                    )}
                                  </ul>
                                </div>
                              )}
                              
                              {item.category === 'analysis' && item.details?.quality_score && (
                                <div className="mt-2 flex items-center space-x-4 text-sm">
                                  <div className="flex items-center space-x-1">
                                    <span className="text-slate-600">Quality:</span>
                                    <span className="font-medium text-green-600">{item.details.quality_score}%</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <span className="text-slate-600">Confidence:</span>
                                    <span className="font-medium text-purple-600">{Math.round(item.details.confidence_level * 100)}%</span>
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            {hasDetails && (
                              <button
                                onClick={() => toggleItemExpansion(item.id)}
                                className="ml-4 p-2 text-slate-400 hover:text-slate-600 transition-colors duration-150"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="w-5 h-5" />
                                ) : (
                                  <ChevronRight className="w-5 h-5" />
                                )}
                              </button>
                            )}
                          </div>
                          
                          {/* Expanded Details */}
                          {isExpanded && hasDetails && renderDetails(item.details, item.category)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          
          {!loading && filteredAuditTrail.length === 0 && (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500 text-lg mb-2">No audit trail events found</p>
              <p className="text-slate-400">Try adjusting the timeframe filter</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-slate-200 bg-slate-50">
          <div className="text-sm text-slate-600">
            This audit trail provides a complete history of all actions performed on this evidence
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => console.log('Export audit trail')}
              className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors duration-150"
            >
              <Download className="w-4 h-4 mr-2 inline" />
              Export
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EvidenceAuditTrail;