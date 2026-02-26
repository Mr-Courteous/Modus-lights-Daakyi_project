/**
 * DAAKYI CompaaS - Phase 1C-A: Control Mapping Engine
 * 
 * Core mapping interface with drag-and-drop functionality for creating
 * intelligent relationships between controls and organizational targets
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { 
  ChevronLeft,
  Search,
  Filter,
  Target,
  Link2,
  CheckCircle,
  AlertTriangle,
  Brain,
  Users,
  FileText,
  Shield,
  Settings,
  Plus,
  Eye,
  Trash2,
  RotateCcw,
  MapPin,
  Zap,
  TrendingUp
} from 'lucide-react';

const ControlMappingEngine = () => {
  const { frameworkId } = useParams();
  const navigate = useNavigate();

  // Core state
  const [framework, setFramework] = useState(null);
  const [controls, setControls] = useState([]);
  const [mappingTargets, setMappingTargets] = useState([]);
  const [existingMappings, setExistingMappings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Drag and Drop state
  const [draggedControl, setDraggedControl] = useState(null);
  const [dropTargetId, setDropTargetId] = useState(null);
  const [isDragActive, setIsDragActive] = useState(false);

  // UI state
  const [selectedMapping, setSelectedMapping] = useState(null);
  const [showMappingDetails, setShowMappingDetails] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTargetType, setSelectedTargetType] = useState('all');

  // Analytics state
  const [mappingAnalytics, setMappingAnalytics] = useState(null);
  const [selectedAnalyticsTab, setSelectedAnalyticsTab] = useState('coverage-heatmap');

  // Load data
  useEffect(() => {
    const loadMappingData = async () => {
      if (!frameworkId) return;

      setLoading(true);
      try {
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
        const token = localStorage.getItem('daakyi_session_id') || 'mock-token';
        const headers = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        };
        
        // Load framework info
        const frameworkResponse = await fetch(`${backendUrl}/api/framework-management/frameworks/${frameworkId}`, { headers });
        if (frameworkResponse.ok) {
          const frameworkData = await frameworkResponse.json();
          setFramework(frameworkData.framework);
        }

        // Load controls
        const controlsResponse = await fetch(`${backendUrl}/api/framework-management/frameworks/${frameworkId}/controls`, { headers });
        if (controlsResponse.ok) {
          const controlsData = await controlsResponse.json();
          setControls(controlsData.controls || []);
        }

        // Load mapping targets
        const targetsResponse = await fetch(`${backendUrl}/api/framework-management/mapping-targets`, { headers });
        if (targetsResponse.ok) {
          const targetsData = await targetsResponse.json();
          setMappingTargets(targetsData.targets || []);
        }

        // Load existing mappings
        const mappingsResponse = await fetch(`${backendUrl}/api/framework-management/frameworks/${frameworkId}/mappings`, { headers });
        if (mappingsResponse.ok) {
          const mappingsData = await mappingsResponse.json();
          setExistingMappings(mappingsData.mappings || []);
        }

        // Load mapping analytics
        const analyticsResponse = await fetch(`${backendUrl}/api/framework-management/frameworks/${frameworkId}/mapping-analytics`, { headers });
        if (analyticsResponse.ok) {
          const analyticsData = await analyticsResponse.json();
          setMappingAnalytics(analyticsData);
        }

      } catch (err) {
        setError('Failed to load mapping data');
        console.error('Error loading mapping data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadMappingData();
  }, [frameworkId]);

  // Drag and drop handlers
  const handleDragStart = (e, control) => {
    setDraggedControl(control);
    setIsDragActive(true);
    
    // Set drag data
    e.dataTransfer.setData('application/json', JSON.stringify({
      type: 'control',
      control: control
    }));
    
    // Visual feedback
    e.dataTransfer.effectAllowed = 'link';
  };

  const handleDragEnd = () => {
    setDraggedControl(null);
    setDropTargetId(null);
    setIsDragActive(false);
  };

  const handleDragOver = (e, targetId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'link';
    setDropTargetId(targetId);
  };

  const handleDragLeave = () => {
    setDropTargetId(null);
  };

  const handleDrop = async (e, target) => {
    e.preventDefault();
    setDropTargetId(null);
    setIsDragActive(false);

    try {
      const dragData = JSON.parse(e.dataTransfer.getData('application/json'));
      
      if (dragData.type === 'control' && dragData.control) {
        await createMapping(dragData.control, target);
      }
    } catch (err) {
      console.error('Error handling drop:', err);
    }
  };

  // Create mapping function
  const createMapping = async (control, target) => {
    try {
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const token = localStorage.getItem('daakyi_session_id') || 'mock-token';
      
      const mappingRequest = {
        control_id: control.control_id,
        target_type: target.target_type,
        target_id: target.id,
        target_name: target.name,
        mapping_type: 'direct',
        mapping_strength: 0.8,
        mapping_rationale: `Manual mapping created via drag-and-drop from ${control.control_id} to ${target.name}`,
        business_units: [],
        compliance_requirements: []
      };

      const response = await fetch(`${backendUrl}/api/framework-management/frameworks/${frameworkId}/mappings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(mappingRequest)
      });

      if (response.ok) {
        const result = await response.json();
        
        // Add to existing mappings
        const newMapping = {
          id: result.mapping_id,
          control_id: control.control_id,
          control_name: control.control_name,
          target_type: target.target_type,
          target_id: target.id,
          target_name: target.name,
          mapping_strength: 0.8,
          mapping_type: 'direct',
          status: 'active',
          validation_status: 'unvalidated',
          auto_detected: false,
          created_at: new Date().toISOString()
        };
        
        setExistingMappings(prev => [...prev, newMapping]);
        
        // Show success feedback
        alert(`Successfully mapped ${control.control_id} to ${target.name}`);
        
        // Refresh analytics
        loadMappingAnalytics();
        
      } else {
        throw new Error('Failed to create mapping');
      }
    } catch (err) {
      console.error('Error creating mapping:', err);
      alert('Failed to create mapping. Please try again.');
    }
  };

  const loadMappingAnalytics = async () => {
    try {
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const token = localStorage.getItem('daakyi_session_id') || 'mock-token';
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };
      const response = await fetch(`${backendUrl}/api/framework-management/frameworks/${frameworkId}/mapping-analytics`, { headers });
      
      if (response.ok) {
        const data = await response.json();
        setMappingAnalytics(data);
      }
    } catch (err) {
      console.error('Error loading analytics:', err);
    }
  };

  // Filter functions
  const filteredControls = controls.filter(control => {
    const matchesSearch = !searchTerm || 
      control.control_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      control.control_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const filteredTargets = mappingTargets.filter(target => {
    const matchesType = selectedTargetType === 'all' || target.target_type === selectedTargetType;
    const matchesSearch = !searchTerm ||
      target.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  // Get mapping status for a control
  const getControlMappingStatus = (controlId) => {
    const controlMappings = existingMappings.filter(m => m.control_id === controlId);
    if (controlMappings.length === 0) return { status: 'unmapped', count: 0 };
    
    const validated = controlMappings.filter(m => m.validation_status === 'validated').length;
    const total = controlMappings.length;
    
    return {
      status: validated === total ? 'fully_mapped' : validated > 0 ? 'partially_mapped' : 'mapped',
      count: total,
      validated: validated
    };
  };

  const getMappingStatusColor = (status) => {
    switch (status) {
      case 'fully_mapped': return 'bg-green-100 text-green-800';
      case 'partially_mapped': return 'bg-yellow-100 text-yellow-800';
      case 'mapped': return 'bg-blue-100 text-blue-800';
      case 'unmapped': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getMappingStatusIcon = (status) => {
    switch (status) {
      case 'fully_mapped': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'partially_mapped': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'mapped': return <Link2 className="w-4 h-4 text-blue-600" />;
      case 'unmapped': return <Target className="w-4 h-4 text-gray-400" />;
      default: return <Target className="w-4 h-4 text-gray-400" />;
    }
  };

  const targetTypeIcons = {
    assessment_section: <FileText className="w-4 h-4" />,
    policy: <Shield className="w-4 h-4" />,
    risk_category: <AlertTriangle className="w-4 h-4" />,
    business_unit: <Users className="w-4 h-4" />
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading mapping engine...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/frameworks')}
            className="flex items-center space-x-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Library</span>
          </Button>
          <div className="border-l border-gray-300 pl-4">
            <h1 className="text-3xl font-bold text-gray-900">Control Mapping Engine</h1>
            {framework && (
              <p className="text-gray-600 mt-1">
                {framework.display_name || framework.name} • Map controls to organizational targets
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab('analytics')}
            className="flex items-center space-x-2"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Analytics</span>
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Card className="shadow-sm">
        <CardContent className="p-0">
          <div className="flex items-center border-b">
            {[
              { id: 'overview', label: 'Mapping Overview', icon: MapPin },
              { id: 'canvas', label: 'Mapping Canvas', icon: Target },
              { id: 'analytics', label: 'Analytics', icon: TrendingUp }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Content Area */}
      <div className="space-y-6">
        
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Mapping Statistics */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Mapping Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                {mappingAnalytics ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {mappingAnalytics.mapped_controls}
                        </div>
                        <div className="text-sm text-gray-600">Mapped Controls</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-600">
                          {mappingAnalytics.unmapped_controls}
                        </div>
                        <div className="text-sm text-gray-600">Unmapped</div>
                      </div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-lg font-semibold text-green-600">
                        {mappingAnalytics.mapping_coverage_percentage}% Coverage
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${mappingAnalytics.mapping_coverage_percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>AI Suggested:</span>
                        <span className="font-medium">{mappingAnalytics.ai_suggested_mappings}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Manual:</span>
                        <span className="font-medium">{mappingAnalytics.manual_mappings}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Validated:</span>
                        <span className="font-medium">{mappingAnalytics.validated_mappings}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500">Loading analytics...</div>
                )}
              </CardContent>
            </Card>

            {/* Recent Mappings */}
            <Card className="shadow-sm lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Link2 className="w-5 h-5 mr-2" />
                  Recent Mappings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {existingMappings.slice(0, 5).map((mapping) => (
                    <div key={mapping.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <code className="bg-white px-2 py-1 rounded text-xs font-mono">
                          {mapping.control_id}
                        </code>
                        <span className="text-sm text-gray-600">→</span>
                        <div className="flex items-center space-x-2">
                          {targetTypeIcons[mapping.target_type]}
                          <span className="text-sm font-medium">{mapping.target_name}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={`text-xs ${
                          mapping.auto_detected 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {mapping.auto_detected ? 'AI' : 'Manual'}
                        </Badge>
                        <Badge className={`text-xs ${
                          mapping.validation_status === 'validated' 
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {mapping.validation_status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  
                  {existingMappings.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <Target className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                      <p>No mappings created yet</p>
                      <p className="text-sm">Use the Mapping Canvas to create your first mapping</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Mapping Canvas Tab */}
        {activeTab === 'canvas' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* Controls Panel */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  <div className="flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Controls ({filteredControls.length})
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    Drag to Map
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 border-b">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search controls..."
                      className="pl-10 pr-4 py-2 w-full text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="max-h-96 overflow-y-auto">
                  {filteredControls.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <FileText className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                      <p>No controls found</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {filteredControls.map((control) => {
                        const mappingStatus = getControlMappingStatus(control.control_id);
                        
                        return (
                          <div
                            key={control.id || control.control_id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, control)}
                            onDragEnd={handleDragEnd}
                            className={`p-3 border-b cursor-grab hover:bg-gray-50 transition-colors ${
                              draggedControl?.control_id === control.control_id ? 'bg-blue-50 border-blue-200' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <code className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">
                                {control.control_id}
                              </code>
                              <div className="flex items-center space-x-1">
                                {getMappingStatusIcon(mappingStatus.status)}
                                {mappingStatus.count > 0 && (
                                  <span className="text-xs text-gray-500">
                                    {mappingStatus.count}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <div className="text-sm font-medium text-gray-900 mb-1 leading-tight">
                              {control.control_name}
                            </div>
                            
                            <div className="text-xs text-gray-600 mb-2">
                              {control.category}
                            </div>
                            
                            <Badge className={`text-xs ${getMappingStatusColor(mappingStatus.status)}`}>
                              {mappingStatus.status.replace('_', ' ')}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Mapping Targets Panel */}
            <Card className="shadow-sm xl:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  <div className="flex items-center">
                    <Target className="w-5 h-5 mr-2" />
                    Mapping Targets ({filteredTargets.length})
                  </div>
                  {isDragActive && (
                    <Badge variant="secondary" className="text-xs animate-pulse">
                      Drop Here to Map
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 border-b">
                  <div className="flex items-center space-x-3">
                    <Filter className="w-4 h-4 text-gray-500" />
                    <select
                      className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={selectedTargetType}
                      onChange={(e) => setSelectedTargetType(e.target.value)}
                    >
                      <option value="all">All Target Types</option>
                      <option value="assessment_section">Assessment Sections</option>
                      <option value="policy">Policies</option>
                      <option value="risk_category">Risk Categories</option>
                      <option value="business_unit">Business Units</option>
                    </select>
                  </div>
                </div>
                
                <div className="max-h-96 overflow-y-auto">
                  {filteredTargets.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <Target className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                      <p>No targets found</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4">
                      {filteredTargets.map((target) => (
                        <div
                          key={target.id}
                          onDragOver={(e) => handleDragOver(e, target.id)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, target)}
                          className={`p-4 border-2 border-dashed rounded-lg transition-all duration-200 ${
                            dropTargetId === target.id
                              ? 'border-blue-500 bg-blue-50'
                              : isDragActive
                              ? 'border-green-300 bg-green-25'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 p-2 bg-gray-100 rounded-lg">
                              {targetTypeIcons[target.target_type]}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-gray-900 mb-1">
                                {target.name}
                              </div>
                              
                              <div className="text-xs text-gray-600 mb-2">
                                {target.target_type.replace('_', ' ')}
                              </div>
                              
                              {target.description && (
                                <div className="text-xs text-gray-500 line-clamp-2">
                                  {target.description}
                                </div>
                              )}
                              
                              {/* Show mapped controls count */}
                              {(() => {
                                const mappedToTarget = existingMappings.filter(m => m.target_id === target.id).length;
                                return mappedToTarget > 0 && (
                                  <div className="mt-2">
                                    <Badge variant="secondary" className="text-xs">
                                      {mappedToTarget} mapped
                                    </Badge>
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            
            {/* Quick Analytics Overview */}
            {mappingAnalytics && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="shadow-sm">
                  <CardContent className="p-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600 mb-1">
                        {mappingAnalytics.mapping_coverage_percentage}%
                      </div>
                      <div className="text-sm text-gray-600">Coverage</div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="shadow-sm">
                  <CardContent className="p-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600 mb-1">
                        {mappingAnalytics.mapped_controls}
                      </div>
                      <div className="text-sm text-gray-600">Mapped</div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="shadow-sm">
                  <CardContent className="p-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600 mb-1">
                        {mappingAnalytics.ai_suggested_mappings}
                      </div>
                      <div className="text-sm text-gray-600">AI Suggested</div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="shadow-sm">
                  <CardContent className="p-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600 mb-1">
                        {mappingAnalytics.validated_mappings}
                      </div>
                      <div className="text-sm text-gray-600">Validated</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Advanced Analytics Tabs */}
            <Card className="shadow-sm">
              <CardContent className="p-0">
                <div className="flex items-center border-b">
                  {[
                    { id: 'coverage-heatmap', label: 'Coverage Heatmap', icon: TrendingUp },
                    { id: 'relationship-graph', label: 'Relationship Graph', icon: MapPin },
                    { id: 'gap-trend', label: 'Gap & Trend Analysis', icon: Zap },
                    { id: 'export-reports', label: 'Export Reports', icon: FileText }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedAnalyticsTab(tab.id)}
                      className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors ${
                        selectedAnalyticsTab === tab.id
                          ? 'border-b-2 border-purple-600 text-purple-600 bg-purple-50'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>
                
                <div className="p-6">
                  {selectedAnalyticsTab === 'coverage-heatmap' && (
                    <CoverageHeatmapView frameworkId={frameworkId} />
                  )}
                  
                  {selectedAnalyticsTab === 'relationship-graph' && (
                    <RelationshipGraphView frameworkId={frameworkId} />
                  )}
                  
                  {selectedAnalyticsTab === 'gap-trend' && (
                    <GapTrendAnalysisView frameworkId={frameworkId} />
                  )}
                  
                  {selectedAnalyticsTab === 'export-reports' && (
                    <ExportReportsView frameworkId={frameworkId} />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

// =====================================
// PHASE 1C-C: ADVANCED ANALYTICS COMPONENTS
// =====================================

const CoverageHeatmapView = ({ frameworkId }) => {
  const [heatmapData, setHeatmapData] = useState(null);
  const [dimension, setDimension] = useState('category');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHeatmapData = async () => {
      try {
        const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
        const token = localStorage.getItem('daakyi_session_id') || 'mock-token';
        
        const response = await fetch(
          `${backendUrl}/api/framework-management/frameworks/${frameworkId}/coverage-heatmap?dimension=${dimension}`,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          setHeatmapData(data);
        }
      } catch (error) {
        console.error('Error loading heatmap data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadHeatmapData();
  }, [frameworkId, dimension]);

  const getCoverageColor = (percentage) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 60) return 'bg-yellow-500';
    if (percentage >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Coverage Heatmap</h3>
        <select
          value={dimension}
          onChange={(e) => setDimension(e.target.value)}
          className="text-sm border border-gray-300 rounded px-3 py-1"
        >
          <option value="category">By Category</option>
          <option value="business_unit">By Business Unit</option>
          <option value="target_type">By Target Type</option>
        </select>
      </div>

      {heatmapData && (
        <div className="space-y-4">
          <div className="grid gap-2" style={{ gridTemplateColumns: `200px repeat(4, 1fr)` }}>
            {/* Header Row */}
            <div className="font-medium text-gray-700 p-2"></div>
            <div className="font-medium text-gray-700 p-2 text-center">Assessment</div>
            <div className="font-medium text-gray-700 p-2 text-center">Policy</div>
            <div className="font-medium text-gray-700 p-2 text-center">Risk</div>
            <div className="font-medium text-gray-700 p-2 text-center">Business Unit</div>
            
            {/* Data Rows */}
            {heatmapData.heatmap_data.map((row, index) => (
              <React.Fragment key={index}>
                <div className="font-medium p-2 bg-gray-50 truncate">
                  {row.category || row.business_unit || row.target_type}
                </div>
                {['assessment_section', 'policy', 'risk_category', 'business_unit'].map(targetType => {
                  const cellData = row[targetType] || row[targetType.replace('_', ' ')] || {};
                  const percentage = cellData.coverage_percentage || 0;
                  
                  return (
                    <div
                      key={targetType}
                      className={`p-2 text-center text-white font-medium rounded ${getCoverageColor(percentage)}`}
                    >
                      <div>{percentage}%</div>
                      <div className="text-xs opacity-90">
                        {cellData.mapped_count || 0} mapped
                      </div>
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
          
          {/* Legend */}
          <div className="flex items-center space-x-4 text-sm">
            <span className="text-gray-600">Coverage:</span>
            <div className="flex items-center space-x-1">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span>80%+</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span>60-79%</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-4 h-4 bg-orange-500 rounded"></div>
              <span>40-59%</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span>&lt;40%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const RelationshipGraphView = ({ frameworkId }) => {
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadGraphData = async () => {
      try {
        const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
        const token = localStorage.getItem('daakyi_session_id') || 'mock-token';
        
        const response = await fetch(
          `${backendUrl}/api/framework-management/frameworks/${frameworkId}/relationship-graph`,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          setGraphData(data);
        }
      } catch (error) {
        console.error('Error loading graph data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadGraphData();
  }, [frameworkId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Relationship Network</h3>
      
      {graphData && (
        <div className="space-y-4">
          {/* Network Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">
                {graphData.network_metrics.total_nodes}
              </div>
              <div className="text-sm text-gray-600">Total Nodes</div>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600">
                {graphData.network_metrics.total_edges}
              </div>
              <div className="text-sm text-gray-600">Connections</div>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-purple-600">
                {graphData.network_metrics.control_nodes}
              </div>
              <div className="text-sm text-gray-600">Controls</div>
            </div>
            
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-orange-600">
                {graphData.network_metrics.target_nodes}
              </div>
              <div className="text-sm text-gray-600">Targets</div>
            </div>
          </div>

          {/* Simplified Network Visualization */}
          <div className="bg-gray-50 p-6 rounded-lg min-h-64 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">Interactive Network Graph</p>
              <p className="text-sm text-gray-500">
                Network visualization showing {graphData.network_metrics.control_nodes} controls 
                connected to {graphData.network_metrics.target_nodes} targets
              </p>
              
              {/* Most Connected Items */}
              {graphData.network_metrics.most_connected_control && (
                <div className="mt-4 text-sm">
                  <p><strong>Most Connected Control:</strong> {graphData.network_metrics.most_connected_control}</p>
                  <p><strong>Most Connected Target:</strong> {graphData.network_metrics.most_connected_target}</p>
                </div>
              )}
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">Node Types</h4>
              <div className="space-y-1">
                {Object.entries(graphData.legend.node_types).map(([key, label]) => (
                  <div key={key} className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${key === 'control' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Target Types</h4>
              <div className="space-y-1">
                {Object.entries(graphData.legend.target_types).map(([key, label]) => (
                  <div key={key} className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded ${
                      key === 'assessment_section' ? 'bg-blue-400' :
                      key === 'policy' ? 'bg-purple-400' :
                      key === 'risk_category' ? 'bg-yellow-400' : 'bg-green-400'
                    }`}></div>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const GapTrendAnalysisView = ({ frameworkId }) => {
  const [analysisData, setAnalysisData] = useState(null);
  const [timePeriod, setTimePeriod] = useState('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalysisData = async () => {
      try {
        const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
        const token = localStorage.getItem('daakyi_session_id') || 'mock-token';
        
        const response = await fetch(
          `${backendUrl}/api/framework-management/frameworks/${frameworkId}/gap-trend-analysis?time_period=${timePeriod}`,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          setAnalysisData(data);
        }
      } catch (error) {
        console.error('Error loading analysis data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAnalysisData();
  }, [frameworkId, timePeriod]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Gap & Trend Analysis</h3>
        <select
          value={timePeriod}
          onChange={(e) => setTimePeriod(e.target.value)}
          className="text-sm border border-gray-300 rounded px-3 py-1"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="1y">Last year</option>
        </select>
      </div>

      {analysisData && (
        <div className="space-y-6">
          {/* Trend Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {analysisData.trend_analysis.current_coverage}%
                  </div>
                  <div className="text-sm text-gray-600">Current Coverage</div>
                  <div className={`text-xs mt-1 ${
                    analysisData.trend_analysis.coverage_change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {analysisData.trend_analysis.coverage_change >= 0 ? '+' : ''}
                    {analysisData.trend_analysis.coverage_change}% change
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600 mb-1">
                    {analysisData.trend_analysis.daily_mapping_rate}
                  </div>
                  <div className="text-sm text-gray-600">Daily Mapping Rate</div>
                  <div className="text-xs mt-1 text-gray-500">mappings per day</div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600 mb-1">
                    {analysisData.gap_analysis.total_unmapped}
                  </div>
                  <div className="text-sm text-gray-600">Unmapped Controls</div>
                  {analysisData.trend_analysis.estimated_completion && (
                    <div className="text-xs mt-1 text-gray-500">
                      Est. completion: {analysisData.trend_analysis.estimated_completion}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Gap Analysis by Priority */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Priority Gaps</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(analysisData.gap_analysis.priority_gaps).map(([priority, count]) => (
                  <div key={priority} className="text-center">
                    <div className={`text-xl font-bold mb-1 ${
                      priority === 'critical' ? 'text-red-600' :
                      priority === 'high' ? 'text-orange-600' :
                      priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {count}
                    </div>
                    <div className="text-sm text-gray-600 capitalize">{priority}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          {analysisData.recommendations && analysisData.recommendations.length > 0 && (
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Brain className="w-5 h-5 mr-2" />
                  AI Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysisData.recommendations.map((rec, index) => (
                    <div key={index} className="border-l-4 border-purple-500 pl-4">
                      <h4 className="font-medium text-gray-900">{rec.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                      <p className="text-sm text-purple-600 mt-2 font-medium">{rec.action}</p>
                      <Badge className={`mt-2 ${
                        rec.impact === 'high' ? 'bg-red-100 text-red-800' :
                        rec.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {rec.impact} impact
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

const ExportReportsView = ({ frameworkId }) => {
  const [exportLoading, setExportLoading] = useState(false);
  const [lastExport, setLastExport] = useState(null);

  const handleExport = async (reportType, format) => {
    setExportLoading(true);
    
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const token = localStorage.getItem('daakyi_session_id') || 'mock-token';
      
      const response = await fetch(
        `${backendUrl}/api/framework-management/frameworks/${frameworkId}/analytics-export?report_type=${reportType}&format=${format}&include_charts=true`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      if (response.ok) {
        const result = await response.json();
        setLastExport(result);
        
        // Show success message
        alert(`Export prepared successfully! Report: ${result.filename}`);
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Export Analytics Reports</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Report Types */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Available Reports</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Comprehensive Report</h4>
                  <p className="text-sm text-gray-600">Complete analytics with all visualizations</p>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleExport('comprehensive', 'pdf')}
                    disabled={exportLoading}
                  >
                    PDF
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleExport('comprehensive', 'xlsx')}
                    disabled={exportLoading}
                  >
                    Excel
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Coverage Analysis</h4>
                  <p className="text-sm text-gray-600">Detailed coverage metrics and heatmaps</p>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleExport('coverage', 'pdf')}
                    disabled={exportLoading}
                  >
                    PDF
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleExport('coverage', 'json')}
                    disabled={exportLoading}
                  >
                    JSON
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Gap Analysis</h4>
                  <p className="text-sm text-gray-600">Unmapped controls and quality issues</p>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleExport('gaps', 'csv')}
                    disabled={exportLoading}
                  >
                    CSV
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleExport('gaps', 'xlsx')}
                    disabled={exportLoading}
                  >
                    Excel
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Trend Analysis</h4>
                  <p className="text-sm text-gray-600">Historical progress and predictions</p>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleExport('trends', 'pdf')}
                    disabled={exportLoading}
                  >
                    PDF
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleExport('trends', 'json')}
                    disabled={exportLoading}
                  >
                    JSON
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Export Status */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Export Status</CardTitle>
          </CardHeader>
          <CardContent>
            {exportLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Preparing export...</p>
              </div>
            ) : lastExport ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">Export Ready</h4>
                  <div className="text-sm text-green-700 space-y-1">
                    <p><strong>Report:</strong> {lastExport.report_type}</p>
                    <p><strong>Format:</strong> {lastExport.format.toUpperCase()}</p>
                    <p><strong>File:</strong> {lastExport.filename}</p>
                    <p><strong>Generated:</strong> {new Date(lastExport.generated_at).toLocaleString()}</p>
                  </div>
                  
                  {lastExport.data_summary && (
                    <div className="mt-3 pt-3 border-t border-green-200">
                      <p className="text-sm text-green-700">
                        <strong>Data Points:</strong> {lastExport.data_summary.data_points} • 
                        <strong> Controls:</strong> {lastExport.data_summary.total_controls_analyzed} • 
                        <strong> Mappings:</strong> {lastExport.data_summary.total_mappings_included}
                      </p>
                    </div>
                  )}
                  
                  <Button className="mt-3" size="sm">
                    Download Report
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No exports generated yet</p>
                <p className="text-sm mt-1">Select a report type to begin</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ControlMappingEngine;