import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { 
  Layout, 
  ArrowLeft,
  Search,
  Star,
  Shield,
  CheckCircle,
  FileText,
  Activity,
  Users,
  Globe,
  Bookmark,
  Eye,
  Download,
  Plus,
  Filter,
  Award,
  BarChart3,
  Target,
  Clock,
  Zap,
  TrendingUp
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';

const ReportTemplateLibrary = ({ 
  onSelectTemplate = () => {}, 
  onBackToDashboard = () => {} 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFramework, setSelectedFramework] = useState('all');
  const [sortBy, setSortBy] = useState('popular'); // 'popular', 'recent', 'name'

  // Mock template data - in real implementation, this would fetch from backend
  const templates = [
    {
      id: 'tmpl-001',
      name: 'NIST CSF 2.0 Executive Summary',
      description: 'Comprehensive executive-level overview of NIST Cybersecurity Framework compliance status, maturity assessment, and strategic recommendations.',
      category: 'executive',
      framework: 'NIST CSF 2.0',
      type: 'Executive Report',
      popularity: 95,
      usageCount: 245,
      lastUpdated: '2025-01-20',
      estimatedTime: '15 minutes',
      complexity: 'intermediate',
      sections: [
        'Executive Summary',
        'Compliance Heatmap',
        'Risk Matrix Analysis',
        'Maturity Assessment',
        'Strategic Recommendations',
        'Implementation Roadmap'
      ],
      features: [
        'AI-powered insights',
        'Interactive heatmaps', 
        'Risk visualization',
        'Executive dashboard',
        'Trend analysis'
      ],
      outputFormats: ['PDF', 'DOCX', 'PowerPoint'],
      audience: ['C-Suite', 'Board Members', 'Senior Management'],
      compliance: ['NIST CSF 2.0', 'ISO 27001'],
      preview: '/templates/previews/nist-executive.png',
      isPopular: true,
      isFeatured: true
    },
    {
      id: 'tmpl-002',
      name: 'ISO 27001:2022 Internal Audit Report',
      description: 'Detailed internal audit findings, gap analysis, and corrective action plans for ISO 27001:2022 compliance verification.',
      category: 'audit',
      framework: 'ISO 27001:2022',
      type: 'Audit Report',
      popularity: 88,
      usageCount: 156,
      lastUpdated: '2025-01-18',
      estimatedTime: '25 minutes',
      complexity: 'advanced',
      sections: [
        'Audit Scope & Objectives',
        'Methodology & Approach',
        'Findings Summary',
        'Non-Conformities',
        'Corrective Actions',
        'Compliance Matrix',
        'Recommendations'
      ],
      features: [
        'Audit trail integration',
        'Non-conformity tracking',
        'Corrective action plans',
        'Evidence repository',
        'Compliance mapping'
      ],
      outputFormats: ['PDF', 'XLSX', 'DOCX'],
      audience: ['Internal Auditors', 'Quality Managers', 'Compliance Officers'],
      compliance: ['ISO 27001:2022', 'ISO 19011'],
      preview: '/templates/previews/iso-audit.png',
      isPopular: true,
      isFeatured: false
    },
    {
      id: 'tmpl-003',
      name: 'SOC 2 Type II Readiness Assessment',
      description: 'Comprehensive readiness evaluation for SOC 2 Type II certification including trust service criteria analysis and gap identification.',
      category: 'assessment',
      framework: 'SOC 2',
      type: 'Assessment Report',
      popularity: 82,
      usageCount: 134,
      lastUpdated: '2025-01-15',
      estimatedTime: '20 minutes',
      complexity: 'intermediate',
      sections: [
        'Assessment Overview',
        'Trust Service Criteria',
        'Security Controls Analysis',
        'Gap Analysis',
        'Remediation Timeline',
        'Cost-Benefit Analysis'
      ],
      features: [
        'Trust criteria mapping',
        'Control effectiveness rating',
        'Gap prioritization',
        'Timeline visualization',
        'Cost analysis'
      ],
      outputFormats: ['PDF', 'DOCX'],
      audience: ['CISOs', 'Compliance Teams', 'External Auditors'],
      compliance: ['SOC 2', 'AICPA Standards'],
      preview: '/templates/previews/soc2-assessment.png',
      isPopular: false,
      isFeatured: true
    },
    {
      id: 'tmpl-004',
      name: 'GDPR Compliance Dashboard',
      description: 'Quarterly GDPR compliance status report with data processing inventory, privacy impact assessments, and breach incident analysis.',
      category: 'compliance',
      framework: 'GDPR',
      type: 'Compliance Report',
      popularity: 79,
      usageCount: 98,
      lastUpdated: '2025-01-12',
      estimatedTime: '18 minutes',
      complexity: 'intermediate',
      sections: [
        'GDPR Overview',
        'Data Processing Inventory',
        'Privacy Impact Assessment',
        'Subject Rights Management',
        'Breach Incidents',
        'Training Records',
        'DPO Activities'
      ],
      features: [
        'Data flow mapping',
        'Privacy impact scoring',
        'Breach timeline',
        'Training compliance',
        'Legal basis tracking'
      ],
      outputFormats: ['PDF', 'DOCX', 'XLSX'],
      audience: ['DPOs', 'Legal Teams', 'Privacy Officers'],
      compliance: ['GDPR', 'ePrivacy Directive'],
      preview: '/templates/previews/gdpr-compliance.png',
      isPopular: false,
      isFeatured: false
    },
    {
      id: 'tmpl-005',
      name: 'Multi-Framework Remediation Tracker',
      description: 'Cross-framework remediation management dashboard with Gantt charts, progress tracking, and team performance analytics.',
      category: 'remediation',
      framework: 'Multi-Framework',
      type: 'Operational Report',
      popularity: 91,
      usageCount: 187,
      lastUpdated: '2025-01-22',
      estimatedTime: '12 minutes',
      complexity: 'basic',
      sections: [
        'Remediation Summary',
        'Gantt Timeline',
        'Progress Analytics',
        'Team Performance',
        'Risk Reduction Metrics',
        'AI Recommendations'
      ],
      features: [
        'Gantt chart visualization',
        'Progress tracking',
        'Team analytics',
        'Risk metrics',
        'AI insights'
      ],
      outputFormats: ['PDF', 'XLSX', 'PowerPoint'],
      audience: ['Project Managers', 'Remediation Teams', 'Department Heads'],
      compliance: ['NIST', 'ISO 27001', 'SOC 2', 'GDPR'],
      preview: '/templates/previews/multi-remediation.png',
      isPopular: true,
      isFeatured: true
    },
    {
      id: 'tmpl-006',
      name: 'Board-Level Security Briefing',
      description: 'Executive security briefing template designed for board presentations with high-level metrics, risk trends, and strategic recommendations.',
      category: 'executive',
      framework: 'Multi-Framework',
      type: 'Board Report',
      popularity: 86,
      usageCount: 167,
      lastUpdated: '2025-01-19',
      estimatedTime: '10 minutes',
      complexity: 'basic',
      sections: [
        'Security Posture Overview',
        'Key Risk Indicators',
        'Incident Summary',
        'Compliance Status',
        'Investment Recommendations',
        'Strategic Initiatives'
      ],
      features: [
        'Executive dashboards',
        'Risk heatmaps',
        'Trend analysis',
        'Investment ROI',
        'Strategic planning'
      ],
      outputFormats: ['PowerPoint', 'PDF'],
      audience: ['Board Members', 'C-Suite', 'Investors'],
      compliance: ['Multiple Frameworks'],
      preview: '/templates/previews/board-briefing.png',
      isPopular: true,
      isFeatured: true
    }
  ];

  // Filter templates based on search and filters
  const filteredTemplates = templates.filter(template => {
    const searchMatch = searchQuery === '' || 
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.framework.toLowerCase().includes(searchQuery.toLowerCase());
    
    const categoryMatch = selectedCategory === 'all' || template.category === selectedCategory;
    const frameworkMatch = selectedFramework === 'all' || template.framework.toLowerCase().includes(selectedFramework.toLowerCase());
    
    return searchMatch && categoryMatch && frameworkMatch;
  });

  // Sort templates
  const sortedTemplates = [...filteredTemplates].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return b.popularity - a.popularity;
      case 'recent':
        return new Date(b.lastUpdated) - new Date(a.lastUpdated);
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const getComplexityColor = (complexity) => {
    switch (complexity) {
      case 'basic': return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'executive': return <Star className="h-4 w-4" />;
      case 'audit': return <Shield className="h-4 w-4" />;
      case 'assessment': return <CheckCircle className="h-4 w-4" />;
      case 'compliance': return <FileText className="h-4 w-4" />;
      case 'remediation': return <Activity className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const popularTemplates = templates.filter(t => t.isPopular);
  const featuredTemplates = templates.filter(t => t.isFeatured);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                onClick={onBackToDashboard}
                variant="ghost"
                size="sm"
                className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Back to report dashboard"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div className="flex items-center space-x-2">
                <Layout className="h-8 w-8 text-purple-600" />
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">Report Template Library</h1>
                  <p className="text-lg text-gray-600">Choose from professional compliance report templates</p>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates by name, framework, or description..."
                className="pl-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="executive">Executive</SelectItem>
                <SelectItem value="audit">Audit</SelectItem>
                <SelectItem value="assessment">Assessment</SelectItem>
                <SelectItem value="compliance">Compliance</SelectItem>
                <SelectItem value="remediation">Remediation</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedFramework} onValueChange={setSelectedFramework}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Framework" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Frameworks</SelectItem>
                <SelectItem value="nist">NIST CSF</SelectItem>
                <SelectItem value="iso27001">ISO 27001</SelectItem>
                <SelectItem value="soc2">SOC 2</SelectItem>
                <SelectItem value="gdpr">GDPR</SelectItem>
                <SelectItem value="multi">Multi-Framework</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">Popular</SelectItem>
                <SelectItem value="recent">Recent</SelectItem>
                <SelectItem value="name">Name</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Featured Templates */}
        {searchQuery === '' && selectedCategory === 'all' && selectedFramework === 'all' && (
          <div className="space-y-6">
            <div className="flex items-center space-x-2">
              <Award className="h-6 w-6 text-purple-600" />
              <h2 className="text-xl font-semibold text-slate-900">Featured Templates</h2>
              <Badge className="bg-purple-600 text-white">
                <Zap className="h-3 w-3 mr-1" />
                CURATED
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredTemplates.slice(0, 3).map((template) => (
                <Card key={template.id} className="bg-white border-2 border-purple-200 hover:border-purple-300 transition-all duration-300 hover:shadow-lg relative">
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-purple-600 text-white text-xs">
                      <Star className="h-3 w-3 mr-1" />
                      FEATURED
                    </Badge>
                  </div>
                  
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                          {getCategoryIcon(template.category)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-slate-900 line-clamp-2">
                            {template.name}
                          </h3>
                          <p className="text-sm text-gray-600 line-clamp-3 mt-1">
                            {template.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {template.framework}
                        </Badge>
                        <Badge className={getComplexityColor(template.complexity)}>
                          {template.complexity}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <Users className="h-3 w-3" />
                            <span>{template.usageCount}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3" />
                            <span>{template.estimatedTime}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <BarChart3 className="h-3 w-3" />
                          <span>{template.popularity}%</span>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                aria-label={`Preview ${template.name}`}
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                Preview
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Preview template layout and sections</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        
                        <Button
                          onClick={() => onSelectTemplate(template)}
                          size="sm"
                          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                          aria-label={`Use ${template.name} template`}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Use Template
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* All Templates */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Layout className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-slate-900">
                {searchQuery || selectedCategory !== 'all' || selectedFramework !== 'all' 
                  ? 'Filtered Templates' 
                  : 'All Templates'}
              </h2>
              <Badge variant="outline">
                {sortedTemplates.length} templates
              </Badge>
            </div>
          </div>

          {sortedTemplates.length === 0 ? (
            <Card className="bg-white border border-gray-200">
              <CardContent className="text-center py-12">
                <Layout className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No Templates Found</h3>
                <p className="text-gray-600 mb-4">
                  No templates match your current search criteria. Try adjusting your filters.
                </p>
                <Button 
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setSelectedFramework('all');
                  }}
                  variant="outline"
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {sortedTemplates.map((template) => (
                <Card key={template.id} className="bg-white border border-gray-200 hover:border-blue-300 transition-all duration-300 hover:shadow-lg relative">
                  {template.isPopular && !template.isFeatured && (
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-blue-600 text-white text-xs">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        POPULAR
                      </Badge>
                    </div>
                  )}
                  
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          {getCategoryIcon(template.category)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-slate-900 line-clamp-2">
                            {template.name}
                          </h3>
                          <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                            {template.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {template.framework}
                        </Badge>
                        <Badge className={getComplexityColor(template.complexity)}>
                          {template.complexity}
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {template.type}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <div className="text-sm font-medium text-gray-700">Key Features:</div>
                        <div className="flex flex-wrap gap-1">
                          {template.features.slice(0, 3).map((feature, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                          {template.features.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{template.features.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <Users className="h-3 w-3" />
                            <span>{template.usageCount} uses</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3" />
                            <span>{template.estimatedTime}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 text-yellow-500 fill-current" />
                          <span>{template.popularity}%</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div>Updated: {new Date(template.lastUpdated).toLocaleDateString()}</div>
                        <div>Formats: {template.outputFormats.join(', ')}</div>
                      </div>

                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          aria-label={`Preview ${template.name}`}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          Preview
                        </Button>
                        
                        <Button
                          onClick={() => onSelectTemplate(template)}
                          size="sm"
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          aria-label={`Use ${template.name} template`}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Use Template
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Template Statistics */}
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Layout className="w-6 h-6 text-purple-600" />
                <span className="font-medium text-slate-900">Template Library Statistics</span>
              </div>
              <div className="flex items-center space-x-8 text-sm">
                <div className="text-center">
                  <div className="font-bold text-slate-900">{templates.length}</div>
                  <div className="text-gray-600">Total Templates</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-purple-600">{featuredTemplates.length}</div>
                  <div className="text-gray-600">Featured</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-blue-600">{popularTemplates.length}</div>
                  <div className="text-gray-600">Popular</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-green-600">
                    {templates.reduce((acc, t) => acc + t.usageCount, 0)}
                  </div>
                  <div className="text-gray-600">Total Uses</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ReportTemplateLibrary;