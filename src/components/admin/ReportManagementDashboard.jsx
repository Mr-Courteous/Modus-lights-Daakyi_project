import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Plus, 
  Eye,
  Trash2,
  RefreshCw,
  Filter,
  Calendar,
  BarChart3,
  Settings,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import DaakyiButton from '../ui/DaakyiButton';
import { DaakyiCardSkeleton } from '../ui/DaakyiLoader';
import { useAuth } from '../../context/AuthContext';
import ReportGenerationModal from './ReportGenerationModal';

/**
 * Report Management Dashboard
 * Admin interface for managing Tokuro AI-powered reports
 * 
 * Features:
 * - Report generation interface
 * - Real-time progress tracking
 * - Multi-format export management
 * - Template management
 * - Analytics and usage tracking
 * - Report history and downloads
 */

const ReportManagementDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  // Mock data for development
  const mockReports = [
    {
      id: '1',
      name: 'Q4 2024 Compliance Assessment Report',
      report_type: 'assessment_summary',
      report_format: 'pdf',
      status: 'completed',
      progress_percentage: 100,
      created_at: new Date('2024-12-15T10:30:00'),
      generation_completed_at: new Date('2024-12-15T10:35:00'),
      file_size_bytes: 2547328,
      download_url: '/api/reports/1/download',
      created_by_name: 'John Admin',
      include_tokuro_ai: true
    },
    {
      id: '2',
      name: 'Executive Security Overview',
      report_type: 'executive_summary',
      report_format: 'pptx',
      status: 'generating',
      progress_percentage: 65,
      created_at: new Date('2024-12-15T11:00:00'),
      generation_started_at: new Date('2024-12-15T11:02:00'),
      created_by_name: 'Jane Leadership',
      include_tokuro_ai: true
    },
    {
      id: '3',
      name: 'Framework Compliance Analysis',
      report_type: 'framework_analysis',
      report_format: 'xlsx',
      status: 'pending',
      progress_percentage: 0,
      created_at: new Date('2024-12-15T11:15:00'),
      created_by_name: 'Mike Analyst',
      include_tokuro_ai: true
    },
    {
      id: '4',
      name: 'Risk Assessment Report',
      report_type: 'tokuro_ai_insights',
      report_format: 'pdf',
      status: 'failed',
      progress_percentage: 45,
      error_message: 'Template not found',
      created_at: new Date('2024-12-15T09:45:00'),
      created_by_name: 'Sarah Auditor',
      include_tokuro_ai: true
    }
  ];

  const mockAnalytics = {
    total_reports: 24,
    reports_by_type: {
      'assessment_summary': 10,
      'executive_summary': 6,
      'framework_analysis': 4,
      'tokuro_ai_insights': 4
    },
    reports_by_format: {
      'pdf': 12,
      'pptx': 8,
      'xlsx': 3,
      'docx': 1
    },
    reports_by_status: {
      'completed': 18,
      'generating': 2,
      'pending': 1,
      'failed': 3
    },
    average_generation_time_seconds: 240,
    tokuro_ai_usage_percentage: 87.5
  };

  useEffect(() => {
    fetchReports();
    fetchAnalytics();
  }, [selectedFilter]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      let filteredReports = mockReports;
      if (selectedFilter !== 'all') {
        filteredReports = mockReports.filter(report => report.status === selectedFilter);
      }
      
      setReports(filteredReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      setAnalytics(mockAnalytics);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchReports();
    await fetchAnalytics();
    setRefreshing(false);
  };

  const handleDownload = async (reportId, filename) => {
    try {
      // Simulate download
      console.log(`Downloading report ${reportId}: ${filename}`);
      // In real implementation: window.open(`/api/reports/${reportId}/download`);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const handleDelete = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;
    
    try {
      // Simulate API call
      console.log(`Deleting report ${reportId}`);
      setReports(reports.filter(report => report.id !== reportId));
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleSubmitReport = async (reportData) => {
    try {
      // Simulate API call to generate report
      console.log('Generating report:', reportData);
      
      // In real implementation, this would call:
      // const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/reports/generate`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(reportData)
      // });
      
      // Create mock report entry
      const newReport = {
        id: Date.now().toString(),
        name: reportData.name,
        description: reportData.description,
        report_type: reportData.report_type,
        report_format: reportData.report_format,
        status: 'generating',
        progress_percentage: 0,
        created_at: new Date(),
        created_by_name: user.full_name,
        include_tokuro_ai: reportData.include_tokuro_ai
      };
      
      // Add to reports list
      setReports(prev => [newReport, ...prev]);
      
      // Simulate progress updates
      setTimeout(() => {
        setReports(prev => prev.map(r => 
          r.id === newReport.id 
            ? { ...r, progress_percentage: 30 }
            : r
        ));
      }, 2000);
      
      setTimeout(() => {
        setReports(prev => prev.map(r => 
          r.id === newReport.id 
            ? { ...r, progress_percentage: 65 }
            : r
        ));
      }, 5000);
      
      setTimeout(() => {
        setReports(prev => prev.map(r => 
          r.id === newReport.id 
            ? { 
                ...r, 
                progress_percentage: 100,
                status: 'completed',
                generation_completed_at: new Date(),
                file_size_bytes: Math.floor(Math.random() * 5000000) + 1000000,
                download_url: `/api/reports/${newReport.id}/download`
              }
            : r
        ));
      }, 8000);
      
    } catch (error) {
      console.error('Report generation failed:', error);
      throw error;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" style={{ color: 'var(--daakyi-success)' }} />;
      case 'generating':
        return <RefreshCw className="w-4 h-4 animate-spin" style={{ color: 'var(--daakyi-primary)' }} />;
      case 'pending':
        return <Clock className="w-4 h-4" style={{ color: 'var(--daakyi-accent)' }} />;
      case 'failed':
        return <XCircle className="w-4 h-4" style={{ color: 'var(--daakyi-error)' }} />;
      default:
        return <AlertCircle className="w-4 h-4" style={{ color: 'var(--daakyi-text-muted)' }} />;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { bg: 'var(--daakyi-success)', text: 'Completed' },
      generating: { bg: 'var(--daakyi-primary)', text: 'Generating' },
      pending: { bg: 'var(--daakyi-accent)', text: 'Pending' },
      failed: { bg: 'var(--daakyi-error)', text: 'Failed' },
      downloaded: { bg: 'var(--daakyi-info)', text: 'Downloaded' }
    };
    
    const config = statusConfig[status] || { bg: 'var(--daakyi-text-muted)', text: status };
    
    return (
      <Badge 
        style={{ backgroundColor: config.bg, color: 'white' }}
      >
        {config.text}
      </Badge>
    );
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <DaakyiCardSkeleton showAvatar={false} lines={3} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <DaakyiCardSkeleton key={i} showAvatar={false} lines={2} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 
            className="text-3xl font-bold"
            style={{ color: 'var(--daakyi-text)' }}
          >
            Report Management
          </h1>
          <p 
            className="text-lg mt-2"
            style={{ color: 'var(--daakyi-text-secondary)' }}
          >
            Tokuro AI-powered report generation and management dashboard
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge 
            className="px-3 py-1 text-sm font-medium flex items-center"
            style={{
              backgroundColor: 'var(--daakyi-primary)',
              color: 'white'
            }}
          >
            <Zap className="w-3 h-3 mr-1" />
            Powered by Tokuro AI
          </Badge>
          <DaakyiButton 
            variant="secondary" 
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </DaakyiButton>
          <DaakyiButton variant="primary" onClick={() => setShowCreateModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Generate Report
          </DaakyiButton>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Total Reports
                </p>
                <p 
                  className="text-3xl font-bold mt-2"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  {analytics.total_reports || 0}
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-primary)20' }}
              >
                <FileText 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-primary)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Tokuro AI Usage
                </p>
                <p 
                  className="text-3xl font-bold mt-2"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  {analytics.tokuro_ai_usage_percentage || 0}%
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-success)20' }}
              >
                <Zap 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-success)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Avg Generation Time
                </p>
                <p 
                  className="text-3xl font-bold mt-2"
                  style={{ color: 'var(--daakyi-accent)' }}
                >
                  {formatDuration(analytics.average_generation_time_seconds || 0)}
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-accent)20' }}
              >
                <Clock 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-accent)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="daakyi-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm font-medium"
                  style={{ color: 'var(--daakyi-text-secondary)' }}
                >
                  Success Rate
                </p>
                <p 
                  className="text-3xl font-bold mt-2"
                  style={{ color: 'var(--daakyi-success)' }}
                >
                  {analytics.reports_by_status 
                    ? Math.round((analytics.reports_by_status.completed / analytics.total_reports) * 100)
                    : 0}%
                </p>
              </div>
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: 'var(--daakyi-success)20' }}
              >
                <CheckCircle 
                  className="w-6 h-6"
                  style={{ color: 'var(--daakyi-success)' }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="daakyi-card">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Filter 
                className="w-5 h-5" 
                style={{ color: 'var(--daakyi-primary)' }} 
              />
              <div className="flex items-center space-x-2">
                {['all', 'completed', 'generating', 'pending', 'failed'].map((filter) => (
                  <DaakyiButton
                    key={filter}
                    variant={selectedFilter === filter ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setSelectedFilter(filter)}
                  >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                    {filter !== 'all' && analytics.reports_by_status?.[filter] && (
                      <Badge 
                        className="ml-2 text-xs"
                        style={{ 
                          backgroundColor: selectedFilter === filter ? 'white' : 'var(--daakyi-primary)',
                          color: selectedFilter === filter ? 'var(--daakyi-primary)' : 'white'
                        }}
                      >
                        {analytics.reports_by_status[filter]}
                      </Badge>
                    )}
                  </DaakyiButton>
                ))}
              </div>
            </div>
            <div className="text-sm" style={{ color: 'var(--daakyi-text-muted)' }}>
              Showing {reports.length} reports
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card className="daakyi-card">
        <CardHeader>
          <CardTitle 
            className="flex items-center"
            style={{ color: 'var(--daakyi-text)' }}
          >
            <BarChart3 className="w-5 h-5 mr-2" />
            Report Generation History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--daakyi-border)' }}>
                  <th className="text-left p-3 font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>Report</th>
                  <th className="text-center p-3 font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>Type</th>
                  <th className="text-center p-3 font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>Format</th>
                  <th className="text-center p-3 font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>Status</th>
                  <th className="text-center p-3 font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>Progress</th>
                  <th className="text-center p-3 font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>Size</th>
                  <th className="text-center p-3 font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>Created</th>
                  <th className="text-center p-3 font-medium" style={{ color: 'var(--daakyi-text-secondary)' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className="border-b hover:bg-gray-50" style={{ borderColor: 'var(--daakyi-border)' }}>
                    <td className="p-3">
                      <div>
                        <div 
                          className="font-medium flex items-center"
                          style={{ color: 'var(--daakyi-text)' }}
                        >
                          {getStatusIcon(report.status)}
                          <span className="ml-2">{report.name}</span>
                          {report.include_tokuro_ai && (
                            <Zap className="w-3 h-3 ml-2" style={{ color: 'var(--daakyi-accent)' }} />
                          )}
                        </div>
                        <div 
                          className="text-sm"
                          style={{ color: 'var(--daakyi-text-muted)' }}
                        >
                          by {report.created_by_name}
                        </div>
                        {report.error_message && (
                          <div 
                            className="text-xs mt-1"
                            style={{ color: 'var(--daakyi-error)' }}
                          >
                            Error: {report.error_message}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <Badge variant="outline">
                        {report.report_type.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="p-3 text-center">
                      <Badge 
                        style={{ 
                          backgroundColor: 'var(--daakyi-secondary)20',
                          color: 'var(--daakyi-secondary)'
                        }}
                      >
                        {report.report_format.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="p-3 text-center">
                      {getStatusBadge(report.status)}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <div 
                          className="w-24 bg-gray-200 rounded-full h-2"
                        >
                          <div 
                            className="h-2 rounded-full transition-all duration-300"
                            style={{ 
                              width: `${report.progress_percentage}%`,
                              backgroundColor: report.status === 'failed' ? 'var(--daakyi-error)' : 'var(--daakyi-success)'
                            }}
                          ></div>
                        </div>
                        <span 
                          className="text-xs"
                          style={{ color: 'var(--daakyi-text-muted)' }}
                        >
                          {report.progress_percentage}%
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-center" style={{ color: 'var(--daakyi-text)' }}>
                      {formatFileSize(report.file_size_bytes)}
                    </td>
                    <td className="p-3 text-center" style={{ color: 'var(--daakyi-text)' }}>
                      {report.created_at.toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center space-x-2">
                        {report.status === 'completed' && (
                          <DaakyiButton
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(report.id, report.name)}
                          >
                            <Download className="w-4 h-4" />
                          </DaakyiButton>
                        )}
                        <DaakyiButton
                          variant="ghost"
                          size="sm"
                          onClick={() => console.log('View report details:', report.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </DaakyiButton>
                        <DaakyiButton
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(report.id)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </DaakyiButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {reports.length === 0 && (
            <div className="text-center py-8">
              <FileText 
                className="w-16 h-16 mx-auto mb-4"
                style={{ color: 'var(--daakyi-text-muted)' }}
              />
              <h3 
                className="text-lg font-medium"
                style={{ color: 'var(--daakyi-text)' }}
              >
                No reports found
              </h3>
              <p 
                className="text-sm mt-2"
                style={{ color: 'var(--daakyi-text-muted)' }}
              >
                {selectedFilter === 'all' 
                  ? 'Start by generating your first report'
                  : `No reports with status: ${selectedFilter}`
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Report Generation Modal */}
      <ReportGenerationModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleSubmitReport}
      />
    </div>
  );

};

export default ReportManagementDashboard;