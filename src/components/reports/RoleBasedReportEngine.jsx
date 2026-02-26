import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Download, Users, Calendar, Settings, Filter, 
  BarChart3, PieChart, TrendingUp, Shield, Target, Award,
  Clock, RefreshCw, Eye, Star, CheckCircle, AlertTriangle,
  UserCheck, Building, Activity, Zap, Globe, FileSpreadsheet,
  File, Image, Mail, Share2, Save, Edit3, Copy
} from 'lucide-react';

const RoleBasedReportEngine = ({ userRole = 'executive', onClose }) => {
  const [selectedReportType, setSelectedReportType] = useState('executive_summary');
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [selectedTimeRange, setSelectedTimeRange] = useState('quarterly');
  const [selectedFrameworks, setSelectedFrameworks] = useState(['all']);
  const [selectedBusinessUnits, setSelectedBusinessUnits] = useState(['all']);
  const [customizations, setCustomizations] = useState({
    includeLogo: true,
    includeCharts: true,
    includeDetailedAnalysis: true,
    includeRecommendations: true,
    includeAppendices: false
  });
  const [reportStatus, setReportStatus] = useState(null);
  const [generatedReports, setGeneratedReports] = useState([]);

  // Define role-based report templates
  const reportTemplates = {
    executive: [
      {
        id: 'executive_summary',
        name: 'Executive Summary Report',
        description: 'Board-ready compliance overview with strategic insights',
        audience: 'C-Suite, Board Members',
        frequency: 'Quarterly',
        icon: Target,
        color: 'purple',
        sections: [
          'Compliance Health Score Overview',
          'Strategic Risk Assessment',
          'Investment ROI Analysis',
          'Industry Benchmarking',
          'Strategic Recommendations'
        ]
      },
      {
        id: 'board_presentation',
        name: 'Board Presentation',
        description: 'Visual presentation for board meetings',
        audience: 'Board of Directors',
        frequency: 'Quarterly',
        icon: BarChart3,
        color: 'blue',
        sections: [
          'Executive Dashboard Highlights',
          'Key Performance Indicators',
          'Risk Posture Summary',
          'Compliance Achievements',
          'Future Roadmap'
        ]
      },
      {
        id: 'investment_analysis',
        name: 'Investment Analysis Report',
        description: 'ROI analysis and budget recommendations',
        audience: 'CFO, Executive Team',
        frequency: 'Annually',
        icon: TrendingUp,
        color: 'green',
        sections: [
          'Program Investment Summary',
          'ROI Metrics and Analysis',
          'Cost-Benefit Analysis',
          'Budget Recommendations',
          'Resource Optimization'
        ]
      }
    ],
    tactical: [
      {
        id: 'operational_dashboard',
        name: 'Operational Dashboard Report',
        description: 'Detailed operational metrics for GRC leads',
        audience: 'GRC Managers, Compliance Officers',
        frequency: 'Monthly',
        icon: Activity,
        color: 'orange',
        sections: [
          'Framework Performance Analysis',
          'Assessment Pipeline Status',
          'Team Performance Metrics',
          'Bottleneck Analysis',
          'Process Improvements'
        ]
      },
      {
        id: 'compliance_status',
        name: 'Compliance Status Report',
        description: 'Comprehensive compliance posture analysis',
        audience: 'Compliance Team, Auditors',
        frequency: 'Monthly',
        icon: Shield,
        color: 'blue',
        sections: [
          'Framework Completion Status',
          'Control Effectiveness',
          'Evidence Quality Assessment',
          'Gap Analysis',
          'Remediation Plans'
        ]
      },
      {
        id: 'risk_assessment',
        name: 'Risk Assessment Report',
        description: 'Detailed risk analysis and mitigation strategies',
        audience: 'Risk Managers, Security Team',
        frequency: 'Monthly',
        icon: AlertTriangle,
        color: 'red',
        sections: [
          'Risk Score Analysis',
          'Threat Landscape',
          'Control Gaps',
          'Mitigation Strategies',
          'Risk Register Updates'
        ]
      }
    ],
    operational: [
      {
        id: 'assessor_performance',
        name: 'Assessor Performance Report',
        description: 'Individual and team performance analytics',
        audience: 'Team Leads, Individual Contributors',
        frequency: 'Weekly',
        icon: Users,
        color: 'green',
        sections: [
          'Personal Performance Metrics',
          'Task Completion Analysis',
          'Quality Scores',
          'Efficiency Ratings',
          'Development Recommendations'
        ]
      },
      {
        id: 'task_status',
        name: 'Task Status Report',
        description: 'Detailed task and assignment tracking',
        audience: 'Individual Contributors',
        frequency: 'Daily',
        icon: CheckCircle,
        color: 'blue',
        sections: [
          'Active Task Summary',
          'Completion Progress',
          'Upcoming Deadlines',
          'Priority Assignments',
          'Resource Requirements'
        ]
      },
      {
        id: 'quality_metrics',
        name: 'Quality Metrics Report',
        description: 'Evidence and assessment quality analysis',
        audience: 'Quality Managers, Reviewers',
        frequency: 'Weekly',
        icon: Star,
        color: 'yellow',
        sections: [
          'Evidence Quality Trends',
          'Assessment Accuracy',
          'Review Feedback',
          'Improvement Areas',
          'Best Practices'
        ]
      }
    ]
  };

  // Get current user's available report templates
  const getCurrentUserReports = () => {
    return reportTemplates[userRole] || reportTemplates.executive;
  };

  // Format options based on report type
  const getFormatOptions = () => {
    const formats = [
      { value: 'pdf', label: 'PDF Document', icon: File, description: 'Professional PDF report' },
      { value: 'excel', label: 'Excel Spreadsheet', icon: FileSpreadsheet, description: 'Interactive data workbook' },
      { value: 'powerpoint', label: 'PowerPoint Presentation', icon: Image, description: 'Slide presentation' },
      { value: 'json', label: 'JSON Data', icon: FileText, description: 'Raw data export' }
    ];
    
    return formats;
  };

  // Time range options
  const getTimeRangeOptions = () => {
    return [
      { value: 'weekly', label: 'Last 7 Days' },
      { value: 'monthly', label: 'Last 30 Days' },
      { value: 'quarterly', label: 'Last Quarter' },
      { value: 'annually', label: 'Last Year' },
      { value: 'custom', label: 'Custom Range' }
    ];
  };

  // Framework options
  const getFrameworkOptions = () => {
    return [
      { value: 'all', label: 'All Frameworks' },
      { value: 'nist_csf', label: 'NIST CSF v2.0' },
      { value: 'iso_27001', label: 'ISO 27001:2022' },
      { value: 'soc2', label: 'SOC 2 TSC' },
      { value: 'gdpr', label: 'GDPR' }
    ];
  };

  // Business unit options
  const getBusinessUnitOptions = () => {
    return [
      { value: 'all', label: 'All Business Units' },
      { value: 'security', label: 'Security Team' },
      { value: 'it', label: 'Information Technology' },
      { value: 'compliance', label: 'Compliance' },
      { value: 'legal', label: 'Legal' },
      { value: 'operations', label: 'Operations' }
    ];
  };

  // Generate report
  const handleGenerateReport = async () => {
    setReportStatus('generating');
    
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/role-based-reports/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          report_type: selectedReportType,
          format: selectedFormat,
          time_range: selectedTimeRange,
          frameworks: selectedFrameworks,
          business_units: selectedBusinessUnits,
          customizations: customizations,
          user_role: userRole
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setReportStatus('completed');
        
        // Add to generated reports list
        const newReport = {
          id: data.report_id,
          name: getCurrentUserReports().find(r => r.id === selectedReportType)?.name || 'Custom Report',
          format: selectedFormat,
          generated_at: new Date().toISOString(),
          download_url: data.download_url,
          file_size: data.file_size || 'Unknown'
        };
        
        setGeneratedReports(prev => [newReport, ...prev]);
        
        // Trigger download
        if (data.download_url) {
          const link = document.createElement('a');
          link.href = data.download_url;
          link.download = `${newReport.name}.${selectedFormat}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
        
        setTimeout(() => setReportStatus(null), 3000);
      } else {
        setReportStatus('failed');
        setTimeout(() => setReportStatus(null), 3000);
      }
    } catch (error) {
      console.error('Report generation failed:', error);
      setReportStatus('failed');
      setTimeout(() => setReportStatus(null), 3000);
    }
  };

  // Handle framework selection
  const handleFrameworkChange = (framework) => {
    if (framework === 'all') {
      setSelectedFrameworks(['all']);
    } else {
      setSelectedFrameworks(prev => {
        const filtered = prev.filter(f => f !== 'all');
        if (filtered.includes(framework)) {
          const newSelection = filtered.filter(f => f !== framework);
          return newSelection.length === 0 ? ['all'] : newSelection;
        } else {
          return [...filtered, framework];
        }
      });
    }
  };

  // Get icon component
  const getIcon = (IconComponent, color) => {
    const colorClass = {
      purple: 'text-purple-600',
      blue: 'text-blue-600',
      green: 'text-green-600',
      orange: 'text-orange-600',
      red: 'text-red-600',
      yellow: 'text-yellow-600'
    }[color];
    
    return <IconComponent className={colorClass} size={20} />;
  };

  // Get role badge
  const getRoleBadge = (role) => {
    const badges = {
      executive: { label: 'Executive', color: 'bg-purple-100 text-purple-800' },
      tactical: { label: 'Tactical', color: 'bg-blue-100 text-blue-800' },
      operational: { label: 'Operational', color: 'bg-green-100 text-green-800' }
    };
    
    const badge = badges[role] || badges.executive;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.label} Reports
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <FileText className="text-purple-600" size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                Role-Based Report Engine
              </h1>
              <p className="text-slate-600 mt-1">
                Generate tailored compliance reports with multi-format export
              </p>
            </div>
          </div>
          {getRoleBadge(userRole)}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Report Templates */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-6">Available Report Templates</h2>
            
            <div className="space-y-4">
              {getCurrentUserReports().map((report) => (
                <motion.div
                  key={report.id}
                  whileHover={{ scale: 1.02 }}
                  className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    selectedReportType === report.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-slate-200 hover:border-purple-300'
                  }`}
                  onClick={() => setSelectedReportType(report.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      {getIcon(report.icon, report.color)}
                      <div>
                        <h3 className="font-semibold text-slate-800">{report.name}</h3>
                        <p className="text-sm text-slate-600 mt-1">{report.description}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-slate-500">
                          <div className="flex items-center space-x-1">
                            <Users size={12} />
                            <span>{report.audience}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock size={12} />
                            <span>{report.frequency}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <CheckCircle 
                      className={`${
                        selectedReportType === report.id ? 'text-purple-600' : 'text-slate-300'
                      }`} 
                      size={20} 
                    />
                  </div>
                  
                  {/* Report Sections */}
                  <div className="mt-4 pl-8">
                    <p className="text-xs font-medium text-slate-700 mb-2">Report Sections:</p>
                    <div className="flex flex-wrap gap-2">
                      {report.sections.map((section, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs"
                        >
                          {section}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Configuration Panel */}
        <div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 sticky top-6"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-6">Report Configuration</h2>
            
            {/* Format Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-3">Export Format</label>
              <div className="space-y-2">
                {getFormatOptions().map((format) => (
                  <div
                    key={format.value}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedFormat === format.value
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-slate-200 hover:border-purple-300'
                    }`}
                    onClick={() => setSelectedFormat(format.value)}
                  >
                    <div className="flex items-center space-x-3">
                      <format.icon 
                        className={selectedFormat === format.value ? 'text-purple-600' : 'text-slate-500'} 
                        size={18} 
                      />
                      <div>
                        <p className="font-medium text-slate-800">{format.label}</p>
                        <p className="text-xs text-slate-500">{format.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Time Range */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-3">Time Range</label>
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {getTimeRangeOptions().map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Frameworks */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-3">Frameworks</label>
              <div className="space-y-2">
                {getFrameworkOptions().map((framework) => (
                  <label key={framework.value} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedFrameworks.includes(framework.value)}
                      onChange={() => handleFrameworkChange(framework.value)}
                      className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                    <span className="text-sm text-slate-700">{framework.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Customizations */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-3">Customizations</label>
              <div className="space-y-2">
                {Object.entries(customizations).map(([key, value]) => (
                  <label key={key} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={(e) => setCustomizations(prev => ({
                        ...prev,
                        [key]: e.target.checked
                      }))}
                      className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                    <span className="text-sm text-slate-700">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerateReport}
              disabled={reportStatus === 'generating'}
              className={`w-full py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${
                reportStatus === 'generating'
                  ? 'bg-slate-400 cursor-not-allowed'
                  : reportStatus === 'completed'
                  ? 'bg-green-600 hover:bg-green-700'
                  : reportStatus === 'failed'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-purple-600 hover:bg-purple-700'
              } text-white`}
            >
              {reportStatus === 'generating' && <RefreshCw className="animate-spin" size={18} />}
              {reportStatus === 'completed' && <CheckCircle size={18} />}
              {reportStatus === 'failed' && <AlertTriangle size={18} />}
              {!reportStatus && <Download size={18} />}
              <span>
                {reportStatus === 'generating' && 'Generating Report...'}
                {reportStatus === 'completed' && 'Report Generated!'}
                {reportStatus === 'failed' && 'Generation Failed'}
                {!reportStatus && 'Generate Report'}
              </span>
            </button>
          </motion.div>
        </div>
      </div>

      {/* Generated Reports History */}
      {generatedReports.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
        >
          <h2 className="text-xl font-bold text-slate-800 mb-6">Recent Reports</h2>
          <div className="space-y-3">
            {generatedReports.slice(0, 5).map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:border-purple-300 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <FileText className="text-slate-500" size={18} />
                  <div>
                    <p className="font-medium text-slate-800">{report.name}</p>
                    <p className="text-sm text-slate-500">
                      Generated {new Date(report.generated_at).toLocaleDateString()} • {report.format.toUpperCase()} • {report.file_size}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => window.open(report.download_url, '_blank')}
                    className="p-2 text-slate-500 hover:text-purple-600 transition-colors"
                  >
                    <Download size={16} />
                  </button>
                  <button className="p-2 text-slate-500 hover:text-blue-600 transition-colors">
                    <Share2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default RoleBasedReportEngine;