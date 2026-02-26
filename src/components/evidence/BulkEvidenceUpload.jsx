import React, { useState, useCallback, useRef } from 'react';
import { 
  Upload, X, File, CheckCircle, AlertCircle, ProgressBar, 
  Folder, Plus, Target, RefreshCw, Download
} from 'lucide-react';

const BulkEvidenceUpload = ({ isOpen, onClose, assessmentId = null, controlId = null }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [uploadResults, setUploadResults] = useState({});
  const [dragActive, setDragActive] = useState(false);
  const [selectedControls, setSelectedControls] = useState(controlId ? [controlId] : []);
  const [evidenceType, setEvidenceType] = useState('other');
  const [description, setDescription] = useState('');
  const fileInputRef = useRef(null);

  const allowedFileTypes = ['pdf', 'docx', 'xlsx', 'jpg', 'jpeg', 'png', 'txt', 'csv'];
  const maxFileSize = 10 * 1024 * 1024; // 10MB
  const maxFiles = 20;

  const mockControls = [
    { id: 'PR.AC-01', name: 'Identity and Access Management' },
    { id: 'PR.DS-01', name: 'Data Security' },
    { id: 'DE.CM-01', name: 'Continuous Monitoring' },
    { id: 'GV.OC-01', name: 'Organizational Context' },
    { id: 'RS.RP-01', name: 'Response Planning' }
  ];

  const evidenceTypes = [
    { value: 'policy', label: 'Policy Document' },
    { value: 'procedure', label: 'Procedure' },
    { value: 'screenshot', label: 'Screenshot' },
    { value: 'log', label: 'Log File' },
    { value: 'certificate', label: 'Certificate' },
    { value: 'report', label: 'Report' },
    { value: 'configuration', label: 'Configuration' },
    { value: 'other', label: 'Other' }
  ];

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    processFiles(droppedFiles);
  }, [files]);

  const handleFileInput = (e) => {
    const selectedFiles = Array.from(e.target.files);
    processFiles(selectedFiles);
  };

  const processFiles = (newFiles) => {
    const validFiles = [];
    const errors = [];

    if (files.length + newFiles.length > maxFiles) {
      errors.push(`Maximum ${maxFiles} files allowed. ${newFiles.length} files would exceed the limit.`);
      return;
    }

    newFiles.forEach((file) => {
      const fileExtension = file.name.split('.').pop().toLowerCase();
      
      if (!allowedFileTypes.includes(fileExtension)) {
        errors.push(`${file.name}: File type not allowed. Allowed types: ${allowedFileTypes.join(', ')}`);
        return;
      }
      
      if (file.size > maxFileSize) {
        errors.push(`${file.name}: File size exceeds 10MB limit`);
        return;
      }

      if (files.some(f => f.name === file.name)) {
        errors.push(`${file.name}: File already added`);
        return;
      }

      validFiles.push({
        id: `${Date.now()}-${Math.random()}`,
        file: file,
        name: file.name,
        size: file.size,
        type: fileExtension,
        status: 'pending',
        progress: 0,
        error: null
      });
    });

    if (errors.length > 0) {
      console.error('File validation errors:', errors);
      // In a real app, show these errors to the user
    }

    setFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
    if (uploadProgress[fileId]) {
      const newProgress = { ...uploadProgress };
      delete newProgress[fileId];
      setUploadProgress(newProgress);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type) => {
    switch (type) {
      case 'pdf': return '📄';
      case 'docx': return '📝';
      case 'xlsx': return '📊';
      case 'jpg':
      case 'jpeg':
      case 'png': return '🖼️';
      default: return '📎';
    }
  };

  const simulateUpload = async (fileObj) => {
    const { id } = fileObj;
    
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 100) progress = 100;
        
        setUploadProgress(prev => ({
          ...prev,
          [id]: Math.round(progress)
        }));
        
        if (progress >= 100) {
          clearInterval(interval);
          
          // Simulate occasional failures
          const success = Math.random() > 0.1; // 90% success rate
          
          setFiles(prev => prev.map(f => 
            f.id === id 
              ? { ...f, status: success ? 'completed' : 'error', error: success ? null : 'Upload failed - please retry' }
              : f
          ));
          
          resolve(success);
        }
      }, 100 + Math.random() * 200);
    });
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    if (selectedControls.length === 0) {
      alert('Please select at least one control');
      return;
    }

    setUploading(true);
    
    // Reset all files to uploading status
    setFiles(prev => prev.map(f => ({ ...f, status: 'uploading', progress: 0, error: null })));
    
    // Upload files in parallel
    const uploadPromises = files.map(fileObj => simulateUpload(fileObj));
    
    try {
      const results = await Promise.all(uploadPromises);
      const successCount = results.filter(Boolean).length;
      const failCount = results.length - successCount;
      
      setUploadResults({
        total: results.length,
        success: successCount,
        failed: failCount
      });
      
      console.log(`Upload completed: ${successCount} successful, ${failCount} failed`);
      
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const retryFailedUploads = () => {
    const failedFiles = files.filter(f => f.status === 'error');
    failedFiles.forEach(fileObj => {
      setFiles(prev => prev.map(f => 
        f.id === fileObj.id 
          ? { ...f, status: 'uploading', error: null }
          : f
      ));
      simulateUpload(fileObj);
    });
  };

  const handleControlToggle = (controlId) => {
    setSelectedControls(prev => 
      prev.includes(controlId)
        ? prev.filter(id => id !== controlId)
        : [...prev, controlId]
    );
  };

  const clearAll = () => {
    setFiles([]);
    setUploadProgress({});
    setUploadResults({});
    setSelectedControls(controlId ? [controlId] : []);
    setDescription('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Bulk Evidence Upload</h2>
            <p className="text-sm text-slate-600 mt-1">
              Upload multiple evidence files and assign them to controls
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 transition-colors duration-150"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 140px)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Upload Area */}
            <div className="lg:col-span-2 space-y-6">
              {/* Drag and Drop Area */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
                  dragActive 
                    ? 'border-purple-500 bg-purple-50' 
                    : 'border-slate-300 hover:border-slate-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  Drop files here or click to browse
                </h3>
                <p className="text-sm text-slate-600 mb-4">
                  Supported formats: {allowedFileTypes.join(', ').toUpperCase()}
                </p>
                <p className="text-xs text-slate-500 mb-4">
                  Maximum file size: 10MB • Maximum files: {maxFiles}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept={allowedFileTypes.map(type => `.${type}`).join(',')}
                  onChange={handleFileInput}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-200"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Browse Files
                </button>
              </div>

              {/* File List */}
              {files.length > 0 && (
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-900">
                      Files ({files.length}/{maxFiles})
                    </h3>
                    {files.some(f => f.status === 'error') && (
                      <button
                        onClick={retryFailedUploads}
                        className="inline-flex items-center px-3 py-1 bg-orange-600 text-white text-sm rounded-md hover:bg-orange-700 transition-colors duration-150"
                      >
                        <RefreshCw className="w-4 h-4 mr-1" />
                        Retry Failed
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {files.map((fileObj) => (
                      <div
                        key={fileObj.id}
                        className={`flex items-center p-3 bg-white rounded-lg border ${
                          fileObj.status === 'error' ? 'border-red-200' : 'border-slate-200'
                        }`}
                      >
                        <div className="text-2xl mr-3">{getFileIcon(fileObj.type)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {fileObj.name}
                            </p>
                            <div className="flex items-center space-x-2">
                              {fileObj.status === 'completed' && (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              )}
                              {fileObj.status === 'error' && (
                                <AlertCircle className="w-4 h-4 text-red-500" />
                              )}
                              <button
                                onClick={() => removeFile(fileObj.id)}
                                className="p-1 text-slate-400 hover:text-red-600 transition-colors duration-150"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 mb-2">
                            {formatFileSize(fileObj.size)} • {fileObj.type.toUpperCase()}
                          </p>
                          
                          {fileObj.status === 'uploading' && (
                            <div className="w-full bg-slate-200 rounded-full h-2">
                              <div
                                className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress[fileObj.id] || 0}%` }}
                              ></div>
                            </div>
                          )}
                          
                          {fileObj.status === 'completed' && (
                            <div className="text-xs text-green-600 font-medium">Upload completed</div>
                          )}
                          
                          {fileObj.status === 'error' && (
                            <div className="text-xs text-red-600">{fileObj.error}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Configuration Panel */}
            <div className="space-y-6">
              {/* Evidence Type */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Evidence Type
                </label>
                <select
                  value={evidenceType}
                  onChange={(e) => setEvidenceType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {evidenceTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the evidence..."
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Control Assignment */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Assign to Controls *
                </label>
                <div className="space-y-2 max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-3">
                  {mockControls.map((control) => (
                    <label key={control.id} className="flex items-start cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedControls.includes(control.id)}
                        onChange={() => handleControlToggle(control.id)}
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300 rounded mt-0.5"
                      />
                      <div className="ml-3">
                        <div className="text-sm font-medium text-slate-900">{control.id}</div>
                        <div className="text-xs text-slate-600">{control.name}</div>
                      </div>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedControls.length} control(s) selected
                </p>
              </div>

              {/* Upload Summary */}
              {uploadResults.total > 0 && (
                <div className="bg-slate-50 rounded-lg p-3">
                  <h4 className="text-sm font-semibold text-slate-900 mb-2">Upload Results</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Total:</span>
                      <span className="font-medium">{uploadResults.total}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-600">Successful:</span>
                      <span className="font-medium text-green-600">{uploadResults.success}</span>
                    </div>
                    {uploadResults.failed > 0 && (
                      <div className="flex justify-between">
                        <span className="text-red-600">Failed:</span>
                        <span className="font-medium text-red-600">{uploadResults.failed}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-slate-200 bg-slate-50">
          <button
            onClick={clearAll}
            className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors duration-150"
          >
            Clear All
          </button>
          
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={files.length === 0 || selectedControls.length === 0 || uploading}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {uploading ? (
                <span className="flex items-center">
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </span>
              ) : (
                `Upload ${files.length} File${files.length !== 1 ? 's' : ''}`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkEvidenceUpload;