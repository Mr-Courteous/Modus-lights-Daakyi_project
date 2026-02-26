import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  TrendingUp, 
  AlertTriangle, 
  DollarSign, 
  Shield,
  Users,
  BarChart3,
  PieChart,
  Activity,
  Target,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';
import { stakeholderPersonas, frameworkTestScenarios, complianceFlowScenarios } from '../../data/stakeholderPersonas';

const StakeholderTestingDashboard = () => {
  const [selectedPersona, setSelectedPersona] = useState('executive');
  const [selectedFramework, setSelectedFramework] = useState('nistcsf');
  const [selectedDevice, setSelectedDevice] = useState('desktop');
  const [testingPhase, setTestingPhase] = useState('assess');

  const currentPersona = stakeholderPersonas[selectedPersona];
  const currentFramework = frameworkTestScenarios[selectedFramework];
  const currentPhase = complianceFlowScenarios[testingPhase];

  // Executive Dashboard Components
  const ExecutiveDashboard = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
      {/* Executive KPIs */}
      <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-purple-700 flex items-center">
            <Shield className="h-4 w-4 mr-2" />
            Overall Risk Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-purple-900 mb-1">72.4</div>
          <div className="flex items-center text-sm">
            <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
            <span className="text-green-600">+5.2 from last quarter</span>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-green-700 flex items-center">
            <CheckCircle className="h-4 w-4 mr-2" />
            Compliance Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-900 mb-1">86%</div>
          <div className="text-sm text-green-600">Target: 95% by Q2</div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-blue-700 flex items-center">
            <DollarSign className="h-4 w-4 mr-2" />
            Cost Savings YTD
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-blue-900 mb-1">$2.4M</div>
          <div className="text-sm text-blue-600">ROI: 340% on GRC investment</div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-orange-700 flex items-center">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Critical Issues
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-orange-900 mb-1">3</div>
          <div className="text-sm text-orange-600">Require immediate attention</div>
        </CardContent>
      </Card>
    </div>
  );

  // Analyst Dashboard Components
  const AnalystDashboard = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Control Coverage Analysis */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg text-purple-900 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Framework Coverage Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.values(frameworkTestScenarios).map((framework, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{framework.frameworkName}</div>
                  <div className="text-sm text-gray-600">{framework.totalControls} controls</div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${framework.compliancePercentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium w-12 text-right">
                    {framework.compliancePercentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Evidence Quality Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-purple-900 flex items-center">
            <Target className="h-5 w-5 mr-2" />
            Evidence Quality
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-900 mb-1">89.3%</div>
              <div className="text-sm text-gray-600">Average Quality Score</div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">High Quality</span>
                <span className="font-medium">156 docs</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Medium Quality</span>
                <span className="font-medium">43 docs</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Needs Review</span>
                <span className="font-medium text-orange-600">12 docs</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // Auditor Dashboard Components
  const AuditorDashboard = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
      {/* Audit Readiness Metrics */}
      <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-indigo-700 flex items-center">
            <Activity className="h-4 w-4 mr-2" />
            Audit Readiness
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-indigo-900 mb-1">78%</div>
          <div className="text-sm text-indigo-600">Ready for external audit</div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-teal-700 flex items-center">
            <CheckCircle className="h-4 w-4 mr-2" />
            Evidence Sufficiency
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-teal-900 mb-1">92%</div>
          <div className="text-sm text-teal-600">Controls with adequate evidence</div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-amber-700 flex items-center">
            <Clock className="h-4 w-4 mr-2" />
            Open Findings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-amber-900 mb-1">7</div>
          <div className="text-sm text-amber-600">Require management response</div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-rose-50 to-rose-100 border-rose-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-rose-700 flex items-center">
            <Zap className="h-4 w-4 mr-2" />
            Critical Findings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-rose-900 mb-1">2</div>
          <div className="text-sm text-rose-600">High priority remediation</div>
        </CardContent>
      </Card>
    </div>
  );

  const renderPersonaDashboard = () => {
    switch (selectedPersona) {
      case 'executive':
        return <ExecutiveDashboard />;
      case 'analyst':
        return <AnalystDashboard />;
      case 'auditor':
        return <AuditorDashboard />;
      default:
        return <ExecutiveDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
              DAAKYI CompaaS - Stakeholder Testing Suite
            </h1>
            <p className="text-gray-600 mt-2">
              Comprehensive multi-persona, multi-framework, cross-device testing environment
            </p>
          </div>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Priority 1: Stakeholder Testing Active
          </Badge>
        </div>

        {/* Testing Configuration Controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Testing Persona</label>
            <Select value={selectedPersona} onValueChange={setSelectedPersona}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="executive">Executive (CRO)</SelectItem>
                <SelectItem value="analyst">Analyst (Compliance)</SelectItem>
                <SelectItem value="auditor">Auditor (External)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Framework</label>
            <Select value={selectedFramework} onValueChange={setSelectedFramework}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="nistcsf">NIST CSF v2.0</SelectItem>
                <SelectItem value="iso27001">ISO 27001:2022</SelectItem>
                <SelectItem value="soc2">SOC 2 Type II</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Device Type</label>
            <Select value={selectedDevice} onValueChange={setSelectedDevice}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="desktop">Desktop (1920x1080)</SelectItem>
                <SelectItem value="tablet">Tablet (768x1024)</SelectItem>
                <SelectItem value="mobile">Mobile (390x844)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Testing Phase</label>
            <Select value={testingPhase} onValueChange={setTestingPhase}>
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
        </div>
      </div>

      {/* Current Persona Information */}
      <Card className="mb-8 bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
        <CardHeader>
          <CardTitle className="text-xl text-purple-900 flex items-center">
            <Users className="h-6 w-6 mr-2" />
            Testing as: {currentPersona.name} - {currentPersona.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Key Responsibilities</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                {currentPersona.responsibilities.slice(0, 3).map((resp, index) => (
                  <li key={index} className="flex items-start">
                    <CheckCircle className="h-3 w-3 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    {resp}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Testing Framework</h4>
              <div className="text-sm text-gray-700">
                <div className="flex justify-between mb-1">
                  <span>{currentFramework.frameworkName}</span>
                  <Badge variant="outline">{currentFramework.totalControls} controls</Badge>
                </div>
                <div className="flex justify-between mb-1">
                  <span>Compliance</span>
                  <span className="font-medium">{currentFramework.compliancePercentage}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Next Audit</span>
                  <span className="text-purple-600">{currentFramework.nextAudit}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Current Phase: {testingPhase.toUpperCase()}</h4>
              <div className="text-sm text-gray-700">
                <div className="mb-2">{currentPhase.description}</div>
                <div className="flex items-center">
                  <Clock className="h-3 w-3 text-gray-500 mr-1" />
                  <span>Duration: {currentPhase.duration}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Persona-Specific Dashboard */}
      {renderPersonaDashboard()}

      {/* Testing Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-purple-900 flex items-center">
            <Target className="h-6 w-6 mr-2" />
            Testing Actions & Scenarios
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentPhase.testScenarios.map((scenario, index) => (
              <Card key={index} className="border border-gray-200 hover:border-purple-300 transition-colors">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-900">
                    {scenario.scenario}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs font-medium text-gray-600 mb-1">Test Steps:</div>
                      <ul className="text-xs text-gray-700 space-y-1">
                        {scenario.steps.slice(0, 3).map((step, stepIndex) => (
                          <li key={stepIndex} className="flex items-start">
                            <div className="w-1 h-1 bg-purple-400 rounded-full mt-2 mr-2 flex-shrink-0"></div>
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Button size="sm" className="w-full bg-purple-600 hover:bg-purple-700">
                      Execute Test Scenario
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-900">1.2s</div>
              <div className="text-sm text-green-600">Page Load Time</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-900">0.8s</div>
              <div className="text-sm text-blue-600">Dashboard Refresh</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-900">4.3s</div>
              <div className="text-sm text-purple-600">Analytics Generation</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-900">7.1s</div>
              <div className="text-sm text-orange-600">Report Export</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StakeholderTestingDashboard;