/**
 * MVP 1 Week 3 - Evidence Upload System
 * Smart evidence upload with metadata tagging and AI analysis
 * 
 * Features:
 * - Drag-and-drop file upload (≤25MB)
 * - Smart metadata tagging (framework, domain, control)
 * - Multiple file upload per control
 * - Real-time file validation
 * - AI analysis integration with confidence scoring
 * - Progress tracking and status updates
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, FileText, Image, File, X, CheckCircle, AlertCircle,
  Brain, Eye, Download, Tag, Clock, Zap, Shield, Target
} from 'lucide-react';

const EvidenceUpload = ({ engagementId, controlId, onClose, onUploadComplete }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [error, setError] = useState(null);
  const [evidenceType, setEvidenceType] = useState('');
  const [evidenceDescription, setEvidenceDescription] = useState('');
  const [engagement, setEngagement] = useState(null);
  const [existingEvidence, setExistingEvidence] = useState([]);
  const [showExisting, setShowExisting] = useState(false);

  const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB
  const ALLOWED_TYPES = ['.pdf', '.docx', '.xlsx', '.png', '.jpg', '.jpeg'];

  useEffect(() => {
    fetchEngagementInfo();
    fetchExistingEvidence();
  }, [engagementId, controlId]);

  const fetchEngagementInfo = async () => {
    try {
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const response = await fetch(`${backendUrl}/api/mvp1/analyst/engagements/${engagementId}/intake-form?control_id=${controlId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setEngagement(data.engagement);
      }
    } catch (err) {
      console.error('Failed to fetch engagement info:', err);
    }
  };

  const fetchExistingEvidence = async () => {
    try {
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const response = await fetch(`${backendUrl}/api/mvp1/analyst/engagements/${engagementId}/evidence?control_id=${controlId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setExistingEvidence(data.evidence_files || []);
      }
    } catch (err) {
      console.error('Failed to fetch existing evidence:', err);
    }
  };

  const validateFile = (file) => {
    const errors = [];
    
    if (file.size > MAX_FILE_SIZE) {
      errors.push(`File exceeds maximum size of 25MB`);
    }
    
    const extension = '.' + file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_TYPES.includes(extension)) {
      errors.push(`File type not allowed. Allowed: ${ALLOWED_TYPES.join(', ')}`);
    }
    
    return errors;
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    addFiles(droppedFiles);
  }, []);

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    addFiles(selectedFiles);
  };

  const addFiles = (newFiles) => {
    const validFiles = [];
    const invalidFiles = [];

    newFiles.forEach(file => {
      const errors = validateFile(file);
      if (errors.length === 0) {
        validFiles.push({
          file,
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          size: file.size,
          type: file.type,
          errors: [],
          status: 'ready'
        });
      } else {
        invalidFiles.push({
          file,
          name: file.name,
          errors
        });
      }
    });

    setFiles(prev => [...prev, ...validFiles]);
    
    if (invalidFiles.length > 0) {
      setError(`${invalidFiles.length} file(s) could not be added due to validation errors`);
    }
  };

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const getFileIcon = (filename) => {
    const extension = filename.split('.').pop().toLowerCase();
    
    if (['jpg', 'jpeg', 'png'].includes(extension)) {
      return <Image className="h-8 w-8 text-blue-500" />;
    } else if (extension === 'pdf') {
      return <FileText className="h-8 w-8 text-red-500" />;
    } else if (['docx', 'doc'].includes(extension)) {
      return <FileText className="h-8 w-8 text-blue-600" />;
    } else if (['xlsx', 'xls'].includes(extension)) {
      return <FileText className="h-8 w-8 text-green-600" />;
    } else {
      return <File className="h-8 w-8 text-gray-500" />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getEvidenceTypeColor = (type) => {
    const colors = {
      policy: 'bg-blue-100 text-blue-800',
      procedure: 'bg-green-100 text-green-800',
      screenshot: 'bg-purple-100 text-purple-800',
      log: 'bg-orange-100 text-orange-800',
      certificate: 'bg-indigo-100 text-indigo-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[type] || colors.other;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'uploaded':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'processing':
        return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>;
      case 'analyzed':
        return <Brain className="h-4 w-4 text-purple-500" />;
      case 'approved':
        return <Shield className="h-4 w-4 text-green-600" />;
      case 'rejected':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const uploadFiles = async () => {
    if (files.length === 0 || !evidenceType) {
      setError('Please select files and evidence type');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('control_id', controlId);
      formData.append('evidence_type', evidenceType);
      formData.append('evidence_description', evidenceDescription);
      
      files.forEach((fileObj, index) => {
        formData.append('files', fileObj.file);
      });

      const response = await fetch(`${backendUrl}/api/mvp1/analyst/engagements/${engagementId}/evidence/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      
      // Reset form
      setFiles([]);
      setEvidenceType('');
      setEvidenceDescription('');
      
      // Refresh existing evidence
      await fetchExistingEvidence();
      
      if (onUploadComplete) {
        onUploadComplete(result);
      }

      // Show success message
      alert(`Successfully uploaded ${result.uploaded_files.length} file(s). AI analysis initiated.`);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Evidence Upload</h2>
              <p className="text-blue-100">
                {engagement?.name} - Control {controlId}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowExisting(!showExisting)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-400 hover:bg-blue-300 rounded-lg transition-colors"
              >
                <Eye className="h-4 w-4" />
                <span>View Existing ({existingEvidence.length})</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-blue-400 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
            {/* Upload Section */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gray-900">Upload New Evidence</h3>
              
              {/* Evidence Type Selection */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Evidence Type *</label>
                  <select
                    value={evidenceType}
                    onChange={(e) => setEvidenceType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select evidence type...</option>
                    <option value="policy">Policy Document</option>
                    <option value="procedure">Procedure Document</option>
                    <option value="screenshot">Screenshot</option>
                    <option value="log">System Log</option>
                    <option value="certificate">Certificate</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={evidenceDescription}
                    onChange={(e) => setEvidenceDescription(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe this evidence and how it relates to the control..."
                  />
                </div>
              </div>

              {/* File Drop Zone */}
              <div
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer ${
                  dragActive 
                    ? 'border-blue-400 bg-blue-50' 
                    : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-input').click()}
              >
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  Drop files here or click to select
                </h4>
                <p className="text-sm text-gray-500 mb-2">
                  Support for PDF, DOCX, XLSX, PNG, JPG
                </p>
                <p className="text-xs text-gray-400">
                  Maximum file size: 25MB per file
                </p>
                <input
                  id="file-input"
                  type="file"
                  multiple
                  accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Selected Files */}
              {files.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Selected Files ({files.length})</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {files.map((fileObj) => (
                      <motion.div
                        key={fileObj.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          {getFileIcon(fileObj.name)}
                          <div>
                            <div className="font-medium text-gray-900">{fileObj.name}</div>
                            <div className="text-sm text-gray-500">{formatFileSize(fileObj.size)}</div>
                          </div>
                        </div>
                        <button
                          onClick={() => removeFile(fileObj.id)}
                          className="p-1 hover:bg-gray-200 rounded-full transition-colors"
                        >
                          <X className="h-4 w-4 text-gray-400" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload Button */}
              <button
                onClick={uploadFiles}
                disabled={files.length === 0 || !evidenceType || uploading}
                className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5" />
                    <span>Upload Evidence</span>
                  </>
                )}
              </button>

              {/* AI Enhancement Note */}
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Brain className="h-5 w-5 text-purple-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-purple-900">AI Analysis</h4>
                    <p className="text-sm text-purple-700">
                      Uploaded evidence will be automatically analyzed by our AI system to assess compliance 
                      relevance and generate insights.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Existing Evidence Section */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gray-900">Existing Evidence</h3>
              
              {existingEvidence.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl">
                  <File className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No Evidence Uploaded</h4>
                  <p className="text-gray-500">Upload your first piece of evidence to get started.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {existingEvidence.map((evidence) => (
                    <motion.div
                      key={evidence.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-300"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          {getFileIcon(evidence.filename)}
                          <div className="flex-1">
                            <div className="font-medium text-gray-900">{evidence.filename}</div>
                            <div className="text-sm text-gray-500 mb-2">
                              {formatFileSize(evidence.size)} • {new Date(evidence.uploaded_at).toLocaleDateString()}
                            </div>
                            
                            {/* Evidence Type Badge */}
                            <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getEvidenceTypeColor(evidence.type)}`}>
                              {evidence.type.replace('_', ' ')}
                            </span>
                            
                            {/* Description */}
                            {evidence.description && (
                              <p className="text-sm text-gray-600 mt-2">{evidence.description}</p>
                            )}
                            
                            {/* AI Analysis Status */}
                            <div className="flex items-center space-x-2 mt-2">
                              {getStatusIcon(evidence.ai_analysis_status)}
                              <span className="text-xs text-gray-500">
                                {evidence.ai_analysis_status === 'completed' ? 'AI Analysis Complete' : 
                                 evidence.ai_analysis_status === 'processing' ? 'Analyzing...' : 
                                 'Pending Analysis'}
                              </span>
                              {evidence.ai_confidence_score && (
                                <span className="text-xs text-purple-600 font-medium">
                                  {Math.round(evidence.ai_confidence_score * 100)}% confidence
                                </span>
                              )}
                            </div>
                            
                            {/* Auditor Review Status */}
                            {evidence.auditor_reviewed && (
                              <div className="flex items-center space-x-2 mt-2">
                                {evidence.auditor_approval ? (
                                  <CheckCircle className="h-4 w-4 text-green-500" />
                                ) : (
                                  <AlertCircle className="h-4 w-4 text-red-500" />
                                )}
                                <span className="text-xs text-gray-600">
                                  {evidence.auditor_approval ? 'Approved by Auditor' : 'Rejected by Auditor'}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-center space-x-2">
                          <button
                            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4 text-gray-400" />
                          </button>
                          <button
                            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                            title="Download"
                          >
                            <Download className="h-4 w-4 text-gray-400" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-4 bg-red-50 border-t border-red-200">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default EvidenceUpload;