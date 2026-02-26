import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  Plus,
  FileText,
  Calendar,
  Building,
  TrendingUp,
  Upload,
  Download,
  Eye,
  Zap
} from 'lucide-react';
import { mockAssessments } from '../../data/mock';
import { useToast } from '../../hooks/use-toast';

const AssessmentList = () => {
  const [assessments, setAssessments] = useState(mockAssessments);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newAssessment, setNewAssessment] = useState({
    title: '',
    description: '',
    organization: ''
  });
  const { toast } = useToast();

  const handleCreateAssessment = () => {
    const assessment = {
      id: Date.now().toString(),
      ...newAssessment,
      progress: 0,
      status: "In Progress",
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      totalControls: 60,
      completedControls: 0
    };

    setAssessments(prev => [assessment, ...prev]);
    setIsCreateModalOpen(false);
    setNewAssessment({ title: '', description: '', organization: '' });
    
    toast({
      title: "Assessment Created",
      description: "Your new NIST CSF 2.0 assessment has been created successfully.",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-600 hover:bg-green-700';
      case 'In Progress':
        return 'bg-[#ff8c42] hover:bg-[#e6773a]';
      default:
        return 'bg-gray-600 hover:bg-gray-700';
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'from-green-500 to-green-600';
    if (progress >= 50) return 'from-[#ff8c42] to-[#e6773a]';
    return 'from-yellow-500 to-yellow-600';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#1a1b3a]">NIST CSF 2.0 Assessments</h1>
            <p className="text-lg text-gray-600 mt-2">Manage your cybersecurity compliance assessments</p>
          </div>

          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-[#ff8c42] to-[#e6773a] hover:from-[#e6773a] hover:to-[#cc662e] text-white font-bold px-6 py-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105">
                <Plus className="mr-2 h-5 w-5" />
                NEW ASSESSMENT
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-[#1a1b3a]">Create New Assessment</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Assessment Title</Label>
                  <Input
                    id="title"
                    placeholder="Q1 2025 Security Assessment"
                    value={newAssessment.title}
                    onChange={(e) => setNewAssessment(prev => ({...prev, title: e.target.value}))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Comprehensive NIST CSF 2.0 assessment"
                    value={newAssessment.description}
                    onChange={(e) => setNewAssessment(prev => ({...prev, description: e.target.value}))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="organization">Organization</Label>
                  <Input
                    id="organization"
                    placeholder="Your Organization Name"
                    value={newAssessment.organization}
                    onChange={(e) => setNewAssessment(prev => ({...prev, organization: e.target.value}))}
                  />
                </div>
                <div className="flex space-x-2 pt-4">
                  <Button 
                    onClick={handleCreateAssessment}
                    className="flex-1 bg-[#ff8c42] hover:bg-[#e6773a]"
                    disabled={!newAssessment.title || !newAssessment.organization}
                  >
                    CREATE ASSESSMENT
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setIsCreateModalOpen(false)}
                    className="flex-1"
                  >
                    CANCEL
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* AI Enhancement Notice */}
        <Alert className="bg-gradient-to-r from-[#ff8c42]/10 to-[#e6773a]/10 border-[#ff8c42]/20">
          <Zap className="h-5 w-5 text-[#ff8c42]" />
          <AlertDescription className="text-[#1a1b3a]">
            <div className="font-semibold">AI-Powered Assessment Intelligence</div>
            <div className="mt-1">
              Each assessment leverages DAAKYI AI for document analysis, automated NIST control mapping, and expert remediation recommendations.
            </div>
          </AlertDescription>
        </Alert>

        {/* Assessment Cards */}
        <div className="space-y-6">
          {assessments.map((assessment) => (
            <Card key={assessment.id} className="bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-xl font-bold text-[#1a1b3a]">{assessment.title}</h3>
                        <Badge 
                          className={`${getStatusColor(assessment.status)} text-white font-semibold`}
                        >
                          {assessment.status}
                        </Badge>
                        <div className="text-lg font-semibold text-[#1a1b3a]">
                          {assessment.progress}%
                        </div>
                      </div>
                      <p className="text-gray-600">{assessment.description}</p>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center space-x-6 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Building className="h-4 w-4" />
                      <span>{assessment.organization}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="h-4 w-4" />
                      <span>{assessment.progress}% complete</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{assessment.updatedAt}</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-700">Assessment Progress</span>
                      <span className="font-semibold text-[#1a1b3a]">
                        {assessment.completedControls} of {assessment.totalControls} controls assessed
                      </span>
                    </div>
                    <div className="relative">
                      <Progress 
                        value={assessment.progress} 
                        className="h-3 bg-gray-200"
                      />
                      <div 
                        className={`absolute top-0 left-0 h-3 rounded-full bg-gradient-to-r ${getProgressColor(assessment.progress)} transition-all duration-500`}
                        style={{ width: `${assessment.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <Link to={`/assessments/${assessment.id}`}>
                      <Button variant="outline" className="border-[#1a1b3a] text-[#1a1b3a] hover:bg-[#1a1b3a] hover:text-white">
                        <Eye className="mr-2 h-4 w-4" />
                        {assessment.status === 'Completed' ? 'VIEW REPORT' : 'OPEN ASSESSMENT'}
                      </Button>
                    </Link>
                    
                    {assessment.status !== 'Completed' && (
                      <Link to={`/assessments/${assessment.id}/evidence`}>
                        <Button className="bg-gradient-to-r from-[#ff8c42] to-[#e6773a] hover:from-[#e6773a] hover:to-[#cc662e] text-white">
                          <Upload className="mr-2 h-4 w-4" />
                          AI EVIDENCE UPLOAD
                        </Button>
                      </Link>
                    )}

                    {assessment.status === 'Completed' && (
                      <Button variant="outline" className="text-green-600 border-green-600 hover:bg-green-50">
                        <Download className="mr-2 h-4 w-4" />
                        EXPORT DATA
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {assessments.length === 0 && (
          <Card className="bg-white border border-gray-200 shadow-lg">
            <CardContent className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Assessments Yet</h3>
              <p className="text-gray-500 mb-6">Get started by creating your first NIST CSF 2.0 assessment.</p>
              <Button 
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-gradient-to-r from-[#ff8c42] to-[#e6773a] hover:from-[#e6773a] hover:to-[#cc662e] text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Assessment
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AssessmentList;