import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { 
  FileText, 
  Download, 
  Plus,
  Settings,
  Eye,
  Edit3,
  Copy,
  Trash2,
  Filter,
  Calendar,
  Users,
  Shield,
  BarChart3,
  Zap,
  Layout,
  Image,
  FileImage,
  Table,
  List,
  PieChart,
  Activity,
  CheckCircle,
  Clock,
  Star,
  Bookmark
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/use-toast';
import ReportTemplateLibrary from './ReportTemplateLibrary';
import CustomReportBuilder from './CustomReportBuilder';
import ReportPreview from './ReportPreview';
import ExportOptionsModal from './ExportOptionsModal';

const ReportBuilderDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('templates'); // 'templates', 'builder', 'preview', 'history'
  const [savedReports, setSavedReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportHistory, setReportHistory] = useState([]);
  const [showExportModal, setShowExportModal] = useState(false);
  const [filters, setFilters] = useState({
    framework: 'all',
    dateRange: '6m',
    reportType: 'all',
    status: 'all'
  });

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    setLoading(true);
    
    try {
      // Mock data - in real implementation, this would fetch from backend
      const mockSavedReports = [
        {
          id: 'rpt-001',
          name: 'Q4 2025 NIST CSF Executive Summary',
          type: 'executive',
          framework: 'NIST CSF 2.0',
          status: 'completed',
          lastGenerated: '2025-01-26T10:30:00Z',
          createdBy: user.name,
          description: 'Comprehensive executive summary for NIST Cybersecurity Framework compliance',
          sections: ['executive_summary', 'compliance_heatmap', 'risk_matrix', 'remediation_timeline', 'ai_insights'],
          customizations: {
            includeLogo: true,
            includeSignature: true,
            watermark: 'CONFIDENTIAL',
            colorScheme: 'daakyi'
          },
          exportFormats: ['PDF', 'DOCX'],
          recipients: ['john.doe@company.com', 'ceo@company.com'],
          scheduledGeneration: 'monthly'
        },
        {
          id: 'rpt-002',
          name: 'ISO 27001:2022 Internal Audit Report',
          type: 'audit',
          framework: 'ISO 27001:2022',
          status: 'draft',
          lastGenerated: '2025-01-25T14:15:00Z',
          createdBy: 'Sarah Johnson',
          description: 'Internal audit findings and compliance verification for ISO 27001 certification',
          sections: ['audit_scope', 'findings_summary', 'compliance_heatmap', 'non_conformities', 'corrective_actions'],
          customizations: {
            includeLogo: true,
            includeSignature: false,
            watermark: 'DRAFT',
            colorScheme: 'professional'
          },
          exportFormats: ['PDF', 'XLSX'],
          recipients: ['audit.team@company.com'],
          scheduledGeneration: 'quarterly'
        },
        {
          id: 'rpt-003',
          name: 'SOC 2 Type II Readiness Assessment',
          type: 'assessment',
          framework: 'SOC 2',
          status: 'in_progress',
          lastGenerated: '2025-01-24T09:45:00Z',
          createdBy: 'Mike Chen',
          description: 'Pre-audit assessment for SOC 2 Type II certification readiness',
          sections: ['assessment_overview', 'trust_criteria_analysis', 'gap_analysis', 'remediation_plan'],
          customizations: {
            includeLogo: true,
            includeSignature: true,
            watermark: 'CONFIDENTIAL',
            colorScheme: 'daakyi'
          },
          exportFormats: ['PDF'],
          recipients: ['compliance@company.com'],
          scheduledGeneration: 'on_demand'
        },
        {
          id: 'rpt-004',
          name: 'GDPR Compliance Status Report',
          type: 'compliance',
          framework: 'GDPR',
          status: 'completed',
          lastGenerated: '2025-01-23T16:20:00Z',
          createdBy: 'Lisa Davis',
          description: 'Quarterly GDPR compliance status and data protection impact assessment',
          sections: ['gdpr_overview', 'data_processing_inventory', 'privacy_impact_assessment', 'breach_incidents', 'training_records'],
          customizations: {
            includeLogo: true,
            includeSignature: true,
            watermark: 'RESTRICTED',
            colorScheme: 'professional'
          },
          exportFormats: ['PDF', 'DOCX'],
          recipients: ['dpo@company.com', 'legal@company.com'],
          scheduledGeneration: 'quarterly'
        },
        {
          id: 'rpt-005',
          name: 'Multi-Framework Remediation Dashboard',
          type: 'remediation',
          framework: 'Multi-Framework',
          status: 'completed',
          lastGenerated: '2025-01-26T08:00:00Z',
          createdBy: user.name,
          description: 'Cross-framework remediation tracking and progress analysis',
          sections: ['remediation_summary', 'gantt_timeline', 'risk_reduction_metrics', 'team_performance', 'ai_recommendations'],
          customizations: {
            includeLogo: true,
            includeSignature: false,
            watermark: 'INTERNAL USE',
            colorScheme: 'daakyi'
          },
          exportFormats: ['PDF', 'XLSX'],
          recipients: ['remediation.team@company.com'],
          scheduledGeneration: 'weekly'
        }
      ];

      const mockReportHistory = [
        {
          id: 'hist-001',
          reportId: 'rpt-001',
          reportName: 'Q4 2025 NIST CSF Executive Summary',
          generatedAt: '2025-01-26T10:30:00Z',
          generatedBy: user.name,
          exportFormat: 'PDF',
          fileSize: '2.4 MB',
          downloadCount: 12,
          status: 'success'
        },
        {
          id: 'hist-002',
          reportId: 'rpt-002',
          reportName: 'ISO 27001:2022 Internal Audit Report',
          generatedAt: '2025-01-25T14:15:00Z',
          generatedBy: 'Sarah Johnson',
          exportFormat: 'XLSX',
          fileSize: '1.8 MB',
          downloadCount: 7,
          status: 'success'
        },
        {
          id: 'hist-003',
          reportId: 'rpt-004',
          reportName: 'GDPR Compliance Status Report',
          generatedAt: '2025-01-23T16:20:00Z',
          generatedBy: 'Lisa Davis',
          exportFormat: 'PDF',
          fileSize: '3.1 MB',
          downloadCount: 15,
          status: 'success'
        }
      ];

      setSavedReports(mockSavedReports);
      setReportHistory(mockReportHistory);
      setLoading(false);

    } catch (error) {
      console.error('Error loading report data:', error);
      toast({
        title: "Failed to load reports",
        description: "Please try refreshing the page",
        variant: "destructive"
      });
      setLoading(false);
    }
  };

  const handleCreateNewReport = () => {
    setSelectedReport(null);
    setActiveView('builder');
  };

  const handleEditReport = (report) => {
    setSelectedReport(report);
    setActiveView('builder');
  };

  const handlePreviewReport = (report) => {
    setSelectedReport(report);
    setActiveView('preview');
  };

  const handleExportReport = (report) => {
    setSelectedReport(report);
    setShowExportModal(true);
  };

  const handleDuplicateReport = async (report) => {
    try {
      const duplicatedReport = {
        ...report,
        id: `rpt-${Date.now()}`,
        name: `${report.name} (Copy)`,
        status: 'draft',
        lastGenerated: new Date().toISOString(),
        createdBy: user.name
      };

      setSavedReports(prev => [duplicatedReport, ...prev]);
      
      toast({
        title: "Report duplicated",
        description: `"${duplicatedReport.name}" has been created successfully`
      });
    } catch (error) {
      toast({
        title: "Duplication failed",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const handleDeleteReport = async (reportId) => {
    try {
      setSavedReports(prev => prev.filter(report => report.id !== reportId));
      
      toast({
        title: "Report deleted",
        description: "The report has been removed successfully"
      });
    } catch (error) {
      toast({
        title: "Deletion failed",
        description: "Please try again later",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-600 text-white';
      case 'in_progress': return 'bg-blue-600 text-white';
      case 'draft': return 'bg-yellow-600 text-white';
      case 'error': return 'bg-red-600 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'executive': return <Star className="h-4 w-4" />;
      case 'audit': return <Shield className="h-4 w-4" />;
      case 'assessment': return <CheckCircle className="h-4 w-4" />;
      case 'compliance': return <FileText className="h-4 w-4" />;
      case 'remediation': return <Activity className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const filteredReports = savedReports.filter(report => {
    const frameworkMatch = filters.framework === 'all' || report.framework.toLowerCase().includes(filters.framework.toLowerCase());
    const typeMatch = filters.reportType === 'all' || report.type === filters.reportType;
    const statusMatch = filters.status === 'all' || report.status === filters.status;
    
    // Date filtering
    const dateMatch = (() => {
      if (filters.dateRange === 'all') return true;
      const reportDate = new Date(report.lastGenerated);
      const now = new Date();
      const daysAgo = {
        '7d': 7,
        '30d': 30,
        '3m': 90,
        '6m': 180
      }[filters.dateRange];
      
      if (daysAgo) {
        const cutoffDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
        return reportDate >= cutoffDate;
      }
      return true;
    })();
    
    return frameworkMatch && typeMatch && statusMatch && dateMatch;
  });

  const reportStats = {
    total: savedReports.length,
    completed: savedReports.filter(r => r.status === 'completed').length,
    draft: savedReports.filter(r => r.status === 'draft').length,
    inProgress: savedReports.filter(r => r.status === 'in_progress').length,
    totalDownloads: reportHistory.reduce((acc, hist) => acc + hist.downloadCount, 0)
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <FileText className="h-12 w-12 text-blue-600 animate-pulse mx-auto" />
          <div className="text-xl font-medium text-slate-900">Loading Report Builder...</div>
          <div className="text-sm text-gray-600">Powered by DAAKYI CompaaS</div>
        </div>
      </div>
    );
  }

  // Render different views based on activeView
  if (activeView === 'templates') {
    return (
      <ReportTemplateLibrary 
        onSelectTemplate={(template) => {
          setSelectedReport(template);
          setActiveView('builder');
        }}
        onBackToDashboard={() => setActiveView('dashboard')}
      />
    );
  }

  if (activeView === 'builder') {
    return (
      <CustomReportBuilder
        report={selectedReport}
        onSave={(updatedReport) => {
          if (selectedReport) {
            setSavedReports(prev => prev.map(r => r.id === updatedReport.id ? updatedReport : r));
          } else {
            setSavedReports(prev => [updatedReport, ...prev]);
          }
          setActiveView('dashboard');
          toast({
            title: "Report saved",
            description: "Your report configuration has been saved successfully"
          });
        }}
        onCancel={() => setActiveView('dashboard')}
        onPreview={(report) => {
          setSelectedReport(report);
          setActiveView('preview');
        }}
      />
    );
  }

  if (activeView === 'preview') {
    return (
      <ReportPreview
        report={selectedReport}
        onBack={() => setActiveView('dashboard')}
        onEdit={() => setActiveView('builder')}
        onExport={() => setShowExportModal(true)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-r from-purple-600 to-blue-700 rounded-xl">
                <FileText className="h-8 w-8 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Report Builder & Export Engine</h1>
                <p className="text-lg text-gray-600">Generate customizable compliance reports with DAAKYI AI insights</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                onClick={() => setActiveView('templates')}
                variant="outline" 
                size="sm"
                className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Browse report templates"
              >
                <Layout className="h-4 w-4 mr-2" />
                Templates
              </Button>
              <Button 
                onClick={handleCreateNewReport}
                className="bg-purple-600 hover:bg-purple-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                aria-label="Create new custom report"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Report
              </Button>
            </div>
          </div>

          {/* AI-Powered Reporting Banner */}
          <Alert className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200" role="banner" aria-label="AI reporting capabilities">
            <Zap className="h-5 w-5 text-purple-600" aria-hidden="true" />
            <AlertDescription className="text-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900">AI-Enhanced Report Generation Active</div>
                  <div className="mt-1">
                    Advanced analytics integration with auto-generated executive insights, compliance heatmaps, and remediation timelines.
                  </div>
                </div>
                <Badge className="bg-purple-600 text-white">
                  <Activity className="h-3 w-3 mr-1" />
                  LIVE
                </Badge>
              </div>
            </AlertDescription>
          </Alert>
        </div>

        {/* Statistics Overview */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center space-x-2">
              <BarChart3 className="h-6 w-6 text-purple-600" aria-hidden="true" />
              <span>Report Generation Overview</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4" role="group" aria-label="Report statistics">
              <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200" aria-label="Total reports">
                <div className="text-2xl font-bold text-blue-600">{reportStats.total}</div>
                <div className="text-sm text-gray-600">Total Reports</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200" aria-label="Completed reports">
                <div className="text-2xl font-bold text-green-600">{reportStats.completed}</div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200" aria-label="Draft reports">
                <div className="text-2xl font-bold text-yellow-600">{reportStats.draft}</div>
                <div className="text-sm text-gray-600">Drafts</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200" aria-label="In progress reports">
                <div className="text-2xl font-bold text-purple-600">{reportStats.inProgress}</div>
                <div className="text-sm text-gray-600">In Progress</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg border border-gray-200" aria-label="Total downloads">
                <div className="text-2xl font-bold text-slate-900">{reportStats.totalDownloads}</div>
                <div className="text-sm text-gray-600">Downloads</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters */}
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-600" aria-hidden="true" />
                  <span className="text-sm font-medium text-gray-600">Filters:</span>
                </div>
                
                <Select value={filters.framework} onValueChange={(value) => setFilters(prev => ({...prev, framework: value}))}>
                  <SelectTrigger className="w-40 h-8">
                    <SelectValue placeholder="Framework" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Frameworks</SelectItem>
                    <SelectItem value="nist">NIST CSF</SelectItem>
                    <SelectItem value="iso27001">ISO 27001</SelectItem>
                    <SelectItem value="soc2">SOC 2</SelectItem>
                    <SelectItem value="gdpr">GDPR</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.reportType} onValueChange={(value) => setFilters(prev => ({...prev, reportType: value}))}>
                  <SelectTrigger className="w-32 h-8">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="executive">Executive</SelectItem>
                    <SelectItem value="audit">Audit</SelectItem>
                    <SelectItem value="assessment">Assessment</SelectItem>
                    <SelectItem value="compliance">Compliance</SelectItem>
                    <SelectItem value="remediation">Remediation</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({...prev, status: value}))}>
                  <SelectTrigger className="w-32 h-8">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.dateRange} onValueChange={(value) => setFilters(prev => ({...prev, dateRange: value}))}>
                  <SelectTrigger className="w-32 h-8">
                    <SelectValue placeholder="Date Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="3m">Last 3 months</SelectItem>
                    <SelectItem value="6m">Last 6 months</SelectItem>
                    <SelectItem value="all">All time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="text-sm text-gray-600">
                Showing {filteredReports.length} of {savedReports.length} reports
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredReports.map((report) => (
            <Card key={report.id} className="bg-white border border-gray-200 hover:border-purple-300 transition-all duration-300 hover:shadow-lg">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(report.type)}
                        <h3 className="text-lg font-semibold text-slate-900 line-clamp-1">{report.name}</h3>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {report.framework}
                        </Badge>
                        <Badge className={getStatusColor(report.status)}>
                          {report.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {report.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">{report.description}</p>
                    </div>
                    
                    <div className="flex items-center space-x-1 ml-4">
                      <Button
                        onClick={() => handlePreviewReport(report)}
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        aria-label={`Preview ${report.name}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        onClick={() => handleEditReport(report)}
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        aria-label={`Edit ${report.name}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        onClick={() => handleDuplicateReport(report)}
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        aria-label={`Duplicate ${report.name}`}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        onClick={() => handleDeleteReport(report.id)}
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                        aria-label={`Delete ${report.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-gray-500" aria-hidden="true" />
                      <div>
                        <span className="font-medium text-gray-600">Created by:</span>
                        <div className="text-slate-900">{report.createdBy}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-500" aria-hidden="true" />
                      <div>
                        <span className="font-medium text-gray-600">Last generated:</span>
                        <div className="text-slate-900">
                          {new Date(report.lastGenerated).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sections */}
                  <div className="space-y-2">
                    <span className="text-sm font-medium text-gray-600">Report Sections:</span>
                    <div className="flex flex-wrap gap-1">
                      {report.sections.slice(0, 3).map((section, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {section.replace('_', ' ')}
                        </Badge>
                      ))}
                      {report.sections.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{report.sections.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-2 text-xs text-gray-600">
                      <div className="flex items-center space-x-1">
                        <FileText className="h-3 w-3" />
                        <span>{report.exportFormats.join(', ')}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span className="capitalize">{report.scheduledGeneration.replace('_', ' ')}</span>
                      </div>
                    </div>
                    
                    <Button
                      onClick={() => handleExportReport(report)}
                      size="sm"
                      className="bg-purple-600 hover:bg-purple-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                      aria-label={`Export ${report.name}`}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredReports.length === 0 && (
          <Card className="bg-white border border-gray-200">
            <CardContent className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No Reports Found</h3>
              <p className="text-gray-600 mb-4">
                {savedReports.length === 0 
                  ? 'Get started by creating your first compliance report or browsing our template library.'
                  : 'No reports match your current filters. Try adjusting the filters above.'}
              </p>
              <div className="flex items-center justify-center space-x-3">
                <Button 
                  onClick={handleCreateNewReport}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Report
                </Button>
                <Button 
                  onClick={() => setActiveView('templates')}
                  variant="outline"
                >
                  <Layout className="h-4 w-4 mr-2" />
                  Browse Templates
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Export Modal */}
        {showExportModal && selectedReport && (
          <ExportOptionsModal
            report={selectedReport}
            onClose={() => setShowExportModal(false)}
            onExport={(exportOptions) => {
              console.log('Exporting report with options:', exportOptions);
              toast({
                title: "Report export started",
                description: `${selectedReport.name} is being generated in ${exportOptions.format} format`
              });
              setShowExportModal(false);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default ReportBuilderDashboard;