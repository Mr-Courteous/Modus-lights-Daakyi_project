import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Download,
  FileText,
  Image,
  FileSpreadsheet,
  Presentation,
  Lock,
  Shield,
  Eye,
  Settings,
  CheckCircle,
  Clock,
  AlertTriangle,
  Zap,
  Brain,
  Palette,
  Mail,
  User,
  Calendar,
  History
} from 'lucide-react';

const MultiFormatExportInterface = ({ auditId, reportId }) => {
  const [exportJobs, setExportJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [exportSettings, setExportSettings] = useState({
    format: 'pdf',
    password_protection: false,
    password: '',
    watermark: 'CONFIDENTIAL',
    digital_signature: false,
    orientation: 'portrait',
    quality: 'high',
    include_attachments: true,
    include_metadata: true
  });
  const [activeTab, setActiveTab] = useState('formats');

  useEffect(() => {
    fetchExportJobs();
  }, []);

  const fetchExportJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const response = await fetch(`${backendUrl}/compliance-reporting/exports/jobs?audit_id=${auditId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setExportJobs(data.jobs || []);
    } catch (error) {
      console.error('Error fetching export jobs:', error);
      setError(error.message);
      
      // Fallback to mock data for development
      setExportJobs(getMockExportJobs());
    } finally {
      setLoading(false);
    }
  };

  const getMockExportJobs = () => [
    {
      id: "export-001",
      report_id: reportId || "report-123",
      template_id: "template-executive-001",
      export_format: "pdf",
      status: "completed",
      file_path: "/exports/executive-summary-2025-01.pdf",
      file_size: 2457600,
      password_protected: true,
      watermark: "CONFIDENTIAL",
      digital_signature: false,
      requested_by: "user-123",
      started_at: "2025-01-26T10:30:00Z",
      completed_at: "2025-01-26T10:32:15Z",
      download_expires_at: "2025-02-02T10:32:15Z",
      progress: 100
    },
    {
      id: "export-002", 
      report_id: reportId || "report-123",
      template_id: "template-auditor-002",
      export_format: "xlsx",
      status: "processing",
      password_protected: false,
      watermark: "AUDIT CONFIDENTIAL",
      digital_signature: true,
      requested_by: "user-456",
      started_at: "2025-01-26T11:00:00Z",
      progress: 75
    },
    {
      id: "export-003",
      report_id: reportId || "report-123", 
      template_id: "template-technical-003",
      export_format: "docx",
      status: "queued",
      password_protected: false,
      watermark: "INTERNAL USE",
      digital_signature: false,
      requested_by: "user-789",
      progress: 0
    }
  ];

  const handleExport = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const backendUrl = process.env.REACT_APP_BACKEND_URL || '/api';
      const response = await fetch(`${backendUrl}/compliance-reporting/exports/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          report_id: reportId || "report-123",
          export_format: exportSettings.format,
          password_protection: exportSettings.password_protection,
          password: exportSettings.password_protection ? exportSettings.password : null,
          watermark: exportSettings.watermark,
          digital_signature: exportSettings.digital_signature,
          orientation: exportSettings.orientation,
          parameters: {
            quality: exportSettings.quality,
            include_attachments: exportSettings.include_attachments,
            include_metadata: exportSettings.include_metadata
          }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Add the new job to the list
      const newJob = {
        id: data.export_id,
        report_id: reportId || "report-123",
        export_format: exportSettings.format,
        status: "queued",
        password_protected: exportSettings.password_protection,
        watermark: exportSettings.watermark,
        digital_signature: exportSettings.digital_signature,
        requested_by: "current-user",
        started_at: new Date().toISOString(),
        progress: 0
      };
      
      setExportJobs([newJob, ...exportJobs]);
      
      // Simulate progress updates
      setTimeout(() => {
        setExportJobs(prev => prev.map(job => 
          job.id === newJob.id ? {...job, status: "processing", progress: 25} : job
        ));
      }, 1000);
      
      setTimeout(() => {
        setExportJobs(prev => prev.map(job => 
          job.id === newJob.id ? {...job, progress: 75} : job
        ));
      }, 3000);
      
      setTimeout(() => {
        setExportJobs(prev => prev.map(job => 
          job.id === newJob.id ? {
            ...job, 
            status: "completed", 
            progress: 100,
            completed_at: new Date().toISOString(),
            file_size: 1850000,
            download_expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
          } : job
        ));
      }, 5000);
      
    } catch (error) {
      console.error('Error initiating export:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getFormatIcon = (format) => {
    switch (format) {
      case 'pdf': return FileText;
      case 'docx': return FileText;
      case 'xlsx': return FileSpreadsheet;
      case 'pptx': return Presentation;
      default: return FileText;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'processing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'queued': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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

  return (
    <div className="space-y-6" role="main" aria-labelledby="export-interface-heading">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <Download className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 id="export-interface-heading" className="text-2xl font-bold text-[#1a1b3a]">
                  Multi-Format Export Interface
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                    <Brain className="h-3 w-3 mr-1" />
                    DAAKYI AI Enhanced
                  </Badge>
                  <Badge variant="outline" className="text-gray-700 border-gray-300">
                    {exportJobs.length} Export Jobs
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">
              Secure • Watermarked • Digital Signatures
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50 p-4 shadow-apple-sm">
        <div className="flex items-center justify-start space-x-1 overflow-x-auto scrollbar-hide" role="tablist" aria-label="Export interface sections">
          {[
            { id: 'formats', name: 'Export Formats', icon: Download },
            { id: 'templates', name: 'Templates', icon: FileText },
            { id: 'schedule', name: 'Scheduling', icon: Calendar },
            { id: 'history', name: 'Export History', icon: History }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`
                group relative inline-flex items-center justify-center whitespace-nowrap px-4 py-2.5 text-sm font-medium 
                transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 
                focus-visible:ring-purple-500 focus-visible:ring-offset-1 rounded-lg min-h-[2.75rem]
                ${activeTab === tab.id
                  ? 'bg-white text-purple-700 shadow-apple-sm border border-purple-200/50 ring-1 ring-purple-100' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 border border-transparent hover:border-gray-200/50'
                }
                backdrop-blur-sm
              `}
            >
              {activeTab === tab.id && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-50/80 to-blue-50/80 rounded-lg border border-purple-200/30" />
              )}
              
              <div className="relative flex items-center space-x-2 z-10">
                <tab.icon className={`h-4 w-4 transition-colors duration-150 ${
                  activeTab === tab.id ? 'text-purple-600' : 'text-gray-500 group-hover:text-gray-700'
                }`} />
                <span className="font-medium">{tab.name}</span>
              </div>
              
              {activeTab !== tab.id && (
                <div className="absolute inset-0 bg-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div role="tabpanel" aria-labelledby={`${activeTab}-tab`}>
        {activeTab === 'formats' && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Format Selection */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-purple-600" />
                  <span>Export Format</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { format: 'pdf', name: 'PDF Document', icon: FileText, desc: 'Portable document with fixed formatting' },
                    { format: 'docx', name: 'Word Document', icon: FileText, desc: 'Editable Microsoft Word format' },
                    { format: 'xlsx', name: 'Excel Spreadsheet', icon: FileSpreadsheet, desc: 'Data tables and charts' },
                    { format: 'pptx', name: 'PowerPoint', icon: Presentation, desc: 'Executive presentation slides' }
                  ].map((option) => {
                    const IconComponent = option.icon;
                    return (
                      <div
                        key={option.format}
                        className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                          exportSettings.format === option.format
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setExportSettings({...exportSettings, format: option.format})}
                      >
                        <div className="flex items-center space-x-3 mb-2">
                          <IconComponent className={`h-6 w-6 ${
                            exportSettings.format === option.format ? 'text-purple-600' : 'text-gray-500'
                          }`} />
                          <div>
                            <div className={`font-medium ${
                              exportSettings.format === option.format ? 'text-purple-900' : 'text-gray-900'
                            }`}>
                              {option.name}
                            </div>
                            <div className="text-xs text-gray-500">{option.desc}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Security Settings */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-green-600" />
                  <span>Security & Protection</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Password Protection</div>
                      <div className="text-sm text-gray-500">Encrypt export with password</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={exportSettings.password_protection}
                        onChange={(e) => setExportSettings({
                          ...exportSettings,
                          password_protection: e.target.checked
                        })}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>

                  {exportSettings.password_protection && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Export Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        value={exportSettings.password}
                        onChange={(e) => setExportSettings({
                          ...exportSettings,
                          password: e.target.value
                        })}
                        placeholder="Enter password for export"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Watermark
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      value={exportSettings.watermark}
                      onChange={(e) => setExportSettings({
                        ...exportSettings,
                        watermark: e.target.value
                      })}
                    >
                      <option value="">No Watermark</option>
                      <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                      <option value="RESTRICTED">RESTRICTED</option>
                      <option value="INTERNAL USE">INTERNAL USE</option>
                      <option value="DRAFT">DRAFT</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Digital Signature</div>
                      <div className="text-sm text-gray-500">Add cryptographic signature</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={exportSettings.digital_signature}
                        onChange={(e) => setExportSettings({
                          ...exportSettings,
                          digital_signature: e.target.checked
                        })}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <Button
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                    onClick={handleExport}
                    disabled={loading}
                    aria-label="Start export process"
                  >
                    {loading ? (
                      <>
                        <Clock className="h-4 w-4 mr-2 animate-spin" />
                        Starting Export...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Start Export
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Export Jobs</h2>
              <Button
                size="sm"
                variant="outline"
                onClick={fetchExportJobs}
                disabled={loading}
              >
                <Clock className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>

            {exportJobs.length === 0 ? (
              <Card className="bg-white border border-gray-200">
                <CardContent className="p-12 text-center">
                  <Download className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No export jobs found. Create your first export above.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {exportJobs.map((job) => {
                  const FormatIcon = getFormatIcon(job.export_format);
                  return (
                    <Card key={job.id} className="bg-white border border-gray-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="p-2 bg-gray-100 rounded-lg">
                              <FormatIcon className="h-6 w-6 text-gray-600" />
                            </div>
                            <div>
                              <div className="flex items-center space-x-3">
                                <h3 className="font-medium text-gray-900">
                                  {job.export_format.toUpperCase()} Export
                                </h3>
                                <Badge className={getStatusColor(job.status)}>
                                  {job.status.toUpperCase()}
                                </Badge>
                                {job.password_protected && (
                                  <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                    <Lock className="h-3 w-3 mr-1" />
                                    PROTECTED
                                  </Badge>
                                )}
                                {job.digital_signature && (
                                  <Badge className="bg-green-100 text-green-800 border-green-200">
                                    <Shield className="h-3 w-3 mr-1" />
                                    SIGNED
                                  </Badge>
                                )}
                              </div>
                              <div className="text-sm text-gray-500 space-x-4">
                                <span>Started: {formatDate(job.started_at)}</span>
                                {job.completed_at && (
                                  <span>• Completed: {formatDate(job.completed_at)}</span>
                                )}
                                {job.file_size && (
                                  <span>• Size: {formatFileSize(job.file_size)}</span>
                                )}
                                {job.watermark && (
                                  <span>• Watermark: {job.watermark}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {job.status === 'processing' && (
                              <div className="flex items-center space-x-2">
                                <Progress value={job.progress} className="w-24 h-2" />
                                <span className="text-sm text-gray-500">{job.progress}%</span>
                              </div>
                            )}
                            {job.status === 'completed' && (
                              <>
                                <Button size="sm" variant="outline">
                                  <Eye className="h-4 w-4 mr-1" />
                                  Preview
                                </Button>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                                  <Download className="h-4 w-4 mr-1" />
                                  Download
                                </Button>
                              </>
                            )}
                            {job.status === 'failed' && (
                              <Badge className="bg-red-100 text-red-800 border-red-200">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                ERROR
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        {job.status === 'processing' && (
                          <div className="mt-4">
                            <Progress value={job.progress} className="h-2" />
                          </div>
                        )}
                        
                        {job.download_expires_at && job.status === 'completed' && (
                          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <div className="flex items-center space-x-2 text-sm text-yellow-800">
                              <Clock className="h-4 w-4" />
                              <span>Download expires: {formatDate(job.download_expires_at)}</span>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5 text-purple-600" />
                  <span>Export Quality Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Export Quality
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    value={exportSettings.quality}
                    onChange={(e) => setExportSettings({
                      ...exportSettings,
                      quality: e.target.value
                    })}
                  >
                    <option value="draft">Draft (Fast)</option>
                    <option value="standard">Standard</option>
                    <option value="high">High Quality</option>
                    <option value="print">Print Ready</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Page Orientation
                  </label>
                  <div className="flex space-x-4">
                    {['portrait', 'landscape'].map((orientation) => (
                      <label key={orientation} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="orientation"
                          value={orientation}
                          checked={exportSettings.orientation === orientation}
                          onChange={(e) => setExportSettings({
                            ...exportSettings,
                            orientation: e.target.value
                          })}
                          className="text-purple-600 focus:ring-purple-500"
                        />
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {orientation}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Include Attachments</div>
                      <div className="text-sm text-gray-500">Embed supporting documents</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={exportSettings.include_attachments}
                        onChange={(e) => setExportSettings({
                          ...exportSettings,
                          include_attachments: e.target.checked
                        })}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Include Metadata</div>
                      <div className="text-sm text-gray-500">Export timestamps and versioning</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={exportSettings.include_metadata}
                        onChange={(e) => setExportSettings({
                          ...exportSettings,
                          include_metadata: e.target.checked
                        })}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <span>Distribution Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Auto-Send Email
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-sm text-gray-700">
                      Email export when completed
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Recipients
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    rows={3}
                    placeholder="Enter email addresses, one per line"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Message
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    rows={4}
                    placeholder="Optional message to include with the export"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="space-y-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <span>Export Scheduling</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center py-12">
                  <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Scheduling functionality coming soon.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default MultiFormatExportInterface;