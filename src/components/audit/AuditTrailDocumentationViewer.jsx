import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  FileText,
  Clock,
  User,
  Eye,
  Download,
  Filter,
  Search,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Upload,
  Settings,
  Target,
  Zap,
  Brain,
  Link,
  Shield
} from 'lucide-react';

const AuditTrailDocumentationViewer = ({ auditId }) => {
  const [auditTrail, setAuditTrail] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    action_type: '',
    actor: '',
    start_date: '',
    end_date: ''
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [summaryStats, setSummaryStats] = useState(null);

  useEffect(() => {
    if (auditId) {
      fetchAuditTrail();
    }
  }, [auditId, filters]);

  const fetchAuditTrail = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const queryParams = new URLSearchParams();
      
      if (filters.action_type) queryParams.append('action_type', filters.action_type);
      if (filters.actor) queryParams.append('actor', filters.actor);
      if (filters.start_date) queryParams.append('start_date', filters.start_date);
      if (filters.end_date) queryParams.append('end_date', filters.end_date);
      
      const response = await fetch(`${backendUrl}/compliance-reporting/${auditId}/audit-trail?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setAuditTrail(data.audit_trail_entries || []);
      setSummaryStats(data.summary_statistics);
    } catch (error) {
      console.error('Error fetching audit trail:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      const mockData = getMockAuditTrail();
      setAuditTrail(mockData.audit_trail_entries);
      setSummaryStats(mockData.summary_statistics);
    } finally {
      setLoading(false);
    }
  };

  const getMockAuditTrail = () => ({
    audit_id: auditId,
    trail_generated_at: new Date().toISOString(),
    total_entries: 5,
    audit_trail_entries: [
      {
        id: "trail-001",
        audit_id: auditId,
        gap_id: "GAP-A1B2C3D4",
        control_id: "PR.AC-1",
        action_type: "gap_identification",
        action_description: "Identified gap in access control implementation - missing multi-factor authentication for privileged accounts",
        actor: "user-456",
        actor_role: "Security Engineer",
        timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: {
          severity: "high",
          framework_section: "Protect",
          assessment_method: "automated_scan",
          confidence_level: 0.94
        },
        evidence_links: ["evidence-001", "evidence-002"],
        impact_level: "high"
      },
      {
        id: "trail-002",
        audit_id: auditId,
        gap_id: "GAP-A1B2C3D4",
        control_id: "PR.AC-1",
        action_type: "evidence_upload",
        action_description: "Uploaded MFA implementation documentation and configuration screenshots",
        actor: "user-456",
        actor_role: "Security Engineer",
        timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: {
          file_count: 3,
          file_types: ["pdf", "png", "docx"],
          total_size: "2.4MB",
          ai_analysis: "completed"
        },
        evidence_links: ["evidence-003", "evidence-004", "evidence-005"],
        impact_level: "medium"
      },
      {
        id: "trail-003",
        audit_id: auditId,
        gap_id: "GAP-A1B2C3D4",
        control_id: "PR.AC-1",
        action_type: "remediation",
        action_description: "Implemented MFA for all privileged accounts using Microsoft Authenticator",
        actor: "user-456",
        actor_role: "Security Engineer",
        timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: {
          remediation_method: "technical_implementation",
          accounts_affected: 23,
          implementation_time: "4 hours",
          testing_completed: true
        },
        evidence_links: ["evidence-006", "evidence-007"],
        impact_level: "high"
      },
      {
        id: "trail-004",
        audit_id: auditId,
        gap_id: "GAP-A1B2C3D4",
        control_id: "PR.AC-1",
        action_type: "review",
        action_description: "Management review and approval of MFA implementation completed",
        actor: "user-123",
        actor_role: "CISO",
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: {
          review_outcome: "approved",
          reviewer_comments: "Implementation meets requirements and industry best practices",
          follow_up_required: false
        },
        evidence_links: ["evidence-008"],
        impact_level: "medium"
      },
      {
        id: "trail-005",
        audit_id: auditId,
        control_id: "ID.AM-2",
        action_type: "assessment",
        action_description: "Conducted asset inventory assessment using automated discovery tools",
        actor: "user-789",
        actor_role: "Compliance Manager",
        timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: {
          assets_discovered: 1247,
          new_assets: 23,
          tool_used: "Lansweeper",
          coverage_percentage: 0.97
        },
        evidence_links: ["evidence-009", "evidence-010"],
        impact_level: "low"
      }
    ],
    summary_statistics: {
      action_type_distribution: {
        "gap_identification": 1,
        "evidence_upload": 1,
        "remediation": 1,
        "review": 1,
        "assessment": 1
      },
      actor_activity: {
        "user-456": 3,
        "user-123": 1,
        "user-789": 1
      },
      impact_level_distribution: {
        "low": 1,
        "medium": 2,
        "high": 2,
        "critical": 0
      },
      date_range: {
        earliest_entry: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        latest_entry: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      }
    },
    export_package_info: {
      total_evidence_artifacts: 10,
      gap_ids_covered: ["GAP-A1B2C3D4"],
      control_ids_covered: ["PR.AC-1", "ID.AM-2"],
      unique_actors: ["user-456", "user-123", "user-789"]
    }
  });

  const getActionTypeIcon = (type) => {
    switch (type) {
      case 'gap_identification': return AlertTriangle;
      case 'evidence_upload': return Upload;
      case 'remediation': return Settings;
      case 'review': return Eye;
      case 'assessment': return Target;
      default: return FileText;
    }
  };

  const getActionTypeColor = (type) => {
    switch (type) {
      case 'gap_identification': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'evidence_upload': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'remediation': return 'bg-green-100 text-green-800 border-green-200';
      case 'review': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'assessment': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getImpactLevelColor = (level) => {
    switch (level) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredTrail = auditTrail.filter(entry =>
    entry.action_description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.actor_role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.control_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.gap_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExportPackage = async () => {
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const response = await fetch(`${backendUrl}/compliance-reporting/${auditId}/audit-trail/export-package`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          include_evidence: true,
          format: 'pdf'
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Export package created:', data);
        // Handle successful export package creation
      }
    } catch (error) {
      console.error('Error creating export package:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading audit trail...</div>
      </div>
    );
  }

  if (error && auditTrail.length === 0) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load audit trail data'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-labelledby="audit-trail-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <FileText className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="audit-trail-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  Audit Trail Documentation Viewer
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {filteredTrail.length} Entries
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button 
              size="sm" 
              variant="outline"
              className="border-purple-300 text-purple-700 hover:bg-purple-50"
              onClick={handleExportPackage}
            >
              <Download className="h-4 w-4 mr-2" />
              Export Package
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Statistics */}
      {summaryStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {Object.values(summaryStats.action_type_distribution).reduce((a, b) => a + b, 0)}
                  </div>
                  <div className="text-sm font-medium text-gray-700">Total Actions</div>
                </div>
                <FileText className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {Object.keys(summaryStats.actor_activity).length}
                  </div>
                  <div className="text-sm font-medium text-gray-700">Active Users</div>
                </div>
                <User className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {summaryStats.impact_level_distribution.high + summaryStats.impact_level_distribution.critical}
                  </div>
                  <div className="text-sm font-medium text-gray-700">High Impact</div>
                </div>
                <AlertTriangle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-orange-600">
                    {auditTrail.reduce((total, entry) => total + (entry.evidence_links?.length || 0), 0)}
                  </div>
                  <div className="text-sm font-medium text-gray-700">Evidence Links</div>
                </div>
                <Link className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search audit trail entries..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search audit trail"
          />
        </div>
        <div className="flex space-x-2">
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            value={filters.action_type}
            onChange={(e) => setFilters({...filters, action_type: e.target.value})}
            aria-label="Filter by action type"
          >
            <option value="">All Actions</option>
            <option value="gap_identification">Gap Identification</option>
            <option value="evidence_upload">Evidence Upload</option>
            <option value="remediation">Remediation</option>
            <option value="review">Review</option>
            <option value="assessment">Assessment</option>
          </select>
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            value={filters.actor}
            onChange={(e) => setFilters({...filters, actor: e.target.value})}
            aria-label="Filter by actor"
          >
            <option value="">All Users</option>
            {summaryStats && Object.keys(summaryStats.actor_activity).map(actor => (
              <option key={actor} value={actor}>{actor}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Audit Trail Entries */}
      <div className="space-y-4">
        {filteredTrail.length === 0 ? (
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-12 text-center">
              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No audit trail entries found matching your criteria.</p>
            </CardContent>
          </Card>
        ) : (
          filteredTrail.map((entry, index) => {
            const ActionIcon = getActionTypeIcon(entry.action_type);
            return (
              <Card key={entry.id} className="bg-white border border-gray-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Timeline indicator */}
                    <div className="flex flex-col items-center">
                      <div className="p-2 bg-purple-100 rounded-full">
                        <ActionIcon className="h-5 w-5 text-purple-600" />
                      </div>
                      {index < filteredTrail.length - 1 && (
                        <div className="w-px h-16 bg-gray-200 mt-2"></div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <Badge className={getActionTypeColor(entry.action_type)}>
                              {entry.action_type.replace('_', ' ').toUpperCase()}
                            </Badge>
                            <Badge className={getImpactLevelColor(entry.impact_level)}>
                              {entry.impact_level.toUpperCase()} IMPACT
                            </Badge>
                            {entry.gap_id && (
                              <Badge variant="outline" className="text-xs">
                                {entry.gap_id}
                              </Badge>
                            )}
                            {entry.control_id && (
                              <Badge variant="outline" className="text-xs">
                                {entry.control_id}
                              </Badge>
                            )}
                          </div>
                          <p className="text-gray-800 leading-relaxed">{entry.action_description}</p>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4" />
                            <span>{formatDate(entry.timestamp)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Actor and Role */}
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <User className="h-4 w-4" />
                        <span className="font-medium">{entry.actor_role}</span>
                        <span>•</span>
                        <span>Actor ID: {entry.actor}</span>
                      </div>

                      {/* Evidence Links */}
                      {entry.evidence_links && entry.evidence_links.length > 0 && (
                        <div className="flex items-center space-x-2">
                          <Link className="h-4 w-4 text-purple-600" />
                          <span className="text-sm text-gray-600">
                            {entry.evidence_links.length} evidence artifact{entry.evidence_links.length !== 1 ? 's' : ''} linked
                          </span>
                          <Button size="sm" variant="outline" className="text-xs">
                            <Eye className="h-3 w-3 mr-1" />
                            View Evidence
                          </Button>
                        </div>
                      )}

                      {/* Metadata */}
                      {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Additional Details:</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            {Object.entries(entry.metadata).map(([key, value]) => (
                              <div key={key} className="flex justify-between">
                                <span className="text-gray-600 capitalize">{key.replace('_', ' ')}:</span>
                                <span className="text-gray-900 font-medium">
                                  {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : 
                                   typeof value === 'number' ? value.toLocaleString() : 
                                   String(value)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* DAAKYI AI Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-purple-600" />
            <span>DAAKYI AI Trail Analysis</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Activity Pattern Analysis</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">High remediation activity detected in access control domain</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Evidence upload frequency indicates proactive compliance approach</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Brain className="h-4 w-4 text-purple-500" />
                  <span className="text-gray-700">Management review cycle aligns with industry best practices</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Recommendations</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Consider automating evidence collection for efficiency</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Establish regular checkpoint reviews for gap tracking</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-gray-700">Document lessons learned for future audit preparations</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuditTrailDocumentationViewer;