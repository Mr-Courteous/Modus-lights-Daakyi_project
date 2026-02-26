import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import WorkflowProgressIndicator from '../common/WorkflowProgressIndicator';
import ContextualActionPanel from '../common/ContextualActionPanel';
import { 
  Search, 
  Filter, 
  Download, 
  RefreshCw, 
  Shield, 
  Target, 
  BarChart3, 
  Brain, 
  Zap, 
  ChevronRight,
  ChevronDown,
  Settings,
  Eye,
  Edit,
  Trash2,
  Plus,
  Link2,
  Activity,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Database,
  FileText,
  Package,
  Layers,
  GitBranch,
  MousePointer,
  Maximize2,
  Minimize2,
  RotateCcw,
  Save,
  Share2,
  Star,
  Tag,
  ExternalLink
} from 'lucide-react';

const FrameworkMapper = () => {
  // Component state management
  const [selectedFrameworks, setSelectedFrameworks] = useState([]);
  const [mappingData, setMappingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeView, setActiveView] = useState('mapper'); // mapper, analytics, export
  const [correlationResults, setCorrelationResults] = useState(null);
  const [supportedFrameworks, setSupportedFrameworks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStrengthFilter, setSelectedStrengthFilter] = useState('all');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [userRole, setUserRole] = useState('admin'); // Mock role - replace with actual auth
  const [savedMappings, setSavedMappings] = useState([]);
  const [showMappingHistory, setShowMappingHistory] = useState(false);
  const [showContextualPanel, setShowContextualPanel] = useState(true);
  const mapperRef = useRef(null);

  // Framework data with enhanced metadata
  const frameworksLibrary = [
    {
      id: 'iso_27001',
      name: 'ISO/IEC 27001:2022',
      shortName: 'ISO 27001',
      version: '2022',
      controls: 114,
      category: 'Information Security',
      color: 'from-blue-500 to-blue-600',
      icon: Shield,
      description: 'International standard for information security management systems',
      adoption_rate: 85,
      complexity_score: 8.5,
      industry_focus: ['Financial Services', 'Healthcare', 'Technology'],
      last_updated: '2022-10-25'
    },
    {
      id: 'nist_csf',
      name: 'NIST CSF v2.0',
      shortName: 'NIST CSF',
      version: '2.0',
      controls: 108,
      category: 'Cybersecurity',
      color: 'from-purple-500 to-purple-600',
      icon: Target,
      description: 'Cybersecurity framework for critical infrastructure protection',
      adoption_rate: 78,
      complexity_score: 7.8,
      industry_focus: ['Critical Infrastructure', 'Government', 'Manufacturing'],
      last_updated: '2024-02-26'
    },
    {
      id: 'soc_2',
      name: 'SOC 2 Type II',
      shortName: 'SOC 2',
      version: 'Type II',
      controls: 64,
      category: 'Trust Services',
      color: 'from-green-500 to-green-600',
      icon: CheckCircle,
      description: 'Security, availability, and confidentiality audit framework',
      adoption_rate: 92,
      complexity_score: 6.5,
      industry_focus: ['SaaS', 'Cloud Services', 'Technology'],
      last_updated: '2017-05-01'
    },
    {
      id: 'gdpr',
      name: 'GDPR',
      shortName: 'GDPR',
      version: '2018',
      controls: 23,
      category: 'Data Protection',
      color: 'from-indigo-500 to-indigo-600',
      icon: Database,
      description: 'General Data Protection Regulation for EU data privacy',
      adoption_rate: 100,
      complexity_score: 9.2,
      industry_focus: ['All Industries', 'EU Operations', 'Data Processing'],
      last_updated: '2018-05-25'
    },
    {
      id: 'hipaa',
      name: 'HIPAA Security Rule',
      shortName: 'HIPAA',
      version: '2013',
      controls: 42,
      category: 'Healthcare',
      color: 'from-red-500 to-red-600',
      icon: Activity,
      description: 'Healthcare information protection standards',
      adoption_rate: 100,
      complexity_score: 7.5,
      industry_focus: ['Healthcare', 'Health Insurance', 'Medical Devices'],
      last_updated: '2013-01-25'
    },
    {
      id: 'pci_dss',
      name: 'PCI DSS v4.0',
      shortName: 'PCI DSS',
      version: '4.0',
      controls: 78,
      category: 'Payment Security',
      color: 'from-orange-500 to-orange-600',
      icon: Package,
      description: 'Payment Card Industry Data Security Standard',
      adoption_rate: 95,
      complexity_score: 8.0,
      industry_focus: ['Retail', 'E-commerce', 'Financial Services'],
      last_updated: '2022-03-31'
    }
  ];

  // Initialize component
  useEffect(() => {
    fetchSupportedFrameworks();
    fetchSavedMappings();
    
    // Set user role from authentication context
    const sessionData = localStorage.getItem('daakyi_session');
    if (sessionData) {
      try {
        const session = JSON.parse(sessionData);
        setUserRole(session.role || 'standard_user');
      } catch (e) {
        console.warn('Session parsing failed:', e);
      }
    }
  }, []);

  // API Integration Functions
  const fetchSupportedFrameworks = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/framework-mapper/frameworks/supported`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('daakyi_token')}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        setSupportedFrameworks(data.frameworks || frameworksLibrary);
      } else {
        setSupportedFrameworks(frameworksLibrary);
      }
    } catch (error) {
      console.warn('Using local framework data:', error);
      setSupportedFrameworks(frameworksLibrary);
    }
  };

  const fetchSavedMappings = async () => {
    // Mock saved mappings - replace with actual API call
    setSavedMappings([
      {
        id: 'map_iso27001_nist_20241230',
        name: 'ISO 27001 ↔ NIST CSF Mapping',
        frameworks: ['ISO/IEC 27001:2022', 'NIST CSF v2.0'],
        accuracy: 87.5,
        created_at: '2024-12-28T10:30:00Z',
        status: 'active'
      },
      {
        id: 'map_soc2_iso27001_20241229',
        name: 'SOC 2 ↔ ISO 27001 Mapping',
        frameworks: ['SOC 2 Type II', 'ISO/IEC 27001:2022'],
        accuracy: 82.1,
        created_at: '2024-12-27T14:15:00Z',
        status: 'active'
      }
    ]);
  };

  const generateCorrelation = async () => {
    if (selectedFrameworks.length < 2) {
      alert('Please select at least 2 frameworks for correlation analysis');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/framework-mapper/correlate`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('daakyi_token')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            source_framework: selectedFrameworks[0],
            target_framework: selectedFrameworks[1],
            analysis_depth: 'comprehensive',
            include_ai_rationale: true,
            minimum_confidence: 0.7
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCorrelationResults(data);
        setMappingData(data.mapping);
      } else {
        // Use mock data for demonstration
        generateMockCorrelation();
      }
    } catch (error) {
      console.warn('Using mock correlation data:', error);
      generateMockCorrelation();
    }
    setLoading(false);
  };

  const generateMockCorrelation = () => {
    const mockCorrelation = {
      success: true,
      mapping: {
        id: `map_${Date.now()}`,
        source_framework: selectedFrameworks[0],
        target_framework: selectedFrameworks[1],
        mapping_accuracy: 0.875,
        coverage_percentage: 82.5,
        gap_count: 8,
        created_at: new Date().toISOString()
      },
      analysis_summary: {
        total_source_controls: 114,
        total_target_controls: 108,
        successful_correlations: 94,
        high_confidence_correlations: 67,
        medium_confidence_correlations: 27,
        mapping_quality: 'Excellent',
        processing_time_seconds: 2.3
      },
      recommendations: [
        'Identified 94 strong correlations between frameworks',
        'Framework mapping achieved 87.5% accuracy',
        'Consider implementing shared controls for 67 high-confidence correlations',
        'Address 8 gap areas for complete framework alignment'
      ]
    };
    setCorrelationResults(mockCorrelation);
    setMappingData(mockCorrelation.mapping);
  };

  // Framework Selection Component
  const FrameworkSelector = () => (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900">Framework Selection</h3>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search frameworks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-sm"
            />
          </div>
          <button
            onClick={() => setSelectedFrameworks([])}
            className="text-gray-500 hover:text-gray-700 p-2"
            title="Clear selection"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {frameworksLibrary
          .filter(fw => fw.name.toLowerCase().includes(searchTerm.toLowerCase()) || fw.shortName.toLowerCase().includes(searchTerm.toLowerCase()))
          .map(framework => {
            const Icon = framework.icon;
            const isSelected = selectedFrameworks.includes(framework.id);
            return (
              <div
                key={framework.id}
                onClick={() => {
                  if (isSelected) {
                    setSelectedFrameworks(prev => prev.filter(id => id !== framework.id));
                  } else if (selectedFrameworks.length < 6) { // Limit to 6 frameworks
                    setSelectedFrameworks(prev => [...prev, framework.id]);
                  }
                }}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md ${
                  isSelected 
                    ? 'border-purple-500 bg-purple-50 shadow-md' 
                    : 'border-gray-200 hover:border-purple-300'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-2 rounded-lg bg-gradient-to-r ${framework.color} text-white`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  {isSelected && (
                    <CheckCircle className="w-5 h-5 text-purple-600" />
                  )}
                </div>
                
                <h4 className="font-semibold text-gray-900 mb-1">{framework.shortName}</h4>
                <p className="text-xs text-gray-600 mb-2">{framework.description}</p>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">Controls:</span>
                    <span className="font-medium ml-1">{framework.controls}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Adoption:</span>
                    <span className="font-medium ml-1">{framework.adoption_rate}%</span>
                  </div>
                </div>
                
                <div className="mt-2">
                  <div className="flex flex-wrap gap-1">
                    {framework.industry_focus.slice(0, 2).map(industry => (
                      <span key={industry} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        {industry}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {selectedFrameworks.length > 0 && (
        <div className="border-t pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Selected:</span>
              <div className="flex flex-wrap gap-2">
                {selectedFrameworks.map(id => {
                  const framework = frameworksLibrary.find(fw => fw.id === id);
                  return (
                    <span key={id} className="px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full">
                      {framework?.shortName}
                    </span>
                  );
                })}
              </div>
            </div>
            
            {selectedFrameworks.length >= 2 && (
              <button
                onClick={generateCorrelation}
                disabled={loading}
                className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                    Generate Correlation
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  // Correlation Results Visualization
  const CorrelationResults = () => {
    if (!correlationResults) return null;

    const { mapping, analysis_summary, recommendations } = correlationResults;

    return (
      <div className="space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Mapping Accuracy</p>
                <p className="text-2xl font-bold text-green-600">{(mapping.mapping_accuracy * 100).toFixed(1)}%</p>
              </div>
              <Target className="w-8 h-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Coverage</p>
                <p className="text-2xl font-bold text-blue-600">{mapping.coverage_percentage.toFixed(1)}%</p>
              </div>
              <BarChart3 className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Correlations</p>
                <p className="text-2xl font-bold text-purple-600">{analysis_summary.successful_correlations}</p>
              </div>
              <Link2 className="w-8 h-8 text-purple-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Gaps Identified</p>
                <p className="text-2xl font-bold text-orange-600">{mapping.gap_count}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </div>

        {/* Detailed Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Mapping Quality */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h4 className="text-lg font-bold text-gray-900 mb-4">Mapping Quality Analysis</h4>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>High Confidence Correlations</span>
                  <span className="font-medium">{analysis_summary.high_confidence_correlations}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{width: `${(analysis_summary.high_confidence_correlations / analysis_summary.successful_correlations) * 100}%`}}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Medium Confidence Correlations</span>
                  <span className="font-medium">{analysis_summary.medium_confidence_correlations}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-yellow-500 h-2 rounded-full" 
                    style={{width: `${(analysis_summary.medium_confidence_correlations / analysis_summary.successful_correlations) * 100}%`}}
                  ></div>
                </div>
              </div>
              
              <div className="pt-2 border-t">
                <p className="text-sm text-gray-600">Overall Quality: <span className="font-semibold text-green-600">{analysis_summary.mapping_quality}</span></p>
                <p className="text-sm text-gray-500">Processing Time: {analysis_summary.processing_time_seconds}s</p>
              </div>
            </div>
          </div>

          {/* AI Recommendations */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <Brain className="w-5 h-5 text-purple-600 mr-2" />
              <h4 className="text-lg font-bold text-gray-900">AI Recommendations</h4>
            </div>
            
            <div className="space-y-3">
              {recommendations.map((rec, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center mt-0.5">
                    <span className="text-xs font-medium text-purple-600">{index + 1}</span>
                  </div>
                  <p className="text-sm text-gray-700">{rec}</p>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t">
              <button className="w-full bg-purple-50 text-purple-700 py-2 px-4 rounded-lg hover:bg-purple-100 transition-colors text-sm font-medium">
                View Detailed Correlation Map
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Main render
  return (
    <div className={`min-h-screen bg-gray-50 ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Workflow Progress Indicator */}
      <WorkflowProgressIndicator 
        currentPhase="map" 
        overallProgress={72} 
      />

      {/* Contextual Action Panel */}
      <ContextualActionPanel
        userRole={userRole}
        currentModule="framework-mapper"
        isVisible={showContextualPanel}
        onToggle={setShowContextualPanel}
      />

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Framework Correlation Mapper</h1>
              <p className="text-purple-200 text-lg">AI-powered cross-framework intelligence & correlation analysis</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowMappingHistory(!showMappingHistory)}
                className="bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 flex items-center"
              >
                <Clock className="w-5 h-5 mr-2" />
                History
              </button>
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 flex items-center"
              >
                {isFullscreen ? <Minimize2 className="w-5 h-5 mr-2" /> : <Maximize2 className="w-5 h-5 mr-2" />}
                {isFullscreen ? 'Exit' : 'Fullscreen'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'mapper', label: 'Framework Mapper', icon: GitBranch },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'export', label: 'Export & Share', icon: Share2 }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveView(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeView === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'mapper' && (
          <>
            <FrameworkSelector />
            {correlationResults && <CorrelationResults />}
            
            {!correlationResults && selectedFrameworks.length === 0 && (
              <div className="text-center py-12">
                <GitBranch className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Start Framework Correlation</h3>
                <p className="text-gray-600 mb-6">Select frameworks above to begin AI-powered correlation analysis</p>
                <div className="flex justify-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center">
                    <Shield className="w-4 h-4 mr-1" />
                    8 Frameworks
                  </div>
                  <div className="flex items-center">
                    <Brain className="w-4 h-4 mr-1" />
                    AI-Powered
                  </div>
                  <div className="flex items-center">
                    <Target className="w-4 h-4 mr-1" />
                    &gt;90% Accuracy
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {activeView === 'analytics' && (
          <div className="text-center py-12">
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Analytics Dashboard</h3>
            <p className="text-gray-600">Advanced analytics and reporting features coming in Sprint 2</p>
          </div>
        )}

        {activeView === 'export' && (
          <div className="text-center py-12">
            <Share2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Export & Share</h3>
            <p className="text-gray-600">Data export and sharing capabilities coming in Sprint 2</p>
          </div>
        )}
      </div>

      {/* Mapping History Sidebar */}
      {showMappingHistory && (
        <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-xl z-40 transform transition-transform">
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Mapping History</h3>
              <button
                onClick={() => setShowMappingHistory(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            {savedMappings.map(mapping => (
              <div key={mapping.id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                <h4 className="font-medium text-gray-900 mb-2">{mapping.name}</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Accuracy: <span className="font-medium text-green-600">{mapping.accuracy}%</span></p>
                  <p>Created: {new Date(mapping.created_at).toLocaleDateString()}</p>
                </div>
                <div className="mt-3 flex space-x-2">
                  <button className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200">
                    Load
                  </button>
                  <button className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full hover:bg-gray-200">
                    Share
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FrameworkMapper;