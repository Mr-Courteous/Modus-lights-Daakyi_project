import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Panel,
  ReactFlowProvider,
  MarkerType,
  Position
} from 'reactflow';
import * as d3 from 'd3';
import {
  Shield,
  Target,
  CheckCircle,
  Database,
  Activity,
  Package,
  Brain,
  Zap,
  Settings,
  Download,
  Upload,
  Save,
  RefreshCw,
  Maximize2,
  Minimize2,
  Filter,
  Search,
  Info,
  AlertTriangle,
  TrendingUp,
  GitBranch,
  Link2,
  Eye,
  EyeOff,
  Layers,
  MousePointer,
  Move,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Grid,
  Lock,
  Unlock,
  ChevronDown,
  ChevronRight,
  ArrowDown,
  ArrowRight,
  FileText,
  List,
  TreePine,
  Workflow,
  Network,
  Users,
  Clock,
  Star,
  Tag,
  ExternalLink,
  Copy,
  Share2,
  Camera
} from 'lucide-react';
import WorkflowProgressIndicator from '../common/WorkflowProgressIndicator';
import ContextualActionPanel from '../common/ContextualActionPanel';

// Import ReactFlow styles
import 'reactflow/dist/style.css';

// Enhanced Framework Node with Control Inheritance
const InheritanceFrameworkNode = ({ data, selected }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedControls, setExpandedControls] = useState(new Set());
  const [hoveredControl, setHoveredControl] = useState(null);
  const Icon = data.icon || Shield;
  
  const toggleControlExpansion = (controlId) => {
    const newExpanded = new Set(expandedControls);
    if (newExpanded.has(controlId)) {
      newExpanded.delete(controlId);
    } else {
      newExpanded.add(controlId);
    }
    setExpandedControls(newExpanded);
  };

  // Mock control hierarchy data with inheritance relationships
  const getControlHierarchy = () => {
    const baseControls = {
      'iso_27001': [
        {
          id: 'A.8',
          name: 'Asset Management',
          type: 'category',
          children: [
            {
              id: 'A.8.1',
              name: 'Responsibility for Assets',
              type: 'subcategory',
              children: [
                {
                  id: 'A.8.1.1',
                  name: 'Inventory of Assets',
                  type: 'control',
                  inheritedBy: ['NIST-ID.AM-1', 'SOC-CC6.1'],
                  dependsOn: [],
                  maturityLevel: 'implemented',
                  lastAssessed: '2024-01-15'
                },
                {
                  id: 'A.8.1.2',
                  name: 'Ownership of Assets',
                  type: 'control',
                  inheritedBy: ['NIST-ID.AM-2'],
                  dependsOn: ['A.8.1.1'],
                  maturityLevel: 'partial',
                  lastAssessed: '2024-01-20'
                }
              ]
            }
          ]
        },
        {
          id: 'A.9',
          name: 'Access Control',
          type: 'category',
          children: [
            {
              id: 'A.9.2',
              name: 'User Access Management',
              type: 'subcategory',
              children: [
                {
                  id: 'A.9.2.1',
                  name: 'User Registration',
                  type: 'control',
                  inheritedBy: ['NIST-PR.AC-1', 'SOC-CC6.2'],
                  dependsOn: [],
                  maturityLevel: 'implemented',
                  lastAssessed: '2024-01-10'
                }
              ]
            }
          ]
        }
      ],
      'nist_csf': [
        {
          id: 'ID',
          name: 'Identify',
          type: 'category',
          children: [
            {
              id: 'ID.AM',
              name: 'Asset Management',
              type: 'subcategory',
              children: [
                {
                  id: 'ID.AM-1',
                  name: 'Physical devices inventory',
                  type: 'control',
                  inheritsFrom: ['A.8.1.1'],
                  dependsOn: [],
                  maturityLevel: 'implemented',
                  lastAssessed: '2024-01-18'
                }
              ]
            }
          ]
        },
        {
          id: 'PR',
          name: 'Protect',
          type: 'category',
          children: [
            {
              id: 'PR.AC',
              name: 'Access Control',
              type: 'subcategory',
              children: [
                {
                  id: 'PR.AC-1',
                  name: 'Identity Management',
                  type: 'control',
                  inheritsFrom: ['A.9.2.1'],
                  dependsOn: ['ID.AM-1'],
                  maturityLevel: 'partial',
                  lastAssessed: '2024-01-22'
                }
              ]
            }
          ]
        }
      ],
      'soc_2': [
        {
          id: 'CC6',
          name: 'Logical Access',
          type: 'category',
          children: [
            {
              id: 'CC6.1',
              name: 'Logical Access Security',
              type: 'control',
              inheritsFrom: ['A.8.1.1'],
              dependsOn: [],
              maturityLevel: 'implemented',
              lastAssessed: '2024-01-25'
            },
            {
              id: 'CC6.2',
              name: 'User Access Authorization',
              type: 'control',
              inheritsFrom: ['A.9.2.1'],
              dependsOn: ['CC6.1'],
              maturityLevel: 'implemented',
              lastAssessed: '2024-01-25'
            }
          ]
        }
      ]
    };
    
    return baseControls[data.id] || [];
  };

  const getMaturityColor = (level) => {
    const colors = {
      'implemented': 'text-green-600 bg-green-100',
      'partial': 'text-yellow-600 bg-yellow-100',
      'not_implemented': 'text-red-600 bg-red-100',
      'not_assessed': 'text-gray-600 bg-gray-100'
    };
    return colors[level] || colors.not_assessed;
  };

  const renderControlTree = (controls, level = 0) => {
    return controls.map(control => (
      <div key={control.id} className={`ml-${level * 4}`}>
        <div 
          className={`flex items-center p-2 rounded-lg hover:bg-purple-50 transition-colors cursor-pointer ${
            hoveredControl === control.id ? 'bg-purple-50' : ''
          }`}
          onMouseEnter={() => setHoveredControl(control.id)}
          onMouseLeave={() => setHoveredControl(null)}
          onClick={() => control.children && toggleControlExpansion(control.id)}
        >
          {/* Expansion Icon */}
          {control.children && (
            <div className="mr-2">
              {expandedControls.has(control.id) ? (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-500" />
              )}
            </div>
          )}
          
          {/* Control Icon */}
          <div className="mr-2">
            {control.type === 'category' && <List className="w-4 h-4 text-purple-600" />}
            {control.type === 'subcategory' && <TreePine className="w-4 h-4 text-blue-600" />}
            {control.type === 'control' && <CheckCircle className="w-4 h-4 text-green-600" />}
          </div>
          
          {/* Control Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <span className="font-medium text-sm text-gray-900">{control.id}</span>
              {control.maturityLevel && (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMaturityColor(control.maturityLevel)}`}>
                  {control.maturityLevel.replace('_', ' ')}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-600 truncate">{control.name}</p>
            
            {/* Inheritance Indicators */}
            {control.inheritsFrom && control.inheritsFrom.length > 0 && (
              <div className="mt-1 flex items-center space-x-1">
                <ArrowRight className="w-3 h-3 text-blue-500" />
                <span className="text-xs text-blue-600">
                  Inherits from: {control.inheritsFrom.join(', ')}
                </span>
              </div>
            )}
            
            {control.inheritedBy && control.inheritedBy.length > 0 && (
              <div className="mt-1 flex items-center space-x-1">
                <ArrowDown className="w-3 h-3 text-green-500" />
                <span className="text-xs text-green-600">
                  Inherited by: {control.inheritedBy.join(', ')}
                </span>
              </div>
            )}
            
            {control.dependsOn && control.dependsOn.length > 0 && (
              <div className="mt-1 flex items-center space-x-1">
                <Link2 className="w-3 h-3 text-orange-500" />
                <span className="text-xs text-orange-600">
                  Depends on: {control.dependsOn.join(', ')}
                </span>
              </div>
            )}
          </div>
          
          {/* Last Assessed */}
          {control.lastAssessed && (
            <div className="text-xs text-gray-500">
              {new Date(control.lastAssessed).toLocaleDateString()}
            </div>
          )}
        </div>
        
        {/* Render Children */}
        {control.children && expandedControls.has(control.id) && (
          <div className="ml-4 mt-2 border-l-2 border-gray-200 pl-4">
            {renderControlTree(control.children, level + 1)}
          </div>
        )}
      </div>
    ));
  };

  return (
    <div className={`px-4 py-3 shadow-lg rounded-xl border-2 bg-white transition-all duration-300 ${
      selected ? 'border-purple-500 shadow-purple-200' : 'border-gray-300 hover:border-purple-300'
    }`} style={{ minWidth: isExpanded ? '600px' : '280px', maxWidth: isExpanded ? '800px' : '280px' }}>
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-lg bg-gradient-to-r ${data.color || 'from-purple-500 to-purple-600'} text-white`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 text-sm">{data.shortName}</h3>
          <p className="text-xs text-gray-600">{data.controls} controls</p>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 hover:bg-gray-100 rounded"
          title={isExpanded ? 'Collapse controls' : 'Expand controls'}
        >
          {isExpanded ? (
            <Minimize2 className="w-4 h-4 text-gray-500" />
          ) : (
            <TreePine className="w-4 h-4 text-gray-500" />
          )}
        </button>
      </div>
      
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-200 max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-gray-900 text-sm">Control Hierarchy</h4>
            <div className="flex items-center space-x-1 text-xs text-gray-500">
              <Network className="w-3 h-3" />
              <span>{getControlHierarchy().reduce((sum, cat) => sum + (cat.children ? cat.children.reduce((subSum, sub) => subSum + (sub.children ? sub.children.length : 1), 0) : 1), 0)} controls</span>
            </div>
          </div>
          
          <div className="space-y-1">
            {renderControlTree(getControlHierarchy())}
          </div>
          
          {/* Control Actions */}
          <div className="mt-4 pt-3 border-t border-gray-200 flex space-x-2">
            <button className="flex-1 bg-purple-100 text-purple-700 px-3 py-2 rounded-lg hover:bg-purple-200 transition-colors text-xs font-medium">
              <Download className="w-3 h-3 mr-1 inline" />
              Export Controls
            </button>
            <button className="flex-1 bg-blue-100 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-200 transition-colors text-xs font-medium">
              <Eye className="w-3 h-3 mr-1 inline" />  
              View Matrix
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Enhanced Inheritance Edge Component
const InheritanceEdge = ({ 
  id, 
  sourceX, 
  sourceY, 
  targetX, 
  targetY, 
  data,
  selected 
}) => {
  const edgePath = `M${sourceX},${sourceY} L${targetX},${targetY}`;
  
  const relationshipColors = {
    inherits: '#10b981', // green - inheritance relationship
    depends: '#f59e0b', // yellow - dependency relationship  
    correlates: '#8b5cf6', // purple - correlation relationship
    conflicts: '#ef4444' // red - conflicting relationship
  };
  
  const strokeColor = relationshipColors[data?.relationship] || '#8b5cf6';
  const strokeWidth = selected ? 4 : data?.strength === 'high' ? 3 : data?.strength === 'medium' ? 2 : 1;
  const strokeDasharray = data?.relationship === 'depends' ? '8,4' : data?.relationship === 'conflicts' ? '4,4' : 'none';
  
  return (
    <g>
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={strokeDasharray}
        opacity={selected ? 1 : 0.7}
        markerEnd="url(#arrowhead)"
      />
      
      {/* Relationship label */}
      {data && (
        <text
          x={(sourceX + targetX) / 2}
          y={(sourceY + targetY) / 2 - 10}
          textAnchor="middle"
          fontSize="10"
          fill="#374151"
          className="pointer-events-none"
        >
          {data.relationship}: {data.confidence}%
        </text>
      )}
      
      {/* Arrow marker definition */}
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill={strokeColor}
          />
        </marker>
      </defs>
    </g>
  );
};

// Control Inheritance Matrix Component
const InheritanceMatrix = ({ frameworks, onClose }) => {
  const [selectedFramework, setSelectedFramework] = useState(frameworks[0]?.id);
  const [matrixData, setMatrixData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    generateInheritanceMatrix();
  }, [selectedFramework]);

  const generateInheritanceMatrix = async () => {
    setLoading(true);
    
    // Simulate matrix generation
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock inheritance matrix data
    const mockMatrix = [
      {
        sourceControl: 'A.8.1.1',
        sourceName: 'Inventory of Assets',
        inheritedControls: [
          { id: 'ID.AM-1', framework: 'NIST CSF', confidence: 95, relationship: 'direct' },
          { id: 'CC6.1', framework: 'SOC 2', confidence: 87, relationship: 'partial' }
        ]
      },
      {
        sourceControl: 'A.9.2.1',
        sourceName: 'User Registration',
        inheritedControls: [
          { id: 'PR.AC-1', framework: 'NIST CSF', confidence: 92, relationship: 'direct' },
          { id: 'CC6.2', framework: 'SOC 2', confidence: 89, relationship: 'direct' }
        ]
      }
    ];
    
    setMatrixData(mockMatrix);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg max-w-4xl w-full max-h-[80vh] overflow-y-auto">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Control Inheritance Matrix</h3>
            <p className="text-gray-600">Cross-framework control relationships and dependencies</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <Minimize2 className="w-6 h-6" />
          </button>
        </div>
      </div>
      
      <div className="p-6">
        {/* Framework Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Source Framework</label>
          <select
            value={selectedFramework}
            onChange={(e) => setSelectedFramework(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            {frameworks.map(framework => (
              <option key={framework.id} value={framework.id}>
                {framework.shortName}
              </option>
            ))}
          </select>
        </div>
        
        {loading ? (
          <div className="text-center py-8">
            <RefreshCw className="w-8 h-8 text-purple-600 mx-auto animate-spin mb-3" />
            <p className="text-gray-600">Generating inheritance matrix...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {matrixData.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{item.sourceControl}</h4>
                    <p className="text-sm text-gray-600">{item.sourceName}</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {item.inheritedControls.length} inheritance(s)
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {item.inheritedControls.map((inherited, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{inherited.id}</span>
                        <span className="text-xs text-gray-500">{inherited.framework}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{width: `${inherited.confidence}%`}}
                          ></div>
                        </div>
                        <span className="text-xs font-medium text-gray-600">{inherited.confidence}%</span>
                      </div>
                      <div className="mt-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          inherited.relationship === 'direct' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {inherited.relationship}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Export Options */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex space-x-3">
            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </button>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center">
              <FileText className="w-4 h-4 mr-2" />
              Export JSON
            </button>
            <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center">
              <Camera className="w-4 h-4 mr-2" />
              Export Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Node types
const nodeTypes = {
  framework: InheritanceFrameworkNode,
};

// Edge types  
const edgeTypes = {
  inheritance: InheritanceEdge,
};

const ControlInheritanceManager = () => {
  // Component state
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [showMatrix, setShowMatrix] = useState(false);
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [showBackground, setShowBackground] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [selectedRelationshipType, setSelectedRelationshipType] = useState('all');
  const [loading, setLoading] = useState(false);
  const [showContextualPanel, setShowContextualPanel] = useState(true);
  const reactFlowWrapper = useRef(null);

  // Framework library data
  const frameworksLibrary = [
    {
      id: 'iso_27001',
      shortName: 'ISO 27001',
      name: 'ISO/IEC 27001:2022',
      controls: 114,
      adoption_rate: 85,
      complexity_score: 8.5,
      color: 'from-blue-500 to-blue-600',
      icon: Shield,
      industry_focus: ['Financial Services', 'Healthcare', 'Technology'],
      position: { x: 100, y: 100 }
    },
    {
      id: 'nist_csf',
      shortName: 'NIST CSF',
      name: 'NIST CSF v2.0',
      controls: 108,
      adoption_rate: 78,
      complexity_score: 7.8,
      color: 'from-purple-500 to-purple-600',
      icon: Target,
      industry_focus: ['Critical Infrastructure', 'Government', 'Manufacturing'],
      position: { x: 500, y: 100 }
    },
    {
      id: 'soc_2',
      shortName: 'SOC 2',
      name: 'SOC 2 Type II',
      controls: 64,
      adoption_rate: 92,
      complexity_score: 6.5,
      color: 'from-green-500 to-green-600',
      icon: CheckCircle,
      industry_focus: ['SaaS', 'Cloud Services', 'Technology'],
      position: { x: 300, y: 300 }
    }
  ];

  // Initialize with framework nodes
  useEffect(() => {
    const initialNodes = frameworksLibrary.slice(0, 3).map(framework => ({
      id: framework.id,
      type: 'framework',
      position: framework.position,
      data: framework,
      draggable: !isLocked
    }));
    
    setNodes(initialNodes);
  }, [isLocked, setNodes]);

  // Generate inheritance relationships
  const generateInheritanceRelationships = async () => {
    setLoading(true);
    
    try {
      // Simulate AI inheritance analysis
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      const inheritanceEdges = [
        {
          id: 'iso-to-nist-inheritance',
          source: 'iso_27001',
          target: 'nist_csf',
          type: 'inheritance',
          animated: true,
          data: {
            relationship: 'inherits',
            confidence: 94,
            details: 'Asset management controls inherit to NIST ID.AM'
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#10b981',
          },
        },
        {
          id: 'iso-to-soc2-inheritance',
          source: 'iso_27001',
          target: 'soc_2',
          type: 'inheritance',
          animated: true,
          data: {
            relationship: 'inherits',
            confidence: 89,
            details: 'Access control inheritance to SOC 2 CC6'
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#10b981',
          },
        },
        {
          id: 'nist-to-soc2-dependency',
          source: 'nist_csf',
          target: 'soc_2',
          type: 'inheritance',
          data: {
            relationship: 'depends',
            confidence: 76,
            details: 'NIST PR.AC depends on SOC 2 logical access'
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#f59e0b',
          },
        }
      ];
      
      setEdges(inheritanceEdges);
      
    } catch (error) {
      console.error('Inheritance generation failed:', error);
    }
    
    setLoading(false);
  };

  // Clear relationships
  const clearRelationships = () => {
    setEdges([]);
  };

  // Import control relationships
  const importRelationships = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.csv';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target.result);
            // Process imported relationship data
            console.log('Imported relationships:', data);
            // Update edges based on imported data
          } catch (error) {
            console.error('Import failed:', error);
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  // Export control relationships
  const exportRelationships = () => {
    const relationshipData = {
      frameworks: nodes.map(node => ({
        id: node.id,
        name: node.data.shortName,
        position: node.position
      })),
      relationships: edges.map(edge => ({
        source: edge.source,
        target: edge.target,
        type: edge.data?.relationship || 'correlation',
        confidence: edge.data?.confidence || 0,
        details: edge.data?.details || ''
      })),
      metadata: {
        exported_at: new Date().toISOString(),
        total_frameworks: nodes.length,
        total_relationships: edges.length,
        relationship_types: [...new Set(edges.map(e => e.data?.relationship).filter(Boolean))]
      }
    };
    
    const blob = new Blob([JSON.stringify(relationshipData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `control-inheritance-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export as image
  const exportAsImage = () => {
    // This would capture the canvas as PNG/SVG
    console.log('Export as image functionality');
  };

  return (
    <div className="h-screen bg-gray-50">
      {/* Workflow Progress Indicator */}
      <WorkflowProgressIndicator 
        currentPhase="analyze" 
        overallProgress={85} 
      />

      {/* Contextual Action Panel */}
      <ContextualActionPanel
        userRole="analyst"
        currentModule="control-inheritance"
        isVisible={showContextualPanel}
        onToggle={setShowContextualPanel}
      />

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-blue-600 text-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-1">Control Inheritance Manager</h1>
            <p className="text-purple-200">Advanced control hierarchy & dependency visualization</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="bg-white/10 backdrop-blur-sm px-3 py-1 rounded-lg text-sm">
              {edges.length} relationships
            </div>
            <div className="bg-white/10 backdrop-blur-sm px-3 py-1 rounded-lg text-sm">
              {nodes.length} frameworks
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Canvas Area */}
      <div className="relative h-full">
        <ReactFlowProvider>
          <ReactFlow
            ref={reactFlowWrapper}
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            connectionMode="loose"
            fitView
            attributionPosition="bottom-left"
            className="bg-gray-50"
            nodesDraggable={!isLocked}
            nodesConnectable={!isLocked}
            elementsSelectable={!isLocked}
          >
            {/* Advanced Controls Panel */}
            <Panel position="top-left" className="bg-white rounded-lg shadow-lg p-3 space-y-2">
              <div className="flex items-center space-x-2">
                <button
                  onClick={generateInheritanceRelationships}
                  disabled={loading}
                  className="bg-purple-600 text-white px-3 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center text-sm"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Network className="w-4 h-4 mr-1" />
                      AI Inherit
                    </>
                  )}
                </button>
                
                <button
                  onClick={clearRelationships}
                  className="bg-gray-600 text-white px-3 py-2 rounded-lg hover:bg-gray-700 flex items-center text-sm"
                >
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Clear
                </button>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowMatrix(true)}
                  className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 flex items-center text-sm"
                >
                  <Grid className="w-4 h-4 mr-1" />
                  Matrix View
                </button>
                
                <button
                  onClick={() => setIsLocked(!isLocked)}
                  className={`px-3 py-2 rounded-lg flex items-center text-sm ${
                    isLocked ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {isLocked ? <Lock className="w-4 h-4 mr-1" /> : <Unlock className="w-4 h-4 mr-1" />}
                  {isLocked ? 'Locked' : 'Unlocked'}
                </button>
              </div>
            </Panel>
            
            {/* Import/Export Panel */}
            <Panel position="top-right" className="bg-white rounded-lg shadow-lg p-3 space-y-2">
              <div className="flex items-center space-x-2">
                <button
                  onClick={importRelationships}
                  className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center text-sm"
                >
                  <Upload className="w-4 h-4 mr-1" />
                  Import
                </button>
                
                <button
                  onClick={exportRelationships}
                  className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 flex items-center text-sm"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </button>
              </div>
              
              <button
                onClick={exportAsImage}
                className="w-full bg-orange-600 text-white px-3 py-2 rounded-lg hover:bg-orange-700 flex items-center justify-center text-sm"
              >
                <Camera className="w-4 h-4 mr-1" />
                Export PNG
              </button>
            </Panel>
            
            {/* Statistics Panel */}
            <Panel position="bottom-left" className="bg-white rounded-lg shadow-lg p-3">
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-600">Frameworks:</span>
                  <span className="font-medium">{nodes.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Relationships:</span>
                  <span className="font-medium">{edges.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Inheritance:</span>
                  <span className="font-medium text-green-600">
                    {edges.filter(e => e.data?.relationship === 'inherits').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Dependencies:</span>
                  <span className="font-medium text-yellow-600">
                    {edges.filter(e => e.data?.relationship === 'depends').length}
                  </span>
                </div>
              </div>
            </Panel>
            
            {showMiniMap && (
              <MiniMap 
                nodeColor={(node) => {
                  if (node.type === 'framework') return '#8b5cf6';
                  return '#6b7280';
                }}
                className="bg-white border border-gray-200 rounded-lg"
              />
            )}
            
            <Controls 
              className="bg-white border border-gray-200 rounded-lg"
              showZoom={true}
              showFitView={true}
              showInteractive={true}
            />
            
            {showBackground && (
              <Background 
                variant="dots" 
                gap={20} 
                size={1} 
                color="#e5e7eb"
                className="opacity-50"
              />
            )}
          </ReactFlow>
        </ReactFlowProvider>
      </div>
      
      {/* Inheritance Matrix Modal */}
      {showMatrix && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <InheritanceMatrix 
            frameworks={frameworksLibrary} 
            onClose={() => setShowMatrix(false)} 
          />
        </div>
      )}
    </div>
  );
};

export default ControlInheritanceManager;