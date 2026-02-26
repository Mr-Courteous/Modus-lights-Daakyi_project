import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  Shield, 
  FileText, 
  Users, 
  Lock, 
  Zap,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Target,
  BarChart3
} from 'lucide-react';

const FrameworkSelector = ({ onFrameworksSelected }) => {
  const [availableFrameworks, setAvailableFrameworks] = useState([]);
  const [selectedFrameworks, setSelectedFrameworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [crosswalkAnalysis, setCrosswalkAnalysis] = useState(null);
  const [assessmentDetails, setAssessmentDetails] = useState({
    name: '',
    description: '',
    organizationId: 'org-123' // This would come from auth context
  });

  useEffect(() => {
    fetchAvailableFrameworks();
  }, []);

  useEffect(() => {
    if (selectedFrameworks.length > 1) {
      analyzeCrosswalkMappings();
    } else {
      setCrosswalkAnalysis(null);
    }
  }, [selectedFrameworks]);

  const fetchAvailableFrameworks = async () => {
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      const response = await fetch(`${backendUrl}/api/frameworks/available`);
      const frameworks = await response.json();
      setAvailableFrameworks(frameworks);
    } catch (error) {
      console.error('Error fetching frameworks:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeCrosswalkMappings = async () => {
    if (selectedFrameworks.length < 2) return;

    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      const primaryFramework = selectedFrameworks[0];
      const comparisonFrameworks = selectedFrameworks.slice(1);
      
      const params = new URLSearchParams({
        primary_framework: primaryFramework,
        ...comparisonFrameworks.reduce((acc, fw, idx) => {
          acc[`comparison_frameworks`] = fw;
          return acc;
        }, {})
      });

      const response = await fetch(`${backendUrl}/api/frameworks/coverage-analysis?${params}`);
      const analysis = await response.json();
      setCrosswalkAnalysis(analysis);
    } catch (error) {
      console.error('Error analyzing crosswalk mappings:', error);
    }
  };

  const handleFrameworkToggle = (frameworkType) => {
    setSelectedFrameworks(prev => {
      if (prev.includes(frameworkType)) {
        return prev.filter(fw => fw !== frameworkType);
      } else {
        return [...prev, frameworkType];
      }
    });
  };

  const handleCreateAssessment = async () => {
    if (selectedFrameworks.length === 0) {
      alert('Please select at least one framework');
      return;
    }

    if (!assessmentDetails.name.trim()) {
      alert('Please enter an assessment name');
      return;
    }

    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL;
      const response = await fetch(`${backendUrl}/api/frameworks/assessments/multi-framework`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          organization_id: assessmentDetails.organizationId,
          selected_frameworks: selectedFrameworks,
          assessment_name: assessmentDetails.name,
          description: assessmentDetails.description
        })
      });

      const result = await response.json();
      
      if (result.success) {
        onFrameworksSelected && onFrameworksSelected(result.assessment);
      } else {
        alert('Failed to create assessment');
      }
    } catch (error) {
      console.error('Error creating assessment:', error);
      alert('Error creating assessment');
    }
  };

  const getFrameworkIcon = (frameworkType) => {
    switch (frameworkType) {
      case 'nist_csf_20':
        return <Shield className="w-5 h-5" />;
      case 'iso_27001_2022':
        return <Lock className="w-5 h-5" />;
      case 'soc_2':
        return <Users className="w-5 h-5" />;
      case 'gdpr':
        return <FileText className="w-5 h-5" />;
      default:
        return <Target className="w-5 h-5" />;
    }
  };

  const getFrameworkColor = (frameworkType) => {
    switch (frameworkType) {
      case 'nist_csf_20':
        return 'from-blue-600 to-blue-700';
      case 'iso_27001_2022':
        return 'from-green-600 to-green-700';
      case 'soc_2':
        return 'from-slate-600 to-slate-700';
      case 'gdpr':
        return 'from-red-500 to-red-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ff8c42] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading frameworks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-3">
            <div className="p-3 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Multi-Framework Assessment Creation
              </h1>
              <p className="text-lg text-gray-600 mt-2">
                Select and combine compliance frameworks for comprehensive coverage
              </p>
            </div>
          </div>
        </div>

        {/* Enhancement Banner */}
        <Alert className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CheckCircle className="h-5 w-5 text-blue-600" />
          <AlertDescription className="text-gray-700">
            <div className="font-semibold text-slate-900">New: Multi-Framework Support with AI-Powered Crosswalk Mapping</div>
            <div className="mt-1">
              Create assessments spanning multiple compliance standards with intelligent control mapping, 
              gap analysis, and consolidated reporting across NIST CSF 2.0, ISO 27001, SOC 2, and GDPR.
            </div>
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Framework Selection */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-slate-900 flex items-center">
                  <Target className="mr-2 h-6 w-6 text-blue-600" />
                  Available Compliance Frameworks
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {availableFrameworks.map((framework) => (
                  <div
                    key={framework.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedFrameworks.includes(framework.framework_type)
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                    onClick={() => handleFrameworkToggle(framework.framework_type)}
                  >
                    <div className="flex items-start space-x-4">
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          checked={selectedFrameworks.includes(framework.framework_type)}
                          onChange={() => handleFrameworkToggle(framework.framework_type)}
                        />
                        <div className={`p-2 bg-gradient-to-r ${getFrameworkColor(framework.framework_type)} rounded-lg`}>
                          {getFrameworkIcon(framework.framework_type)}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-slate-900">{framework.name}</h3>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs">
                              {framework.total_controls} controls
                            </Badge>
                            {framework.is_active && (
                              <Badge className="bg-green-100 text-green-800 text-xs">
                                Active
                              </Badge>
                            )}
                          </div>
                        </div>
                        <p className="text-gray-600 mt-1">{framework.description}</p>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                          <span>Version: {framework.version}</span>
                          <span>Type: {framework.framework_type.replace('_', ' ').toUpperCase()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Crosswalk Analysis */}
            {crosswalkAnalysis && (
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-[#1a1b3a] flex items-center">
                    <BarChart3 className="mr-2 h-6 w-6 text-[#ff8c42]" />
                    Framework Coverage Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {crosswalkAnalysis.coverage_summary.overall_coverage_percentage.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Overall Coverage</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {crosswalkAnalysis.coverage_summary.fully_covered}
                      </div>
                      <div className="text-sm text-gray-600">Mapped Controls</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {crosswalkAnalysis.coverage_summary.not_covered}
                      </div>
                      <div className="text-sm text-gray-600">Unique Controls</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-semibold text-[#1a1b3a]">Framework Comparison:</h4>
                    {Object.entries(crosswalkAnalysis.comparison_frameworks).map(([framework, data]) => (
                      <div key={framework} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="font-medium">{framework.replace('_', ' ').toUpperCase()}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-600">
                            {data.total_mappings} mappings ({data.coverage_percentage.toFixed(1)}%)
                          </span>
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-[#ff8c42] to-[#e6773a] h-2 rounded-full"
                              style={{ width: `${Math.min(data.coverage_percentage, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Assessment Creation */}
          <div className="space-y-6">
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-[#1a1b3a] flex items-center">
                  <FileText className="mr-2 h-6 w-6 text-[#ff8c42]" />
                  Assessment Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="assessment-name" className="text-sm font-medium text-gray-700">
                    Assessment Name
                  </Label>
                  <Input
                    id="assessment-name"
                    placeholder="e.g., Q1 2025 Multi-Framework Compliance"
                    value={assessmentDetails.name}
                    onChange={(e) => setAssessmentDetails(prev => ({
                      ...prev,
                      name: e.target.value
                    }))}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="assessment-description" className="text-sm font-medium text-gray-700">
                    Description (Optional)
                  </Label>
                  <Textarea
                    id="assessment-description"
                    placeholder="Describe the scope and objectives of this assessment..."
                    value={assessmentDetails.description}
                    onChange={(e) => setAssessmentDetails(prev => ({
                      ...prev,
                      description: e.target.value
                    }))}
                    rows={3}
                    className="mt-1"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Selected Frameworks</Label>
                  {selectedFrameworks.length === 0 ? (
                    <p className="text-sm text-gray-500 italic">No frameworks selected</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedFrameworks.map((frameworkType) => {
                        const framework = availableFrameworks.find(f => f.framework_type === frameworkType);
                        return framework ? (
                          <div key={frameworkType} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <div className="flex items-center space-x-2">
                              {getFrameworkIcon(frameworkType)}
                              <span className="text-sm font-medium">{framework.name}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {framework.total_controls}
                            </Badge>
                          </div>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>

                <Button
                  onClick={handleCreateAssessment}
                  disabled={selectedFrameworks.length === 0 || !assessmentDetails.name.trim()}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold"
                >
                  <ArrowRight className="mr-2 h-4 w-4" />
                  Create Multi-Framework Assessment
                </Button>

                {selectedFrameworks.length > 0 && (
                  <div className="text-xs text-gray-500 mt-2">
                    Total Controls: {selectedFrameworks.reduce((total, fw) => {
                      const framework = availableFrameworks.find(f => f.framework_type === fw);
                      return total + (framework ? framework.total_controls : 0);
                    }, 0)}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Framework Statistics */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-slate-900 flex items-center">
                  <BarChart3 className="mr-2 h-5 w-5 text-blue-600" />
                  Framework Statistics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Available Frameworks</span>
                  <span className="font-semibold text-slate-900">{availableFrameworks.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Controls</span>
                  <span className="font-semibold text-slate-900">
                    {availableFrameworks.reduce((total, fw) => total + fw.total_controls, 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Active Frameworks</span>
                  <span className="font-semibold text-slate-900">
                    {availableFrameworks.filter(fw => fw.is_active).length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrameworkSelector;