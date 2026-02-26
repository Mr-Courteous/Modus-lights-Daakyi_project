import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Progress } from '../ui/progress';
import {
  Database,
  Play,
  Pause,
  RotateCcw,
  Activity,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Shield,
  BarChart3,
  PieChart,
  Target,
  Zap,
  FileText,
  Settings
} from 'lucide-react';

const LiveDataSimulationEngine = () => {
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState('enterprise');
  const [currentPhase, setCurrentPhase] = useState('assess');
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [realTimeMetrics, setRealTimeMetrics] = useState({});

  // Simulation Data Generation Engine
  const simulationScenarios = {
    enterprise: {
      name: "Enterprise Financial Services",
      userCount: 47,
      assessmentCount: 18,
      evidenceCount: 1247,
      frameworkCount: 5,
      avgComplianceScore: 78.4,
      criticalIssues: 12,
      riskScore: 67.2,
      budgetUtilized: 2400000,
      characteristics: {
        highVolume: true,
        multiFramework: true,
        strictDeadlines: true,
        executiveFocus: true
      }
    },
    midmarket: {
      name: "Mid-Market Technology Company",
      userCount: 23,
      assessmentCount: 8,
      evidenceCount: 412,
      frameworkCount: 3,
      avgComplianceScore: 84.1,
      criticalIssues: 5,
      riskScore: 58.9,
      budgetUtilized: 580000,
      characteristics: {
        rapidGrowth: true,
        agileProcess: true,
        costConscious: true,
        innovationFocused: true
      }
    },
    smb: {
      name: "Small Healthcare Provider",
      userCount: 8,
      assessmentCount: 3,
      evidenceCount: 156,
      frameworkCount: 2,
      avgComplianceScore: 71.6,
      criticalIssues: 3,
      riskScore: 72.8,
      budgetUtilized: 125000,
      characteristics: {
        resourceConstrained: true,
        regulatoryFocused: true,
        simplicity: true,
        expertiseNeeded: true
      }
    }
  };

  // Real-time data generators
  const generateRealTimeMetrics = () => {
    const scenario = simulationScenarios[selectedScenario];
    const baseMetrics = {
      activeUsers: Math.floor(scenario.userCount * 0.3 + Math.random() * scenario.userCount * 0.4),
      assessmentsInProgress: Math.floor(scenario.assessmentCount * 0.6 + Math.random() * scenario.assessmentCount * 0.3),
      evidenceProcessing: Math.floor(scenario.evidenceCount * 0.05 + Math.random() * scenario.evidenceCount * 0.1),
      riskScoreChange: (Math.random() - 0.5) * 2,
      complianceScoreChange: (Math.random() - 0.5) * 1.5,
      newFindings: Math.floor(Math.random() * 3),
      resolvedIssues: Math.floor(Math.random() * 2),
      auditProgress: Math.floor(Math.random() * 100),
      systemLoad: Math.random() * 100,
      responseTime: 800 + Math.random() * 400
    };

    return baseMetrics;
  };

  // Compliance Journey Simulation
  const phaseSimulations = {
    assess: {
      name: "ASSESS Phase",
      duration: "2-4 weeks",
      activities: [
        "Initializing framework scoping...",
        "Conducting stakeholder interviews...",
        "Performing initial gap analysis...",
        "Uploading baseline documentation...",
        "Running AI-powered risk assessment..."
      ],
      metrics: {
        scopingComplete: 85,
        stakeholderEngagement: 92,
        documentationCoverage: 67,
        riskIdentification: 78
      }
    },
    map: {
      name: "MAP Phase",
      duration: "1-2 weeks",
      activities: [
        "Analyzing framework correlations...",
        "Mapping control inheritance...",
        "Identifying dependencies...",
        "Optimizing resource allocation...",
        "Creating visual relationship maps..."
      ],
      metrics: {
        frameworkCorrelation: 94,
        controlInheritance: 87,
        dependencyMapping: 91,
        resourceOptimization: 83
      }
    },
    analyze: {
      name: "ANALYZE Phase",
      duration: "1 week",
      activities: [
        "Generating severity heatmaps...",
        "Modeling interdependencies...",
        "Running predictive forecasts...",
        "Calculating business impact...",
        "Preparing executive insights..."
      ],
      metrics: {
        heatmapAccuracy: 96,
        predictiveConfidence: 89,
        businessImpactAnalysis: 92,
        executiveInsights: 88
      }
    },
    report: {
      name: "REPORT Phase",
      duration: "1-2 weeks",
      activities: [
        "Compiling audit packages...",
        "Bundling evidence collections...",
        "Generating stakeholder reports...",
        "Creating executive presentations...",
        "Finalizing compliance documentation..."
      ],
      metrics: {
        auditReadiness: 89,
        evidenceCompleteness: 94,
        stakeholderSatisfaction: 91,
        complianceVerification: 87
      }
    }
  };

  // Start simulation
  const startSimulation = () => {
    setSimulationRunning(true);
    setSimulationProgress(0);
  };

  // Stop simulation
  const stopSimulation = () => {
    setSimulationRunning(false);
  };

  // Reset simulation
  const resetSimulation = () => {
    setSimulationRunning(false);
    setSimulationProgress(0);
    setRealTimeMetrics({});
  };

  // Simulation effect
  useEffect(() => {
    let interval;
    if (simulationRunning) {
      interval = setInterval(() => {
        setRealTimeMetrics(generateRealTimeMetrics());
        setSimulationProgress(prev => Math.min(prev + Math.random() * 3, 100));
        
        // Simulate phase progression
        if (simulationProgress > 25 && currentPhase === 'assess') {
          setCurrentPhase('map');
        } else if (simulationProgress > 50 && currentPhase === 'map') {
          setCurrentPhase('analyze');
        } else if (simulationProgress > 75 && currentPhase === 'analyze') {
          setCurrentPhase('report');
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [simulationRunning, simulationProgress, currentPhase]);

  const currentScenario = simulationScenarios[selectedScenario];
  const currentPhaseData = phaseSimulations[currentPhase];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              Live Data Simulation Engine
            </h1>
            <p className="text-gray-600 mt-2">
              Real-time compliance workflow demonstration with sanitized enterprise data
            </p>
          </div>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            Priority 2: Live Demo Environment
          </Badge>
        </div>

        {/* Simulation Controls */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg text-blue-900 flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Simulation Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Organization Scenario</label>
                <Select value={selectedScenario} onValueChange={setSelectedScenario}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="enterprise">Enterprise Financial Services</SelectItem>
                    <SelectItem value="midmarket">Mid-Market Technology</SelectItem>
                    <SelectItem value="smb">Small Healthcare Provider</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Current Phase</label>
                <Select value={currentPhase} onValueChange={setCurrentPhase}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="assess">ASSESS</SelectItem>
                    <SelectItem value="map">MAP</SelectItem>
                    <SelectItem value="analyze">ANALYZE</SelectItem>
                    <SelectItem value="report">REPORT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Simulation Progress</label>
                <div className="flex items-center space-x-2">
                  <Progress value={simulationProgress} className="flex-1" />
                  <span className="text-sm font-medium w-12">{Math.round(simulationProgress)}%</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Controls</label>
                <div className="flex space-x-2">
                  <Button
                    onClick={startSimulation}
                    disabled={simulationRunning}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Play className="h-4 w-4 mr-1" />
                    Start
                  </Button>
                  <Button
                    onClick={stopSimulation}
                    disabled={!simulationRunning}
                    size="sm"
                    variant="outline"
                  >
                    <Pause className="h-4 w-4 mr-1" />
                    Pause
                  </Button>
                  <Button
                    onClick={resetSimulation}
                    size="sm"
                    variant="outline"
                  >
                    <RotateCcw className="h-4 w-4 mr-1" />
                    Reset
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scenario Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg text-blue-900 flex items-center">
              <Database className="h-5 w-5 mr-2" />
              Scenario: {currentScenario.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <Users className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                <div className="text-2xl font-bold text-blue-900">{currentScenario.userCount}</div>
                <div className="text-sm text-blue-600">Users</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <FileText className="h-6 w-6 text-green-600 mx-auto mb-1" />
                <div className="text-2xl font-bold text-green-900">{currentScenario.assessmentCount}</div>
                <div className="text-sm text-green-600">Assessments</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <Shield className="h-6 w-6 text-purple-600 mx-auto mb-1" />
                <div className="text-2xl font-bold text-purple-900">{currentScenario.evidenceCount}</div>
                <div className="text-sm text-purple-600">Evidence Items</div>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <Target className="h-6 w-6 text-orange-600 mx-auto mb-1" />
                <div className="text-2xl font-bold text-orange-900">{currentScenario.frameworkCount}</div>
                <div className="text-sm text-orange-600">Frameworks</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-blue-900 flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Real-Time Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Active Users</span>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span className="font-medium">{realTimeMetrics.activeUsers || 0}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Processing Queue</span>
                <span className="font-medium">{realTimeMetrics.evidenceProcessing || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">System Load</span>
                <span className="font-medium">{Math.round(realTimeMetrics.systemLoad || 0)}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Response Time</span>
                <span className="font-medium">{Math.round(realTimeMetrics.responseTime || 0)}ms</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Phase Details */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg text-blue-900 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            {currentPhaseData.name} - {currentPhaseData.duration}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Current Activities</h4>
              <div className="space-y-2">
                {currentPhaseData.activities.map((activity, index) => (
                  <div key={index} className="flex items-center p-2 bg-gray-50 rounded-lg">
                    {simulationRunning ? (
                      <Activity className="h-4 w-4 text-blue-500 mr-3 animate-pulse" />
                    ) : (
                      <Clock className="h-4 w-4 text-gray-400 mr-3" />
                    )}
                    <span className="text-sm text-gray-700">{activity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Phase Metrics</h4>
              <div className="space-y-3">
                {Object.entries(currentPhaseData.metrics).map(([metric, value]) => (
                  <div key={metric} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 capitalize">{metric.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="font-medium">{value}%</span>
                    </div>
                    <Progress value={value} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Real-Time Analytics Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-900">
                  {(currentScenario.avgComplianceScore + (realTimeMetrics.complianceScoreChange || 0)).toFixed(1)}%
                </div>
                <div className="text-sm text-green-600">Compliance Score</div>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
            {realTimeMetrics.complianceScoreChange && (
              <div className="mt-2 text-xs text-green-600">
                {realTimeMetrics.complianceScoreChange > 0 ? '+' : ''}
                {realTimeMetrics.complianceScoreChange.toFixed(2)} from last update
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-900">
                  {(currentScenario.riskScore + (realTimeMetrics.riskScoreChange || 0)).toFixed(1)}
                </div>
                <div className="text-sm text-blue-600">Risk Score</div>
              </div>
              <Shield className="h-8 w-8 text-blue-500" />
            </div>
            {realTimeMetrics.riskScoreChange && (
              <div className="mt-2 text-xs text-blue-600">
                {realTimeMetrics.riskScoreChange > 0 ? '+' : ''}
                {realTimeMetrics.riskScoreChange.toFixed(2)} trend analysis
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-900">
                  {(currentScenario.criticalIssues + (realTimeMetrics.newFindings || 0) - (realTimeMetrics.resolvedIssues || 0))}
                </div>
                <div className="text-sm text-orange-600">Active Issues</div>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
            {(realTimeMetrics.newFindings || realTimeMetrics.resolvedIssues) && (
              <div className="mt-2 text-xs text-orange-600">
                +{realTimeMetrics.newFindings || 0} new, -{realTimeMetrics.resolvedIssues || 0} resolved
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-900">
                  {realTimeMetrics.auditProgress || Math.round(simulationProgress)}%
                </div>
                <div className="text-sm text-purple-600">Audit Readiness</div>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-500" />
            </div>
            <div className="mt-2 text-xs text-purple-600">
              {simulationRunning ? 'Live updating...' : 'Static snapshot'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Demo Journey Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-blue-900 flex items-center">
            <Target className="h-5 w-5 mr-2" />
            "ASSESS → MAP → ANALYZE → REPORT" Journey Simulation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Journey Progress Bar */}
            <div className="relative">
              <div className="flex justify-between mb-2">
                {Object.keys(phaseSimulations).map((phase, index) => (
                  <div key={phase} className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      phase === currentPhase 
                        ? 'bg-blue-600 text-white' 
                        : Object.keys(phaseSimulations).indexOf(currentPhase) > index
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-300 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="text-xs mt-1 font-medium">{phase.toUpperCase()}</div>
                  </div>
                ))}
              </div>
              <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-300 -z-10">
                <div 
                  className="h-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${(Object.keys(phaseSimulations).indexOf(currentPhase) / (Object.keys(phaseSimulations).length - 1)) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Current Phase Summary */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-blue-900">Current Phase: {currentPhaseData.name}</h4>
                <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-300">
                  {simulationRunning ? 'Active Simulation' : 'Simulation Paused'}
                </Badge>
              </div>
              <p className="text-sm text-blue-700">{currentPhaseData.name} activities are demonstrating real-world compliance workflow with sanitized data from {currentScenario.name}.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LiveDataSimulationEngine;