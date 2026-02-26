import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Panel,
  ReactFlowProvider,
  MarkerType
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
  Unlock
} from 'lucide-react';

// Import ReactFlow styles
import 'reactflow/dist/style.css';

// Custom Node Components
const FrameworkNode = ({ data, selected }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const Icon = data.icon || Shield;
  
  return (
    <div className={`px-4 py-3 shadow-lg rounded-xl border-2 bg-white transition-all duration-300 ${
      selected ? 'border-purple-500 shadow-purple-200' : 'border-gray-300 hover:border-purple-300'
    }`}>
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-lg bg-gradient-to-r ${data.color || 'from-purple-500 to-purple-600'} text-white`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 text-sm">{data.shortName}</h3>
          <p className="text-xs text-gray-600 truncate">{data.controls} controls</p>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 hover:bg-gray-100 rounded"
        >
          {isExpanded ? (
            <Minimize2 className="w-4 h-4 text-gray-500" />
          ) : (
            <Maximize2 className="w-4 h-4 text-gray-500" />
          )}
        </button>
      </div>
      
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-600">Adoption:</span>
              <span className="font-medium">{data.adoption_rate}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Complexity:</span>
              <span className="font-medium">{data.complexity_score}/10</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {data.industry_focus?.slice(0, 2).map(industry => (
                <span key={industry} className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                  {industry}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ControlNode = ({ data, selected }) => {
  const severityColors = {
    critical: 'border-red-500 bg-red-50',
    high: 'border-orange-500 bg-orange-50',
    medium: 'border-yellow-500 bg-yellow-50',
    low: 'border-blue-500 bg-blue-50',
    info: 'border-gray-500 bg-gray-50'
  };
  
  const severityColor = severityColors[data.severity] || severityColors.info;
  
  return (
    <div className={`px-3 py-2 shadow-md rounded-lg border-2 transition-all duration-300 ${
      selected ? 'shadow-lg border-purple-500' : severityColor
    }`}>
      <div className="flex items-center space-x-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-900 text-sm">{data.id}</h4>
          <p className="text-xs text-gray-600 truncate">{data.name}</p>
        </div>
        {data.confidence_score && (
          <div className="text-xs text-gray-500">
            {Math.round(data.confidence_score * 100)}%
          </div>
        )}
      </div>
      
      {data.correlation_rationale && (
        <div className="mt-2 pt-2 border-t border-gray-200">
          <p className="text-xs text-gray-600">{data.correlation_rationale}</p>
        </div>
      )}
    </div>
  );
};

// Custom Edge Component for Correlation Strength
const CorrelationEdge = ({ 
  id, 
  sourceX, 
  sourceY, 
  targetX, 
  targetY, 
  data,
  selected 
}) => {
  const edgePath = `M${sourceX},${sourceY} L${targetX},${targetY}`;
  
  const strengthColors = {
    high: '#10b981', // green
    medium: '#f59e0b', // yellow
    low: '#ef4444', // red
    minimal: '#6b7280' // gray
  };
  
  const strokeColor = strengthColors[data?.strength] || '#6b7280';
  const strokeWidth = selected ? 4 : data?.strength === 'high' ? 3 : data?.strength === 'medium' ? 2 : 1;
  
  return (
    <g>
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={data?.strength === 'minimal' ? '5,5' : 'none'}
        opacity={selected ? 1 : 0.8}
      />
      
      {/* Correlation strength label */}
      {data && (
        <text
          x={(sourceX + targetX) / 2}
          y={(sourceY + targetY) / 2 - 10}
          textAnchor="middle"
          fontSize="10"
          fill="#374151"
          className="pointer-events-none"
        >
          {data.confidence}%
        </text>
      )}
    </g>
  );
};

// Node types
const nodeTypes = {
  framework: FrameworkNode,
  control: ControlNode,
};

// Edge types  
const edgeTypes = {
  correlation: CorrelationEdge,
};

const VisualMappingCanvas = () => {
  // Component state
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedFrameworks, setSelectedFrameworks] = useState([]);
  const [mappingMode, setMappingMode] = useState('frameworks'); // frameworks, controls, correlations
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [showBackground, setShowBackground] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [correlationStrengthFilter, setCorrelationStrengthFilter] = useState('all');
  const [loading, setLoading] = useState(false);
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
      position: { x: 400, y: 100 }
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
      position: { x: 700, y: 100 }
    },
    {
      id: 'gdpr',
      shortName: 'GDPR',
      name: 'GDPR',
      controls: 23,
      adoption_rate: 100,
      complexity_score: 9.2,
      color: 'from-indigo-500 to-indigo-600',
      icon: Database,
      industry_focus: ['All Industries', 'EU Operations', 'Data Processing'],
      position: { x: 250, y: 300 }
    },
    {
      id: 'hipaa',
      shortName: 'HIPAA',
      name: 'HIPAA Security Rule',
      controls: 42,
      adoption_rate: 100,
      complexity_score: 7.5,
      color: 'from-red-500 to-red-600',
      icon: Activity,
      industry_focus: ['Healthcare', 'Health Insurance', 'Medical Devices'],
      position: { x: 550, y: 300 }
    },
    {
      id: 'pci_dss',
      shortName: 'PCI DSS',
      name: 'PCI DSS v4.0',
      controls: 78,
      adoption_rate: 95,
      complexity_score: 8.0,
      color: 'from-orange-500 to-orange-600',
      icon: Package,
      industry_focus: ['Retail', 'E-commerce', 'Financial Services'],
      position: { x: 100, y: 500 }
    }
  ];

  // Initialize with framework nodes
  useEffect(() => {
    const initialNodes = frameworksLibrary.map(framework => ({
      id: framework.id,
      type: 'framework',
      position: framework.position,
      data: framework,
      draggable: !isLocked
    }));
    
    setNodes(initialNodes);
  }, [isLocked, setNodes]);

  // Handle framework correlation
  const onConnect = useCallback((params) => {
    const correlationEdge = {
      ...params,
      type: 'correlation',
      animated: true,
      data: {
        strength: 'medium',
        confidence: Math.floor(Math.random() * 30) + 70, // 70-100%
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#f59e0b',
      },
    };
    
    setEdges((eds) => addEdge(correlationEdge, eds));
  }, [setEdges]);

  // Generate AI-powered correlations
  const generateCorrelations = async () => {
    setLoading(true);
    
    try {
      // Simulate AI correlation generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const correlationEdges = [];
      const frameworks = nodes.filter(node => node.type === 'framework');
      
      // Generate correlations between selected frameworks
      for (let i = 0; i < frameworks.length - 1; i++) {
        for (let j = i + 1; j < frameworks.length; j++) {
          const source = frameworks[i];
          const target = frameworks[j];
          
          // Calculate correlation strength based on framework characteristics
          const adoptionDiff = Math.abs(source.data.adoption_rate - target.data.adoption_rate);
          const complexityDiff = Math.abs(source.data.complexity_score - target.data.complexity_score);
          
          let strength = 'low';
          let confidence = Math.floor(Math.random() * 20) + 60; // 60-80%
          
          if (adoptionDiff < 20 && complexityDiff < 2) {
            strength = 'high';
            confidence = Math.floor(Math.random() * 15) + 85; // 85-100%
          } else if (adoptionDiff < 30 && complexityDiff < 3) {
            strength = 'medium';
            confidence = Math.floor(Math.random() * 20) + 70; // 70-90%
          }
          
          // Check for industry overlap
          const industryOverlap = source.data.industry_focus.some(industry => 
            target.data.industry_focus.includes(industry)
          );
          
          if (industryOverlap) {
            confidence += 10;
            if (strength === 'low') strength = 'medium';
            if (strength === 'medium') strength = 'high';
          }
          
          correlationEdges.push({
            id: `${source.id}-${target.id}`,
            source: source.id,
            target: target.id,
            type: 'correlation',
            animated: strength === 'high',
            data: {
              strength,
              confidence: Math.min(confidence, 100),
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: strength === 'high' ? '#10b981' : strength === 'medium' ? '#f59e0b' : '#ef4444',
            },
            style: {
              strokeWidth: strength === 'high' ? 3 : strength === 'medium' ? 2 : 1,
            }
          });
        }
      }
      
      setEdges(correlationEdges);
      
    } catch (error) {
      console.error('Correlation generation failed:', error);
    }
    
    setLoading(false);
  };

  // Clear all correlations
  const clearCorrelations = () => {
    setEdges([]);
  };

  // Auto-layout nodes using D3 force simulation
  const autoLayout = useCallback(() => {
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(edges).id(d => d.id).distance(200))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(400, 300))
      .force('collision', d3.forceCollide().radius(100));

    simulation.on('tick', () => {
      setNodes((nds) =>
        nds.map((node) => {
          const simNode = simulation.nodes().find(n => n.id === node.id);
          if (simNode) {
            return {
              ...node,
              position: { x: simNode.x, y: simNode.y }
            };
          }
          return node;
        })
      );
    });

    simulation.on('end', () => {
      console.log('Auto-layout complete');
    });
  }, [nodes, edges, setNodes]);

  // Export mapping data
  const exportMapping = () => {
    const mappingData = {
      nodes: nodes.map(node => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data
      })),
      edges: edges.map(edge => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        data: edge.data
      })),
      metadata: {
        created_at: new Date().toISOString(),
        total_frameworks: nodes.filter(n => n.type === 'framework').length,
        total_correlations: edges.length,
        avg_confidence: edges.reduce((sum, edge) => sum + (edge.data?.confidence || 0), 0) / edges.length
      }
    };
    
    const blob = new Blob([JSON.stringify(mappingData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `framework-mapping-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-blue-600 text-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-1">Visual Mapping Canvas</h1>
            <p className="text-purple-200">Interactive framework correlation with drag-and-drop intelligence</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="bg-white/10 backdrop-blur-sm px-3 py-1 rounded-lg text-sm">
              {edges.length} correlations
            </div>
            <div className="bg-white/10 backdrop-blur-sm px-3 py-1 rounded-lg text-sm">
              {nodes.filter(n => n.type === 'framework').length} frameworks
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
            onConnect={onConnect}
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
            {/* Controls Panel */}
            <Panel position="top-left" className="bg-white rounded-lg shadow-lg p-3 space-y-2">
              <div className="flex items-center space-x-2">
                <button
                  onClick={generateCorrelations}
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
                      <Brain className="w-4 h-4 mr-1" />
                      AI Correlate
                    </>
                  )}
                </button>
                
                <button
                  onClick={clearCorrelations}
                  className="bg-gray-600 text-white px-3 py-2 rounded-lg hover:bg-gray-700 flex items-center text-sm"
                >
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Clear
                </button>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={autoLayout}
                  className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 flex items-center text-sm"
                >
                  <GitBranch className="w-4 h-4 mr-1" />
                  Auto Layout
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
            
            {/* View Controls */}
            <Panel position="top-right" className="bg-white rounded-lg shadow-lg p-3 space-y-2">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowMiniMap(!showMiniMap)}
                  className={`px-3 py-2 rounded-lg text-sm ${
                    showMiniMap ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  <Grid className="w-4 h-4 mr-1" />
                  MiniMap
                </button>
                
                <button
                  onClick={() => setShowBackground(!showBackground)}
                  className={`px-3 py-2 rounded-lg text-sm ${
                    showBackground ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  <Layers className="w-4 h-4 mr-1" />
                  Grid
                </button>
              </div>
              
              <button
                onClick={exportMapping}
                className="w-full bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center text-sm"
              >
                <Download className="w-4 h-4 mr-1" />
                Export JSON
              </button>
            </Panel>
            
            {/* Statistics Panel */}
            <Panel position="bottom-left" className="bg-white rounded-lg shadow-lg p-3">
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-600">Frameworks:</span>
                  <span className="font-medium">{nodes.filter(n => n.type === 'framework').length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Correlations:</span>
                  <span className="font-medium">{edges.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Confidence:</span>
                  <span className="font-medium">
                    {edges.length > 0 
                      ? Math.round(edges.reduce((sum, edge) => sum + (edge.data?.confidence || 0), 0) / edges.length)
                      : 0}%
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
    </div>
  );
};

export default VisualMappingCanvas;