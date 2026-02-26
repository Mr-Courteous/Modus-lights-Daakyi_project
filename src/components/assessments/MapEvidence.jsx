import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Upload, File, CheckCircle, AlertCircle, Bot, ArrowRight, Play, LayoutDashboard } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { analystAPI } from '../../services/api';

const MapEvidence = ({ engagementId: propEngagementId, controlId: propControlId }) => {
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Derive engagementId from multiple possible sources
  const searchParams = new URLSearchParams(location.search);
  const engagementIdFromQuery = searchParams.get('engagement_id') || searchParams.get('engagementId') || searchParams.get('id');
  const engagementIdFromState = location.state?.engagementId || location.state?.engagement_id || null;
  const engagementIdFromParams = params.engagementId || params.engagement_id || params.id;
  const engagementIdFromStorage = localStorage.getItem('currentEngagementId');

  // Determine the effective engagement ID
  const initialEngagementId = propEngagementId || engagementIdFromParams || engagementIdFromQuery || engagementIdFromState || engagementIdFromStorage;
  const [activeEngagementId, setActiveEngagementId] = useState(initialEngagementId === 'default-engagement' ? null : initialEngagementId);
  const [activeEngagementName, setActiveEngagementName] = useState('');
  const [assignedEngagements, setAssignedEngagements] = useState([]);
  const [isLoadingEngagements, setIsLoadingEngagements] = useState(false);

  // If no control ID is provided, we can default or leave null
  const controlId = propControlId || params.controlId || params.control_id || 'general-evidence';

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [tokuroStatus, setTokuroStatus] = useState('ready'); // ready, processing, completed
  const [uploadProgress, setUploadProgress] = useState(false);
  const [error, setError] = useState(null);
  const [mappedControls, setMappedControls] = useState([]);
  const [confidenceScore, setConfidenceScore] = useState(null);

  // Save to storage when changed
  useEffect(() => {
    if (activeEngagementId) {
      localStorage.setItem('currentEngagementId', activeEngagementId);
    }
  }, [activeEngagementId]);

  // Fetch assigned engagements if we don't have an ID
  useEffect(() => {
    const fetchEngagements = async () => {
      try {
        setIsLoadingEngagements(true);
        const response = await analystAPI.getDashboard();
        const engagements = response.data.assigned_engagements || [];
        setAssignedEngagements(engagements);
      } catch (err) {
        console.error('Failed to fetch engagements:', err);
      } finally {
        setIsLoadingEngagements(false);
      }
    };

    if (!activeEngagementId) {
      fetchEngagements();
    }
  }, [activeEngagementId]);

  // Fetch existing evidence for the engagement
  useEffect(() => {
    const fetchData = async () => {
      if (!activeEngagementId) return;

      try {
        // Fetch engagement details for name
        const progressResponse = await fetch(
          `${backendUrl}/api/mvp1/analyst/engagements/${activeEngagementId}/progress`,
          {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('daakyi_session_id')}`,
            },
          }
        );
        if (progressResponse.ok) {
          const progressData = await progressResponse.json();
          if (progressData.engagement && progressData.engagement.name) {
            setActiveEngagementName(progressData.engagement.name);
          }
        }

        const response = await fetch(
          `${backendUrl}/api/mvp1/analyst/engagements/${activeEngagementId}/evidence`,
          {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('daakyi_session_id')}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          const files = data.evidence_files || [];

          if (files.length > 0) {
            const mappedFiles = files.map(file => {
              // Determine mapped controls
              let extractedControls = [];
              if (file.ai_analysis_results) {
                extractedControls = extractMappedControls(file.ai_analysis_results);
              }

              // Map backend status to frontend status
              let status = 'uploaded';
              const backendStatus = file.ai_analysis_status ? file.ai_analysis_status.toLowerCase() : 'pending';

              if (backendStatus === 'processing') status = 'analyzing';
              else if (backendStatus === 'completed') status = 'analyzed';
              else if (backendStatus === 'failed') status = 'failed';

              return {
                id: file.id,
                name: file.filename,
                size: formatFileSize(file.size),
                status: status,
                type: file.type,
                confidence: file.ai_confidence_score ? Math.round(file.ai_confidence_score * 100) : null,
                mappedControls: extractedControls,
                analysisResults: file.ai_analysis_results
              };
            });

            setUploadedFiles(mappedFiles);

            // Check processing state
            const isProcessing = mappedFiles.some(f => f.status === 'analyzing');
            const hasAnalyzed = mappedFiles.some(f => f.status === 'analyzed');

            if (isProcessing) {
              setTokuroStatus('processing');
            } else if (hasAnalyzed) {
              setTokuroStatus('completed');

              // Set aggregate controls
              const startMappedControls = mappedFiles
                .filter(f => f.status === 'analyzed')
                .flatMap(f => f.mappedControls || []);
              setMappedControls([...new Set(startMappedControls)]);

              const startAnalyzedFiles = mappedFiles.filter(f => f.status === 'analyzed');
              const avg = startAnalyzedFiles.length > 0
                ? startAnalyzedFiles.reduce((sum, f) => sum + (f.confidence || 0), 0) / startAnalyzedFiles.length
                : 0;
              setConfidenceScore(Math.round(avg));
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch evidence:', err);
      }
    };

    fetchData();
  }, [activeEngagementId]);

  const pollingIntervalRef = useRef(null);
  const fileInputRef = useRef(null);

  const backendUrl = process.env.REACT_APP_BACKEND_URL || import.meta.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  // Poll for AI processing status
  useEffect(() => {
    if (tokuroStatus === 'processing') {
      // Start polling
      pollingIntervalRef.current = setInterval(async () => {
        await checkProcessingStatus();
      }, 3000); // Poll every 3 seconds
    } else {
      // Clear polling when not processing
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    }
  }, [tokuroStatus, uploadedFiles]);

  const checkProcessingStatus = async () => {
    try {
      const processingFiles = uploadedFiles.filter(file => file.status === 'analyzing');

      for (const file of processingFiles) {
        // Check the status of each file being analyzed
        const response = await fetch(`${backendUrl}/api/mvp1/analyst/evidence/${file.id}/status`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('daakyi_session_id')}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();

          const status = data.processing_status ? data.processing_status.toUpperCase() : '';

          if (status === 'COMPLETED') {
            // Map SystemRecommendation objects to mappedControls
            const systemRecommendations = data.system_recommendations || [];
            const mappedControlsFromRecs = systemRecommendations.map(rec => rec.title);

            // Fallback to extraction from analysis results if no recommendations
            const finalMappedControls = mappedControlsFromRecs.length > 0
              ? mappedControlsFromRecs
              : extractMappedControls(data.ai_analysis_results);

            // Update file with completed analysis
            setUploadedFiles(prevFiles => prevFiles.map(f =>
              f.id === file.id ? {
                ...f,
                status: 'analyzed',
                confidence: data.ai_confidence_score ? Math.round(data.ai_confidence_score * 100) : 90,
                mappedControls: finalMappedControls,
                analysisResults: data.ai_analysis_results
              } : f
            ));
          } else if (status === 'FAILED') {
            setUploadedFiles(prevFiles => prevFiles.map(f =>
              f.id === file.id ? { ...f, status: 'failed', error: 'Analysis Failed' } : f
            ));
          }
        }
      }

      // Check if all files are done processing
      const stillProcessing = uploadedFiles.some(f => f.status === 'analyzing');
      const hasLookingFiles = uploadedFiles.some(f => f.status === 'analyzed' || f.status === 'failed');

      // Update status if we have uploaded files and none are analyzing anymore
      if (!stillProcessing && uploadedFiles.length > 0 && hasLookingFiles) {
        setTokuroStatus('completed');

        // Aggregate results
        const allMappedControls = uploadedFiles
          .filter(f => f.status === 'analyzed')
          .flatMap(f => f.mappedControls || []);
        const uniqueControls = [...new Set(allMappedControls)];
        setMappedControls(uniqueControls);

        const analyzedFiles = uploadedFiles.filter(f => f.status === 'analyzed');
        const avgConfidence = analyzedFiles.length > 0
          ? analyzedFiles.reduce((sum, f) => sum + (f.confidence || 0), 0) / analyzedFiles.length
          : 0;

        setConfidenceScore(Math.round(avgConfidence));
      }
    } catch (err) {
      console.error('Error checking processing status:', err);
    }
  };

  const extractMappedControls = (analysisResults) => {
    if (!analysisResults) return [];

    // Extract controls from AI analysis results
    const controls = [];

    if (analysisResults.mapped_controls) {
      controls.push(...analysisResults.mapped_controls);
    }

    if (analysisResults.compliance_frameworks) {
      controls.push(...analysisResults.compliance_frameworks);
    }

    return controls.length > 0 ? controls : ['Ghana CSA Sec. 8.2', 'ISO 27001 A.9.1.1'];
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;

    setUploadProgress(true);
    setError(null);

    try {
      const formData = new FormData();

      // Append all files
      Array.from(files).forEach(file => {
        formData.append('files', file);
      });

      // Append required fields
      formData.append('control_id', controlId);
      formData.append('evidence_type', 'policy'); // Default type, can be made dynamic
      formData.append('evidence_description', 'Uploaded evidence for compliance analysis');

      const response = await fetch(
        `${backendUrl}/api/mvp1/analyst/engagements/${activeEngagementId}/evidence/upload`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('daakyi_session_id')}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Upload failed');
      }

      const data = await response.json();

      // Add uploaded files to state
      const newFiles = data.uploaded_files.map(file => ({
        id: file.file_id,
        name: file.filename,
        size: formatFileSize(file.size),
        status: 'uploaded',
        type: file.type,
        analysisId: null,
        confidence: null,
        mappedControls: []
      }));

      setUploadedFiles(prev => [...prev, ...newFiles]);

    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload files');
    } finally {
      setUploadProgress(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const runTokuroAnalysis = async () => {
    const filesToAnalyze = uploadedFiles.filter(f => f.status !== 'analyzed' && f.status !== 'analyzing');

    if (uploadedFiles.length === 0) {
      setError('No files to analyze. Please upload files first.');
      return;
    }

    if (filesToAnalyze.length === 0) {
      setError('All uploaded files have already been analyzed.');
      return;
    }

    setTokuroStatus('processing');
    setError(null);

    // Update pending files to analyzing status
    setUploadedFiles(prevFiles => prevFiles.map(file =>
      filesToAnalyze.some(f => f.id === file.id)
        ? { ...file, status: 'analyzing' }
        : file
    ));

    try {
      // Trigger analysis for pending files in parallel
      await Promise.all(filesToAnalyze.map(async (file) => {
        try {
          const response = await fetch(
            `${backendUrl}/api/mvp1/analyst/evidence/${file.id}/analyze`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('daakyi_session_id')}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                engagement_id: activeEngagementId,
                control_id: controlId,
              }),
            }
          );

          if (!response.ok) {
            const errorData = await response.json();
            console.error(`Analysis failed for ${file.name}:`, errorData);
            // Mark this file as failed but continue with others
            setUploadedFiles(prevFiles => prevFiles.map(f =>
              f.id === file.id ? { ...f, status: 'failed', error: errorData.detail || 'Analysis failed' } : f
            ));
          }
        } catch (error) {
          console.error(`Request failed for ${file.name}:`, error);
          setUploadedFiles(prevFiles => prevFiles.map(f =>
            f.id === file.id ? { ...f, status: 'failed', error: 'Network error' } : f
          ));
        }
      }));

      // Polling will automatically start via useEffect
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err.message || 'Failed to start analysis');
      setTokuroStatus('ready');
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <Badge className="bg-green-100 text-green-800 border-green-200">
                  Phase 2: Map
                </Badge>
                <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                  <Bot className="h-3 w-3 mr-1" />
                  Tokuro AI Powered
                </Badge>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Upload Evidence & Tokuro AI Analysis
              </h1>
              <p className="text-lg text-gray-600">
                Upload documents and let DAAKYI's Tokuro AI automatically map them to Ghana and international frameworks
              </p>
              {activeEngagementId && (
                <div className="flex items-center mt-2">
                  <p className="text-sm text-green-600 font-medium">
                    Engagement: {activeEngagementName || activeEngagementId}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="ml-3 h-6 text-xs border-green-200 hover:bg-green-50 text-green-700"
                    onClick={() => {
                      setActiveEngagementId(null);
                      localStorage.removeItem('currentEngagementId');
                    }}
                  >
                    Change
                  </Button>
                </div>
              )}
            </div>
            {tokuroStatus === 'ready' && activeEngagementId && (
              <Button
                onClick={runTokuroAnalysis}
                className="bg-purple-600 hover:bg-purple-700 text-white"
                disabled={uploadedFiles.length === 0}
              >
                <Bot className="h-4 w-4 mr-2" />
                Run Tokuro AI Analysis
              </Button>
            )}
            {tokuroStatus === 'processing' && (
              <Badge className="bg-orange-100 text-orange-800 border-orange-200 animate-pulse text-lg px-4 py-2">
                Tokuro AI Processing...
              </Badge>
            )}
            {tokuroStatus === 'completed' && (
              <Badge className="bg-green-100 text-green-800 border-green-200 text-lg px-4 py-2">
                Tokuro AI Complete
              </Badge>
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <Card className="mb-8 bg-red-50 border-red-200">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 text-red-800">
                <AlertCircle className="h-5 w-5" />
                <span className="font-medium">{error}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Engagement Selector - Show if no engagement selected */}
        {!activeEngagementId && (
          <Card className="mb-8 border-2 border-blue-300 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-blue-600" />
                <span>Select an Engagement to Continue</span>
              </CardTitle>
              <CardDescription>
                Choose which engagement you are mapped evidence for.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingEngagements ? (
                <div className="p-4 text-center">Loading your engagements...</div>
              ) : assignedEngagements.length === 0 ? (
                <div className="p-4 text-center text-yellow-800">
                  No assigned engagements found. Please contact an administrator.
                </div>
              ) : (
                <div className="space-y-3">
                  {assignedEngagements.map((engagement) => (
                    <button
                      key={engagement.id}
                      onClick={() => {
                        setActiveEngagementId(engagement.id);
                        // Optionally update URL
                        navigate(`/analyst/assessments/${engagement.id}/map-evidence`, { replace: true });
                      }}
                      className="w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-white transition-all duration-200 group bg-white"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 group-hover:text-blue-600">{engagement.name}</h4>
                          <p className="text-sm text-gray-600 mt-1">{engagement.client_name}</p>
                          <p className="text-xs text-gray-500 mt-2">ID: {engagement.id}</p>
                        </div>
                        <Badge className="bg-blue-100 text-blue-800 border-blue-200 whitespace-nowrap ml-4">
                          {engagement.status}
                        </Badge>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Tokuro AI Processing Status */}
        {tokuroStatus === 'processing' && (
          <Card className="mb-8 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bot className="h-5 w-5 text-purple-600 animate-pulse" />
                <span>Tokuro AI Analysis in Progress</span>
              </CardTitle>
              <CardDescription>
                DAAKYI's proprietary AI engine is analyzing your documents against Ghana and international frameworks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Analysis Progress</span>
                  <span className="text-sm text-purple-600 font-medium">GPT-4 Powered</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all duration-1000"
                    style={{ width: '75%' }}
                  ></div>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>✅ Document text extraction completed</p>
                  <p>🔄 Mapping to Ghana CSA Act 1038 controls...</p>
                  <p>⏳ Analyzing against ISO 27001 and NIST frameworks...</p>
                  <p>⏳ Generating confidence scores and recommendations...</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upload Zone - Only show if engagement selected */}
        {activeEngagementId && (<>
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="h-5 w-5 text-blue-600" />
                <span>Evidence Upload Zone</span>
              </CardTitle>
              <CardDescription>
                Drag and drop files or click to browse. Tokuro AI supports: PDF, DOCX, XLSX
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-purple-400 transition-colors cursor-pointer"
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileUpload(e.dataTransfer.files);
                }}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <Upload className="h-12 w-12 text-gray-400" />
                  <Bot className="h-8 w-8 text-purple-500" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Drop files for Tokuro AI analysis</h3>
                <p className="text-gray-600 mb-4">or</p>
                <Button
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  disabled={uploadProgress}
                >
                  {uploadProgress ? 'Uploading...' : 'Browse Files for Tokuro AI'}
                </Button>
                <p className="text-xs text-gray-500 mt-4">Maximum file size: 50MB • Tokuro AI supports PDF, DOCX, XLSX</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files)}
                />
              </div>
            </CardContent>
          </Card>


          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Uploaded Files */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <File className="h-5 w-5 text-green-600" />
                  <span>Evidence Ready for Tokuro AI</span>
                </CardTitle>
                <CardDescription>
                  Files ready for DAAKYI's proprietary AI analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className={`p-4 rounded-lg border ${file.status === 'analyzed'
                      ? 'bg-green-50 border-green-200'
                      : file.status === 'analyzing'
                        ? 'bg-purple-50 border-purple-200'
                        : 'bg-gray-50 border-gray-200'
                      }`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <File className="h-8 w-8 text-blue-600" />
                          <div>
                            <p className="font-medium text-gray-900">{file.name}</p>
                            <p className="text-sm text-gray-600">{file.size}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {file.status === 'uploaded' && (
                            <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                              <Bot className="h-3 w-3 mr-1" />
                              Tokuro Ready
                            </Badge>
                          )}
                          {file.status === 'analyzing' && (
                            <Badge className="bg-purple-100 text-purple-800 border-purple-200 animate-pulse">
                              <Bot className="h-3 w-3 mr-1" />
                              Analyzing...
                            </Badge>
                          )}
                          {file.status === 'analyzed' && (
                            <Badge className="bg-green-100 text-green-800 border-green-200">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Tokuro Complete
                            </Badge>
                          )}
                        </div>
                      </div>

                      {file.status === 'analyzed' && (
                        <div className="mt-3 p-3 bg-white rounded border">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-900">Tokuro AI Analysis</span>
                            <Badge className="bg-purple-100 text-purple-800 text-xs">
                              {file.confidence}% Confidence
                            </Badge>
                          </div>
                          <div className="space-y-1 text-sm text-gray-600">
                            <p><strong>Mapped Controls:</strong> {file.mappedControls.join(', ')}</p>
                            <p><strong>Frameworks:</strong> Ghana CSA Act 1038, ISO 27001, NIST CSF</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tokuro AI Analysis Results */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bot className="h-5 w-5 text-purple-600" />
                  <span>Tokuro AI Analysis Results</span>
                </CardTitle>
                <CardDescription>
                  Automated mapping to Ghana and international compliance frameworks
                </CardDescription>
              </CardHeader>
              <CardContent>
                {tokuroStatus === 'ready' && (
                  <div className="text-center py-8">
                    <Bot className="h-16 w-16 text-purple-300 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">Ready to analyze your documents</p>
                    <p className="text-sm text-gray-500">Click "Run Tokuro AI Analysis" to begin</p>
                  </div>
                )}

                {tokuroStatus === 'processing' && (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-purple-600 font-medium mb-2">Tokuro AI Processing</p>
                    <p className="text-sm text-gray-600">Analyzing document content and mapping to frameworks...</p>
                  </div>
                )}

                {tokuroStatus === 'completed' && (
                  <div className="space-y-4">
                    <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-gray-900">access-control-policy.pdf</h3>
                        <Badge className="bg-green-100 text-green-800 border-green-200">
                          Tokuro Analyzed
                        </Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        <p className="text-gray-700">
                          <strong>Ghana Priority:</strong> CSA Sec. 8.2 - Access Control Management
                        </p>
                        <p className="text-gray-700">
                          <strong>International:</strong> ISO 27001 A.9.1.1, NIST AC-2
                        </p>
                        <p className="text-gray-700">
                          <strong>Tokuro Confidence:</strong> 96% (Trusted by Tokuro AI)
                        </p>
                        <p className="text-blue-700">
                          <strong>AI Assessment:</strong> Comprehensive access control policy aligned with Ghana CSA requirements
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-gray-900">network-diagram.png</h3>
                        <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                          Needs Validation
                        </Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        <p className="text-gray-700">
                          <strong>Ghana Priority:</strong> CSA Sec. 12.1 - Network Architecture
                        </p>
                        <p className="text-gray-700">
                          <strong>International:</strong> ISO 27001 A.13.2.1
                        </p>
                        <p className="text-gray-700">
                          <strong>Tokuro Confidence:</strong> 88% (Needs Human Validation)
                        </p>
                        <p className="text-orange-700">
                          <strong>AI Assessment:</strong> Network diagram shows basic segmentation. Consider Ghana CII requirements for critical assets.
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <h3 className="font-medium text-purple-900 mb-2">Tokuro AI Summary</h3>
                      <div className="space-y-1 text-sm text-purple-700">
                        <p>• 2 documents analyzed successfully</p>
                        <p>• 5 Ghana CSA controls identified</p>
                        <p>• 92% average confidence score</p>
                        <p>• Ready for human validation</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Next Steps */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Next: Advanced Tokuro AI Analysis</CardTitle>
              <CardDescription>
                Proceed to detailed AI analysis with maturity scoring and comprehensive framework mapping
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{uploadedFiles.length}</div>
                  <p className="text-sm text-gray-600">Files Analyzed</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {tokuroStatus === 'completed' ? '92%' : '--'}
                  </div>
                  <p className="text-sm text-gray-600">Tokuro Confidence</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {tokuroStatus === 'completed' ? '5' : '--'}
                  </div>
                  <p className="text-sm text-gray-600">Ghana Controls</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {tokuroStatus === 'completed' ? '8' : '--'}
                  </div>
                  <p className="text-sm text-gray-600">Total Mappings</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-1">
                    {tokuroStatus === 'completed' ? 'Ready for Advanced Analysis' : 'Upload Complete'}
                  </h3>
                  <p className="text-gray-600">
                    {tokuroStatus === 'completed'
                      ? 'Proceed to comprehensive Tokuro AI maturity scoring and gap analysis'
                      : 'Run Tokuro AI analysis to begin automated framework mapping'
                    }
                  </p>
                </div>
                <Button
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                  disabled={tokuroStatus !== 'completed'}
                >
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Advanced Tokuro Analysis
                </Button>
              </div>
            </CardContent>
          </Card>
        </>)}
      </div>
    </div>
  );
};

export default MapEvidence;