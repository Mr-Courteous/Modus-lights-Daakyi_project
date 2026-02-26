import React, { useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import {
  Upload,
  FileText,
  Image,
  File as FileIcon,
  CheckCircle,
  Clock,
  AlertCircle,
  Zap,
  Brain,
  Target,
  TrendingUp,
  X,
  Eye,
  RefreshCw
} from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import { useAuth } from '../../context/AuthContext';


const EvidenceUpload = () => {
  const { assessmentId } = useParams();
  const [evidenceFiles, setEvidenceFiles] = useState([]);
  const { toast } = useToast();
  // Fetch evidence files from backend on mount
  React.useEffect(() => {
    const fetchEvidenceFiles = async () => {
      try {
        const res = await fetch(`/api/evidence?assessmentId=${assessmentId}`);
        if (!res.ok) throw new Error('Failed to fetch evidence');
        const data = await res.json();
        setEvidenceFiles(data);
      } catch (err) {
        toast({
          title: 'Error',
          description: 'Could not load evidence files',
          variant: 'destructive',
        });
      }
    };
    if (assessmentId) fetchEvidenceFiles();
  }, [assessmentId, toast]);
  const [uploadingFiles, setUploadingFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const { user } = useAuth();

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  }, []);

  const handleFileSelect = useCallback((e) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  }, []);

  const handleFiles = async (files) => {
    const fileArray = Array.from(files);

    // Validate files
    for (const file of fileArray) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          title: "File Too Large",
          description: `${file.name} exceeds the 10MB limit`,
          variant: "destructive"
        });
        return;
      }
    }

    // Start upload process
    const uploadPromises = fileArray.map(file => uploadFile(file));

    try {
      await Promise.all(uploadPromises);
      toast({
        title: "Upload Successful",
        description: `${fileArray.length} file(s) uploaded and queued for AI analysis`,
      });
      // Refresh evidence list
      const res = await fetch(`/api/evidence?assessmentId=${assessmentId}`);
      if (res.ok) {
        const data = await res.json();
        setEvidenceFiles(data);
      }
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Some files failed to upload",
        variant: "destructive"
      });
    }
  };

  const uploadFile = async (file) => {
    const uploadId = Date.now() + Math.random();

    // Add to uploading list
    const uploadingFile = {
      id: uploadId,
      name: file.name,
      size: formatFileSize(file.size),
      progress: 0,
      status: 'uploading'
    };

    setUploadingFiles(prev => [...prev, uploadingFile]);

    // Simulate upload progress (optional, for UI feedback)
    for (let progress = 0; progress <= 100; progress += 20) {
      await new Promise(resolve => setTimeout(resolve, 80));
      setUploadingFiles(prev =>
        prev.map(f => f.id === uploadId ? { ...f, progress } : f)
      );
    }

    // Upload to backend
    const formData = new FormData();
    formData.append('file', file);
    formData.append('assessmentId', assessmentId);
    try {
      const res = await fetch('/api/evidence', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      // Optionally, you can get the new evidence from response and add to list
    } catch (err) {
      toast({
        title: 'Upload Error',
        description: `${file.name} failed to upload`,
        variant: 'destructive',
      });
    }

    // Remove from uploading list
    setUploadingFiles(prev => prev.filter(f => f.id !== uploadId));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileType = (filename) => {
    const extension = filename.split('.').pop().toLowerCase();
    const typeMap = {
      'pdf': 'PDF',
      'doc': 'DOC',
      'docx': 'DOCX',
      'xls': 'XLS',
      'xlsx': 'XLSX',
      'txt': 'TXT',
      'png': 'PNG',
      'jpg': 'JPG',
      'jpeg': 'JPG',
      'gif': 'GIF'
    };
    return typeMap[extension] || 'OTHER';
  };

  // Remove generateMockAnalysis, not needed for real data

  const getFileIcon = (type) => {
    switch (type) {
      case 'PDF':
        return <FileText className="w-5 h-5 text-red-500" />;
      case 'PNG':
      case 'JPG':
      case 'GIF':
        return <Image className="w-5 h-5 text-blue-500" />;
      default:
        return <FileIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.9) return 'text-green-600 bg-green-50';
    if (confidence >= 0.75) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-gray-600">
            <Link to="/assessments" className="hover:text-slate-900 transition-colors">Assessments</Link>
            <span>/</span>
            <Link to={`/assessments/${assessmentId}`} className="hover:text-slate-900 transition-colors">Assessment</Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">Evidence Upload</span>
          </div>

          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center">
              <Brain className="mr-3 h-8 w-8 text-blue-600" />
              AI-Powered Evidence Analysis
            </h1>
            <p className="text-lg text-gray-600 mt-2">
              Upload documents for intelligent classification and NIST CSF 2.0 control mapping
            </p>
          </div>
        </div>

        {/* AI Enhancement Notice */}
        <Alert className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <Zap className="h-5 w-5 text-blue-600" />
          <AlertDescription className="text-gray-700">
            <div className="font-semibold text-slate-900">Real-Time AI Document Analysis</div>
            <div className="mt-1">
              Upload evidence below and watch as <strong>DAAKYI AI</strong> analyzes each document,
              classifies content, maps to NIST CSF 2.0 controls, and provides expert recommendations.
            </div>
          </AlertDescription>
        </Alert>

        {/* Upload Area */}
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-8">
            <div
              className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ${dragActive
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-300 hover:border-blue-600/50 hover:bg-gray-50'
                }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="space-y-6">
                <div className="flex justify-center">
                  <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-700 rounded-full">
                    <Upload className="w-12 h-12 text-white" />
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    Upload Evidence for AI Analysis
                  </h3>
                  <p className="text-gray-600">
                    Drag and drop files here, or click to select
                  </p>
                </div>

                <div className="text-sm text-gray-500">
                  <p>Supported: PDF, DOCX, XLSX, PNG, JPG • Max 10MB per file</p>
                </div>

                <input
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.png,.jpg,.jpeg,.gif"
                />

                <Button
                  onClick={() => document.getElementById('file-upload').click()}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold px-8 py-3"
                >
                  <Upload className="mr-2 h-5 w-5" />
                  SELECT FILES FOR AI ANALYSIS
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Uploading Progress */}
        {uploadingFiles.length > 0 && (
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="text-slate-900 flex items-center">
                <Clock className="mr-2 h-5 w-5 text-blue-600" />
                Processing Files
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {uploadingFiles.map((file) => (
                <div key={file.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileIcon className="w-5 h-5 text-gray-400" />
                      <span className="text-slate-900 font-medium">{file.name}</span>
                      <span className="text-gray-500 text-sm">{file.size}</span>
                    </div>
                    <Badge className={file.status === 'analyzing' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'}>
                      {file.status === 'analyzing' ? 'AI Analyzing...' : 'Uploading...'}
                    </Badge>
                  </div>
                  <Progress value={file.progress} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Evidence Analysis Results */}
        {evidenceFiles.length > 0 && (
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-slate-900 flex items-center">
                  <Target className="mr-2 h-5 w-5 text-blue-600" />
                  Evidence Analysis Results ({evidenceFiles.length})
                </CardTitle>
                <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50">
                  <Eye className="mr-2 h-4 w-4" />
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {evidenceFiles.map((evidence) => (
                <div key={evidence.id} className="border border-gray-200 rounded-lg p-6 hover:border-blue-600/30 transition-colors duration-200 bg-white">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        {getFileIcon(evidence.type)}
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900">{evidence.originalName}</h3>
                          <p className="text-sm text-gray-600">
                            {evidence.uploadedAt} • {evidence.size} • {evidence.type} • {evidence.uploadedBy}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className="bg-green-600 text-white">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Analyzed
                        </Badge>
                        <Button variant="ghost" size="sm" className="text-gray-600 hover:text-[#1a1b3a]">
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* AI Analysis */}
                    {evidence.aiAnalysis && (
                      <div className="space-y-3">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <Brain className="w-4 h-4 text-[#ff8c42]" />
                            <span className="text-sm font-medium text-[#1a1b3a]">AI Classification:</span>
                          </div>
                          <Badge className={`font-semibold ${getConfidenceColor(evidence.aiAnalysis.confidence)}`}>
                            {evidence.aiAnalysis.classification}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            {(evidence.aiAnalysis.confidence * 100).toFixed(0)}% confidence
                          </span>
                        </div>

                        <p className="text-gray-700 leading-relaxed">
                          {evidence.aiAnalysis.description}
                        </p>

                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <Target className="w-4 h-4 text-[#ff8c42]" />
                            <span className="text-sm font-medium text-[#1a1b3a]">NIST CSF 2.0 Controls Mapped:</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {evidence.aiAnalysis.nistMappings?.map((mapping, index) => (
                              <Badge key={index} variant="outline" className="border-[#ff8c42] text-[#ff8c42]">
                                {mapping.controlId}
                              </Badge>
                            ))}
                            {evidence.additionalControls > 0 && (
                              <Badge variant="outline" className="border-gray-300 text-gray-600">
                                +{evidence.additionalControls} more controls
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="text-xs text-gray-500 pt-2 border-t border-gray-200 flex items-center justify-between">
                          <span>Powered by DAAKYI AI</span>
                          <div className="flex items-center space-x-4">
                            <Link to={`/ai/analysis/${evidence.id}`}>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                aria-label={`View detailed AI analysis for ${evidence.originalName}`}
                              >
                                <Brain className="w-3 h-3 mr-1" />
                                Advanced Analysis
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-gray-600 hover:text-[#1a1b3a] h-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                              aria-label={`Edit mapping for ${evidence.originalName}`}
                            >
                              Edit Mapping
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default EvidenceUpload;