import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  ArrowLeft,
  Edit3,
  Download,
  Share2,
  FileText,
  BarChart3,
  Image,
  Table,
  List,
  PieChart,
  Activity,
  Zap,
  CheckCircle,
  Clock,
  Users,
  Shield,
  Star,
  Eye,
  Calendar,
  Mail,
  Printer,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';

const ReportPreview = ({ 
  report,
  onBack = () => {}, 
  onEdit = () => {}, 
  onExport = () => {} 
}) => {
  const [previewMode, setPreviewMode] = useState('desktop'); // 'desktop', 'tablet', 'mobile'
  const [zoomLevel, setZoomLevel] = useState(100);

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <FileText className="h-12 w-12 text-gray-400 mx-auto" />
          <div className="text-xl font-medium text-slate-900">No Report Selected</div>
          <Button onClick={onBack} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const getSectionIcon = (sectionId) => {
    const iconMap = {
      executive_summary: <FileText className="h-4 w-4" />,
      compliance_heatmap: <BarChart3 className="h-4 w-4" />,
      risk_matrix: <Activity className="h-4 w-4" />,
      remediation_timeline: <Clock className="h-4 w-4" />,
      ai_insights: <Zap className="h-4 w-4" />,
      trends_analysis: <PieChart className="h-4 w-4" />,
      audit_scope: <Shield className="h-4 w-4" />,
      methodology: <List className="h-4 w-4" />,
      findings_summary: <CheckCircle className="h-4 w-4" />,
      non_conformities: <Activity className="h-4 w-4" />,
      corrective_actions: <Activity className="h-4 w-4" />,
      assessment_overview: <FileText className="h-4 w-4" />,
      current_state_analysis: <BarChart3 className="h-4 w-4" />,
      gap_analysis: <Activity className="h-4 w-4" />,
      risk_assessment: <Shield className="h-4 w-4" />,
      remediation_plan: <Clock className="h-4 w-4" />,
      cost_benefit_analysis: <PieChart className="h-4 w-4" />,
      compliance_overview: <Shield className="h-4 w-4" />,
      control_effectiveness: <CheckCircle className="h-4 w-4" />,
      incident_analysis: <Activity className="h-4 w-4" />,
      training_records: <Users className="h-4 w-4" />,
      remediation_summary: <Activity className="h-4 w-4" />,
      gantt_timeline: <Clock className="h-4 w-4" />,
      progress_analytics: <BarChart3 className="h-4 w-4" />,
      team_performance: <Users className="h-4 w-4" />,
      risk_reduction_metrics: <Shield className="h-4 w-4" />,
      ai_recommendations: <Zap className="h-4 w-4" />
    };
    return iconMap[sectionId] || <FileText className="h-4 w-4" />;
  };

  const getSectionName = (sectionId) => {
    const nameMap = {
      executive_summary: 'Executive Summary',
      compliance_heatmap: 'Compliance Heatmap',
      risk_matrix: 'Risk Matrix Analysis',
      remediation_timeline: 'Remediation Timeline',
      ai_insights: 'AI-Powered Insights',
      trends_analysis: 'Compliance Trends',
      audit_scope: 'Audit Scope & Objectives',
      methodology: 'Methodology & Approach',
      findings_summary: 'Findings Summary',
      non_conformities: 'Non-Conformities',
      corrective_actions: 'Corrective Actions',
      assessment_overview: 'Assessment Overview',
      current_state_analysis: 'Current State Analysis',
      gap_analysis: 'Gap Analysis',
      risk_assessment: 'Risk Assessment',
      remediation_plan: 'Remediation Plan',
      cost_benefit_analysis: 'Cost-Benefit Analysis',
      compliance_overview: 'Compliance Overview',
      control_effectiveness: 'Control Effectiveness',
      incident_analysis: 'Incident Analysis',
      training_records: 'Training Records',
      remediation_summary: 'Remediation Summary',
      gantt_timeline: 'Gantt Timeline',
      progress_analytics: 'Progress Analytics',
      team_performance: 'Team Performance',
      risk_reduction_metrics: 'Risk Reduction Metrics',
      ai_recommendations: 'AI Recommendations'
    };
    return nameMap[sectionId] || sectionId.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getPreviewWidth = () => {
    switch (previewMode) {
      case 'tablet': return 'max-w-2xl';
      case 'mobile': return 'max-w-sm';
      default: return 'max-w-4xl';
    }
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 10, 150));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 10, 50));
  };

  const resetZoom = () => {
    setZoomLevel(100);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              onClick={onBack}
              variant="ghost"
              size="sm"
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Back to report builder"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="h-6 w-px bg-gray-300"></div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Report Preview</h1>
              <p className="text-gray-600">{report.name}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={onEdit}
                    variant="outline"
                    size="sm"
                    className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    aria-label="Edit report"
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Edit Report</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Button
              onClick={onExport}
              className="bg-purple-600 hover:bg-purple-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              aria-label="Export report"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Preview Controls */}
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Eye className="h-4 w-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-600">Preview Mode:</span>
                </div>
                
                <Select value={previewMode} onValueChange={setPreviewMode}>
                  <SelectTrigger className="w-32 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="desktop">Desktop</SelectItem>
                    <SelectItem value="tablet">Tablet</SelectItem>
                    <SelectItem value="mobile">Mobile</SelectItem>
                  </SelectContent>
                </Select>

                <div className="h-6 w-px bg-gray-300"></div>

                <div className="flex items-center space-x-2">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          onClick={handleZoomOut}
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0"
                          disabled={zoomLevel <= 50}
                        >
                          <ZoomOut className="h-3 w-3" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Zoom Out</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <span className="text-xs text-gray-600 min-w-[60px] text-center">
                    {zoomLevel}%
                  </span>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          onClick={handleZoomIn}
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0"
                          disabled={zoomLevel >= 150}
                        >
                          <ZoomIn className="h-3 w-3" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Zoom In</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          onClick={resetZoom}
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Reset Zoom</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>

              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <FileText className="h-3 w-3" />
                  <span>{report.exportFormats?.join(', ') || 'PDF'}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="h-3 w-3" />
                  <span className="capitalize">{report.scheduledGeneration?.replace('_', ' ') || 'On Demand'}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Report Metadata */}
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm font-medium text-gray-600">Framework</div>
                <div className="text-lg font-semibold text-slate-900">{report.framework}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-600">Report Type</div>
                <div className="text-lg font-semibold text-slate-900 capitalize">{report.type}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-600">Sections</div>
                <div className="text-lg font-semibold text-slate-900">{report.sections?.length || 0} Sections</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-600">Status</div>
                <Badge className={
                  report.status === 'completed' ? 'bg-green-600 text-white' :
                  report.status === 'in_progress' ? 'bg-blue-600 text-white' :
                  report.status === 'draft' ? 'bg-yellow-600 text-white' :
                  'bg-gray-500 text-white'
                }>
                  {report.status?.replace('_', ' ').toUpperCase() || 'DRAFT'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Report Preview */}
        <div className="flex justify-center">
          <div className={`${getPreviewWidth()} transition-all duration-300`}>
            <div 
              className="bg-white shadow-lg border border-gray-300 transition-transform duration-300"
              style={{ 
                transform: `scale(${zoomLevel / 100})`,
                transformOrigin: 'top center',
                marginBottom: `${(zoomLevel - 100) * 5}px`
              }}
            >
              {/* Report Header */}
              <div className="p-8 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50">
                <div className="flex items-center justify-between">
                  <div>
                    {report.customizations?.includeLogo && (
                      <div className="text-2xl font-bold text-purple-600 mb-2">DAAKYI CompaaS</div>
                    )}
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">{report.name}</h1>
                    <p className="text-gray-600">{report.description}</p>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <div>Generated: {new Date().toLocaleDateString()}</div>
                    <div>Framework: {report.framework}</div>
                    {report.customizations?.watermark && report.customizations.watermark !== 'none' && (
                      <Badge variant="outline" className="mt-2">
                        {report.customizations.watermark}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* AI Enhancement Banner */}
              <Alert className="m-8 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                <Zap className="h-5 w-5 text-purple-600" />
                <AlertDescription className="text-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">Enhanced with DAAKYI AI</div>
                      <div className="mt-1">
                        This report includes AI-powered insights, automated analysis, and intelligent recommendations.
                      </div>
                    </div>
                    <Badge className="bg-purple-600 text-white">
                      <Activity className="h-3 w-3 mr-1" />
                      LIVE
                    </Badge>
                  </div>
                </AlertDescription>
              </Alert>

              {/* Table of Contents */}
              <div className="p-8 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">Table of Contents</h2>
                <div className="space-y-2">
                  {report.sections?.map((sectionId, index) => (
                    <div key={sectionId} className="flex items-center justify-between py-2 border-b border-gray-100">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-gray-500">{index + 1}.</span>
                        {getSectionIcon(sectionId)}
                        <span className="text-gray-800">{getSectionName(sectionId)}</span>
                      </div>
                      <span className="text-sm text-gray-500">Page {index + 2}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Report Sections Preview */}
              <div className="p-8 space-y-8">
                {report.sections?.map((sectionId, index) => (
                  <div key={sectionId} className="space-y-4">
                    <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
                      <span className="text-lg font-semibold text-gray-500">{index + 1}.</span>
                      {getSectionIcon(sectionId)}
                      <h3 className="text-xl font-semibold text-slate-900">{getSectionName(sectionId)}</h3>
                    </div>
                    
                    {/* Mock section content */}
                    <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                      <div className="flex items-center space-x-2 mb-3">
                        <Zap className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-900">AI-Enhanced Section</span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-4/5 animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                      </div>

                      {/* Mock chart/visual for certain sections */}
                      {['compliance_heatmap', 'risk_matrix', 'gantt_timeline', 'progress_analytics'].includes(sectionId) && (
                        <div className="bg-white rounded border border-gray-200 p-4 mt-4">
                          <div className="flex items-center justify-center h-32 bg-gradient-to-br from-purple-100 to-blue-100 rounded">
                            <div className="text-center text-gray-600">
                              <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                              <div className="text-sm">Interactive Chart Placeholder</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Report Footer */}
                <div className="pt-8 border-t border-gray-200 text-center space-y-2">
                  <div className="text-sm text-gray-600">
                    Generated by DAAKYI CompaaS • {new Date().toLocaleDateString()}
                  </div>
                  {report.customizations?.includeSignature && (
                    <div className="text-xs text-gray-500">
                      Digital signature and audit trail attached
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Summary */}
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Eye className="w-6 h-6 text-purple-600" />
                <span className="font-medium text-slate-900">Preview Complete</span>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                {report.recipients && report.recipients.length > 0 && (
                  <div className="flex items-center space-x-1">
                    <Mail className="h-3 w-3" />
                    <span>{report.recipients.length} recipients</span>
                  </div>
                )}
                <div className="flex items-center space-x-1">
                  <FileText className="h-3 w-3" />
                  <span>{report.exportFormats?.join(', ') || 'PDF'} export</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Printer className="h-3 w-3" />
                  <span>Print ready</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ReportPreview;