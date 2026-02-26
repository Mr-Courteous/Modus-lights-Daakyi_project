/**
 * DAAKYI CompaaS - Phase 1A: Framework Upload Modal
 * 
 * Multi-step upload modal with drag-and-drop file support
 * Handles .xlsx, .csv, .json, .yaml file formats with validation and preview
 */

import React, { useState, useRef, useCallback } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { 
  Upload, 
  FileText, 
  X, 
  CheckCircle, 
  AlertCircle,
  File,
  FileSpreadsheet,
  FileCode,
  Loader2,
  Eye,
  AlertTriangle
} from 'lucide-react';

const FrameworkUploadModal = ({ isOpen, onClose, onSuccess }) => {
  const [currentStep, setCurrentStep] = useState(1); // 1: Upload, 2: Preview, 3: Confirmation
  const [dragActive, setDragActive] = useState(false);
  const [uploadData, setUploadData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  // Form data for framework information
  const [frameworkInfo, setFrameworkInfo] = useState({
    name: '',
    version: '',
    description: '',
    category: 'Information Security'
  });

  // File validation
  const supportedFormats = {
    'xlsx': { name: 'Excel', icon: FileSpreadsheet, color: 'text-green-600' },
    'csv': { name: 'CSV', icon: FileText, color: 'text-blue-600' },
    'json': { name: 'JSON', icon: FileCode, color: 'text-purple-600' },
    'yaml': { name: 'YAML', icon: FileCode, color: 'text-orange-600' },
    'yml': { name: 'YAML', icon: FileCode, color: 'text-orange-600' }
  };

  const validateFile = (file) => {
    const fileExtension = file.name.split('.').pop().toLowerCase();
    
    if (!supportedFormats[fileExtension]) {
      return {
        valid: false,
        error: `Unsupported file format. Supported formats: ${Object.keys(supportedFormats).join(', ')}`
      };
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return {
        valid: false,
        error: 'File size must be less than 10MB'
      };
    }

    return { valid: true };
  };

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
    
    const files = [...e.dataTransfer.files];
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  }, []);

  const handleFileUpload = async (file) => {
    setError(null);
    const validation = validateFile(file);
    
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setLoading(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', file);
      formData.append('framework_name', frameworkInfo.name || 'Untitled Framework');
      formData.append('framework_version', frameworkInfo.version || '1.0');
      formData.append('description', frameworkInfo.description || '');
      formData.append('category', frameworkInfo.category);

      // Call backend API for file upload and validation
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const response = await fetch(`${backendUrl}/api/framework-management/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          // Authorization headers would go here
        }
      });

      const result = await response.json();

      if (response.ok) {
        setUploadData({
          ...result,
          file: {
            name: file.name,
            size: file.size,
            type: file.type,
            extension: file.name.split('.').pop().toLowerCase()
          }
        });
        setCurrentStep(2); // Move to preview step
      } else {
        setError(result.detail || 'Upload failed');
      }

    } catch (err) {
      setError('Failed to upload file. Please try again.');
      console.error('Upload error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!uploadData?.upload_id) return;

    setLoading(true);
    try {
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const response = await fetch(`${backendUrl}/api/framework-management/upload/${uploadData.upload_id}/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Authorization headers would go here
        }
      });

      const result = await response.json();

      if (response.ok) {
        setCurrentStep(3); // Move to confirmation step
        // Call success callback after a brief delay
        setTimeout(() => {
          onSuccess && onSuccess(result);
          handleClose();
        }, 2000);
      } else {
        setError(result.detail || 'Import confirmation failed');
      }

    } catch (err) {
      setError('Failed to confirm import. Please try again.');
      console.error('Confirmation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setCurrentStep(1);
    setUploadData(null);
    setError(null);
    setFrameworkInfo({
      name: '',
      version: '',
      description: '',
      category: 'Information Security'
    });
    setLoading(false);
    onClose();
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (extension) => {
    const format = supportedFormats[extension];
    if (!format) return File;
    return format.icon;
  };

  const getFileColor = (extension) => {
    const format = supportedFormats[extension];
    if (!format) return 'text-gray-600';
    return format.color;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Upload Framework</h2>
            <p className="text-gray-600 mt-1">
              Step {currentStep} of 3: {
                currentStep === 1 ? 'Upload File' : 
                currentStep === 2 ? 'Preview & Validate' : 
                'Confirmation'
              }
            </p>
          </div>
          <Button variant="ghost" onClick={handleClose} className="p-2">
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 py-4 bg-gray-50">
          <div className="flex items-center space-x-4">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step <= currentStep 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {step < currentStep ? <CheckCircle className="w-4 h-4" /> : step}
                </div>
                {step < 3 && (
                  <div 
                    className={`w-16 h-1 ml-2 ${
                      step < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          
          {/* Step 1: Upload File */}
          {currentStep === 1 && (
            <div className="space-y-6">
              
              {/* Framework Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Framework Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Framework Name *
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., ISO/IEC 27001:2022"
                        value={frameworkInfo.name}
                        onChange={(e) => setFrameworkInfo({...frameworkInfo, name: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Version *
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., 2022, v2.0"
                        value={frameworkInfo.version}
                        onChange={(e) => setFrameworkInfo({...frameworkInfo, version: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={frameworkInfo.category}
                      onChange={(e) => setFrameworkInfo({...frameworkInfo, category: e.target.value})}
                    >
                      <option value="Information Security">Information Security</option>
                      <option value="Cybersecurity">Cybersecurity</option>
                      <option value="Privacy">Privacy</option>
                      <option value="Trust Services">Trust Services</option>
                      <option value="Operational">Operational</option>
                      <option value="Compliance">Compliance</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={3}
                      placeholder="Brief description of the framework..."
                      value={frameworkInfo.description}
                      onChange={(e) => setFrameworkInfo({...frameworkInfo, description: e.target.value})}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* File Upload Area */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Upload Framework File</CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                      dragActive 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                  >
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Drop your framework file here
                    </h3>
                    <p className="text-gray-600 mb-4">
                      or click to browse and select a file
                    </p>
                    
                    <Button
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={loading}
                      className="mb-4"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <File className="w-4 h-4 mr-2" />
                          Choose File
                        </>
                      )}
                    </Button>
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept=".xlsx,.csv,.json,.yaml,.yml"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          handleFileUpload(e.target.files[0]);
                        }
                      }}
                    />
                    
                    <div className="text-sm text-gray-500">
                      Supported formats: Excel (.xlsx), CSV (.csv), JSON (.json), YAML (.yaml)
                      <br />
                      Maximum file size: 10MB
                    </div>
                  </div>

                  {/* Supported Formats */}
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Supported File Formats:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {Object.entries(supportedFormats).map(([ext, format]) => {
                        const IconComponent = format.icon;
                        return (
                          <div key={ext} className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                            <IconComponent className={`w-4 h-4 ${format.color}`} />
                            <span className="text-sm font-medium text-gray-700">{format.name}</span>
                            <span className="text-xs text-gray-500">.{ext}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Error Display */}
              {error && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {error}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Step 2: Preview & Validate */}
          {currentStep === 2 && uploadData && (
            <div className="space-y-6">
              
              {/* Upload Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                    Upload Successful
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* File Information */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">File Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center space-x-2">
                          {React.createElement(getFileIcon(uploadData.file.extension), {
                            className: `w-4 h-4 ${getFileColor(uploadData.file.extension)}`
                          })}
                          <span className="font-medium">{uploadData.file.name}</span>
                        </div>
                        <div className="text-gray-600">
                          Size: {formatFileSize(uploadData.file.size)}
                        </div>
                        <div className="text-gray-600">
                          Format: {uploadData.file_format.toUpperCase()}
                        </div>
                      </div>
                    </div>

                    {/* Validation Results */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Validation Results</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span>File format validated</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span>{uploadData.total_controls_detected} controls detected</span>
                        </div>
                        {uploadData.validation_errors.length === 0 ? (
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>No validation errors</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <AlertCircle className="w-4 h-4 text-red-600" />
                            <span>{uploadData.validation_errors.length} validation errors</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Framework Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Framework Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Name:</span>
                      <span className="ml-2 font-medium">{uploadData.framework_name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Version:</span>
                      <span className="ml-2 font-medium">{uploadData.framework_version}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Category:</span>
                      <span className="ml-2 font-medium">{frameworkInfo.category}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Total Controls:</span>
                      <span className="ml-2 font-medium">{uploadData.total_controls_detected}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Preview Data */}
              {uploadData.preview_data && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <Eye className="w-5 h-5 mr-2" />
                      Data Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Preview of the first few controls from your framework file:
                    </p>
                    
                    {/* Display preview based on data structure */}
                    {uploadData.preview_data.sample_rows && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm border border-gray-200 rounded-lg">
                          <thead className="bg-gray-50">
                            <tr>
                              {uploadData.preview_data.columns?.slice(0, 4).map((col, index) => (
                                <th key={index} className="p-3 text-left font-medium text-gray-900 border-b">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {uploadData.preview_data.sample_rows?.slice(0, 3).map((row, index) => (
                              <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                {uploadData.preview_data.columns?.slice(0, 4).map((col, colIndex) => (
                                  <td key={colIndex} className="p-3 border-b text-gray-900">
                                    {String(row[col] || '').substring(0, 50)}
                                    {String(row[col] || '').length > 50 && '...'}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Validation Warnings/Errors */}
              {uploadData.validation_warnings.length > 0 && (
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    <div className="font-medium mb-2">Validation Warnings:</div>
                    <ul className="list-disc list-inside space-y-1">
                      {uploadData.validation_warnings.map((warning, index) => (
                        <li key={index}>{warning}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {uploadData.validation_errors.length > 0 && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    <div className="font-medium mb-2">Validation Errors:</div>
                    <ul className="list-disc list-inside space-y-1">
                      {uploadData.validation_errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Step 3: Confirmation */}
          {currentStep === 3 && (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Framework Imported Successfully!</h3>
              <p className="text-gray-600 mb-4">
                Your framework has been processed and is now available in the library.
              </p>
              <div className="bg-green-50 rounded-lg p-4 mb-6">
                <div className="text-sm text-green-800">
                  <div><strong>Framework:</strong> {uploadData?.framework_name}</div>
                  <div><strong>Controls Imported:</strong> {uploadData?.total_controls_detected}</div>
                  <div><strong>Status:</strong> Active</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between p-6 border-t bg-gray-50">
          <div className="text-sm text-gray-600">
            {currentStep === 1 && 'Fill in framework details and upload your file'}
            {currentStep === 2 && 'Review the validation results and preview'}
            {currentStep === 3 && 'Framework successfully imported'}
          </div>
          
          <div className="flex items-center space-x-3">
            {currentStep === 1 && (
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
            )}
            
            {currentStep === 2 && (
              <>
                <Button variant="outline" onClick={() => setCurrentStep(1)}>
                  Back
                </Button>
                <Button 
                  onClick={handleConfirmImport}
                  disabled={loading || !uploadData?.can_proceed}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    'Confirm Import'
                  )}
                </Button>
              </>
            )}
            
            {currentStep === 3 && (
              <Button onClick={handleClose} className="bg-blue-600 hover:bg-blue-700">
                Done
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrameworkUploadModal;