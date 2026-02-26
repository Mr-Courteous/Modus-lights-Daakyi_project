import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Shield, 
  FileText, 
  Users, 
  Calendar,
  Target,
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  Upload,
  Brain,
  Search,
  Filter,
  MoreVertical,
  Eye
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mockAssessments, mockNistControls } from '../../data/mockData';

const AssessmentDetail = () => {
  const { assessmentId } = useParams();
  const [assessment, setAssessment] = useState(null);
  const [controls, setControls] = useState(mockNistControls);
  const [selectedFunction, setSelectedFunction] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    // Find assessment by ID
    const foundAssessment = mockAssessments.find(a => a.id === assessmentId);
    setAssessment(foundAssessment);
  }, [assessmentId]);

  if (!assessment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading assessment...</div>
      </div>
    );
  }

  const nistFunctions = [
    { id: 'all', name: 'All Functions', color: 'text-white' },
    { id: 'GOVERN', name: 'Govern (GV)', color: 'text-blue-400' },
    { id: 'IDENTIFY', name: 'Identify (ID)', color: 'text-green-400' },
    { id: 'PROTECT', name: 'Protect (PR)', color: 'text-yellow-400' },
    { id: 'DETECT', name: 'Detect (DE)', color: 'text-orange-400' },
    { id: 'RESPOND', name: 'Respond (RS)', color: 'text-red-400' },
    { id: 'RECOVER', name: 'Recover (RC)', color: 'text-purple-400' }
  ];

  const filteredControls = controls.filter(control => {
    const matchesFunction = selectedFunction === 'all' || control.function === selectedFunction;
    const matchesSearch = searchTerm === '' || 
      control.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      control.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      control.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFunction && matchesSearch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Compliant':
        return 'bg-green-600 text-white';
      case 'Partially Compliant':
        return 'bg-yellow-600 text-white';
      case 'In Progress':
        return 'bg-blue-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Compliant':
        return <CheckCircle className="w-4 h-4" />;
      case 'Partially Compliant':
        return <AlertTriangle className="w-4 h-4" />;
      case 'In Progress':
        return <Clock className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-gray-600">
          <Link to="/assessments" className="hover:text-slate-900 transition-colors">Assessments</Link>
          <span>/</span>
          <span className="text-slate-900 font-medium">{assessment.title}</span>
        </div>

        {/* Assessment Header */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <Shield className="w-8 h-8 text-blue-600" />
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">{assessment.title}</h1>
                  <p className="text-lg text-gray-600">{assessment.organization}</p>
                </div>
              </div>
              <p className="text-gray-600">{assessment.description}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white border border-gray-200 rounded-lg">
                <div className="text-2xl font-bold text-slate-900">{assessment.progress}%</div>
                <div className="text-sm text-gray-500">Complete</div>
              </div>
              <div className="text-center p-4 bg-white border border-gray-200 rounded-lg">
                <div className="text-2xl font-bold text-slate-900">{assessment.completedControls}</div>
                <div className="text-sm text-gray-500">Controls Done</div>
              </div>
              <div className="text-center p-4 bg-white border border-gray-200 rounded-lg">
                <div className="text-2xl font-bold text-slate-900">{assessment.totalControls - assessment.completedControls}</div>
                <div className="text-sm text-gray-500">Remaining</div>
              </div>
              <div className="text-center p-4 bg-white border border-gray-200 rounded-lg">
                <div className="text-2xl font-bold text-green-600">3.2</div>
                <div className="text-sm text-gray-500">Avg Score</div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <Card className="bg-white border border-gray-200">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Status</span>
                    <Badge className={getStatusColor(assessment.status)}>
                      {assessment.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Due Date</span>
                    <span className="text-[#1a1b3a] font-medium">{assessment.dueDate}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Team Size</span>
                    <span className="text-slate-900 font-medium">{assessment.assignedTeam?.length || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Risk Level</span>
                    <Badge variant="outline" className="border-yellow-500 text-yellow-600">
                      {assessment.riskScore || 'Medium'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              <Link to={`/assessments/${assessmentId}/evidence`}>
                <Button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Evidence
                </Button>
              </Link>
              <Button variant="outline" className="w-full border-gray-300 text-gray-700 hover:bg-gray-50">
                <TrendingUp className="mr-2 h-4 w-4" />
                Generate Report
              </Button>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Assessment Progress</h3>
                <span className="text-gray-600">{assessment.completedControls} of {assessment.totalControls} controls</span>
              </div>
              <Progress value={assessment.progress} className="h-3" />
            </div>
          </CardContent>
        </Card>

        {/* NIST Controls Assessment */}
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-slate-900 flex items-center">
                <Target className="mr-2 h-6 w-6 text-blue-600" />
                NIST CSF 2.0 Controls Assessment
              </CardTitle>
              <Badge className="bg-blue-600 text-white">
                <Brain className="w-3 h-3 mr-1" />
                AI-Enhanced
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Filters */}
            <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search controls..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white border-gray-300 text-slate-900 placeholder-gray-400"
                  />
                </div>
              </div>
              <Select value={selectedFunction} onValueChange={setSelectedFunction}>
                <SelectTrigger className="w-full md:w-64 bg-white border-gray-300 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {nistFunctions.map((func) => (
                    <SelectItem key={func.id} value={func.id}>
                      <span className={func.color}>{func.name}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Controls List */}
            <div className="space-y-4">
              {filteredControls.map((control) => (
                <Card key={control.id} className="bg-white border border-gray-200 hover:border-blue-600/30 hover:shadow-lg transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Control Header */}
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <Badge variant="outline" className="border-blue-600 text-blue-600 font-mono font-bold">
                              {control.id}
                            </Badge>
                            <h3 className="text-lg font-semibold text-slate-900">{control.title}</h3>
                          </div>
                          <p className="text-gray-600 leading-relaxed">{control.description}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(control.status)}>
                            {getStatusIcon(control.status)}
                            {control.status}
                          </Badge>
                        </div>
                      </div>

                      {/* Control Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Implementation Score
                          </label>
                          <Select defaultValue={control.score?.toString() || "0"}>
                            <SelectTrigger className="bg-white border-gray-300 text-slate-900">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0">0 - Not Implemented</SelectItem>
                              <SelectItem value="1">1 - Partially Implemented</SelectItem>
                              <SelectItem value="2">2 - Largely Implemented</SelectItem>
                              <SelectItem value="3">3 - Fully Implemented</SelectItem>
                              <SelectItem value="4">4 - Optimized</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Evidence Files
                          </label>
                          <div className="flex items-center space-x-2">
                            <div className="flex-1 text-sm text-gray-600 bg-gray-50 rounded-md px-3 py-2 border border-gray-300">
                              {control.evidenceCount} files attached
                            </div>
                            <Button variant="outline" size="sm" className="border-gray-300">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            AI Confidence
                          </label>
                          <div className="flex items-center space-x-2">
                            <div className="flex-1 text-sm bg-gray-50 rounded-md px-3 py-2 border border-gray-300">
                              <span className={control.score >= 3 ? 'text-green-600' : 'text-yellow-600'}>
                                {control.score >= 3 ? '95%' : '78%'}
                              </span>
                            </div>
                            <Brain className="w-4 h-4 text-[#ff8c42]" />
                          </div>
                        </div>
                      </div>

                      {/* Comments */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Assessment Notes
                        </label>
                        <Textarea
                          placeholder="Add comments about this control implementation..."
                          defaultValue={control.comments}
                          className="bg-white border-gray-300 text-[#1a1b3a] placeholder-gray-400 resize-none"
                          rows={2}
                        />
                      </div>

                      {/* AI Suggestions */}
                      {control.aiSuggestions && control.aiSuggestions.length > 0 && (
                        <div className="bg-[#ff8c42]/10 rounded-lg p-4 border border-[#ff8c42]/20">
                          <div className="flex items-center space-x-2 mb-2">
                            <Brain className="w-4 h-4 text-[#ff8c42]" />
                            <span className="text-sm font-semibold text-[#1a1b3a]">AI Recommendations:</span>
                          </div>
                          <ul className="space-y-1">
                            {control.aiSuggestions.map((suggestion, index) => (
                              <li key={index} className="text-sm text-gray-700 flex items-start">
                                <span className="text-[#ff8c42] mr-2">•</span>
                                {suggestion}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                        <span className="text-xs text-gray-500">
                          Last updated: {control.lastUpdated}
                        </span>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50">
                            View Evidence
                          </Button>
                          <Button size="sm" className="bg-[#ff8c42] hover:bg-[#e6773a] text-white">
                            Update Assessment
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredControls.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[#1a1b3a] mb-2">No Controls Found</h3>
                <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AssessmentDetail;