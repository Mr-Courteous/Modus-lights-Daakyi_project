import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  X, 
  Download,
  Users,
  Mail,
  Shield,
  Info,
  ArrowRight,
  Check
} from 'lucide-react';

const BulkUserImport = ({ onClose, onImportComplete }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('upload'); // 'upload', 'preview', 'importing', 'complete'
  const [previewData, setPreviewData] = useState(null);
  const [importResults, setImportResults] = useState(null);
  const [sendEmails, setSendEmails] = useState(false);
  const fileInputRef = useRef(null);

  // Handle file drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle file drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  // Handle file selection
  const handleFileSelect = (selectedFile) => {
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
    } else {
      alert('Please select a valid CSV file.');
    }
  };

  // Preview CSV file
  const previewCSV = async () => {
    if (!file) return;
    
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/mvp1/admin/user-management/users/csv/preview`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to preview CSV');
      }
      
      const data = await response.json();
      setPreviewData(data);
      setStep('preview');
      
    } catch (error) {
      console.error('Preview error:', error);
      alert(error.message || 'Failed to preview CSV file');
    } finally {
      setLoading(false);
    }
  };

  // Import users from CSV
  const importUsers = async () => {
    if (!previewData) return;
    
    try {
      setLoading(true);
      setStep('importing');
      
      // Get valid rows only
      const validRows = previewData.preview_rows.filter(row => row.is_valid);
      const csvData = validRows.map(row => ({
        name: row.name,
        email: row.email,
        role: row.role,
        department: row.department || '',
        job_title: row.job_title || ''
      }));
      
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/mvp1/admin/user-management/users/csv/import`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          csv_data: csvData,
          send_onboarding_emails: sendEmails
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to import users');
      }
      
      const results = await response.json();
      setImportResults(results);
      setStep('complete');
      
      // Notify parent component
      if (onImportComplete) {
        onImportComplete(results);
      }
      
    } catch (error) {
      console.error('Import error:', error);
      alert(error.message || 'Failed to import users');
      setStep('preview');
    } finally {
      setLoading(false);
    }
  };

  // Generate sample CSV
  const downloadSampleCSV = () => {
    const csvContent = "name,email,role,department,job_title\n" +
                      "John Doe,john.doe@example.com,analyst,IT Security,Security Analyst\n" +
                      "Jane Smith,jane.smith@example.com,auditor,Compliance,Senior Auditor\n" +
                      "Bob Johnson,bob.johnson@example.com,leadership,Executive,CISO";
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample_users.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div 
        className="rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--daakyi-background-card)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}
      >
        {/* Header */}
        <div 
          className="flex items-center justify-between p-6 border-b"
          style={{ borderColor: 'var(--daakyi-border)' }}
        >
          <div className="flex items-center space-x-3">
            <div 
              className="p-2 rounded-lg"
              style={{ backgroundColor: 'var(--daakyi-primary-light)' }}
            >
              <Users 
                className="w-6 h-6"
                style={{ color: 'var(--daakyi-primary)' }}
              />
            </div>
            <div>
              <h2 
                className="text-xl font-semibold"
                style={{ color: 'var(--daakyi-text)' }}
              >
                Bulk User Import
              </h2>
              <p 
                className="text-sm"
                style={{ color: 'var(--daakyi-text-muted)' }}
              >
                Import multiple users from CSV file
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 transition-colors duration-200 rounded-md hover:bg-gray-100"
            style={{ color: 'var(--daakyi-text-muted)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--daakyi-background-alt)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          
          {/* Step 1: File Upload */}
          {step === 'upload' && (
            <div className="space-y-6">
              
              {/* Instructions */}
              <div 
                className="border rounded-lg p-4"
                style={{
                  backgroundColor: 'var(--daakyi-primary-light)',
                  borderColor: 'var(--daakyi-primary)'
                }}
              >
                <div className="flex items-start space-x-3">
                  <Info 
                    className="w-5 h-5 mt-0.5"
                    style={{ color: 'var(--daakyi-primary)' }}
                  />
                  <div>
                    <h3 
                      className="font-medium mb-2"
                      style={{ color: 'var(--daakyi-primary)' }}
                    >
                      CSV Format Requirements
                    </h3>
                    <ul 
                      className="text-sm space-y-1"
                      style={{ color: 'var(--daakyi-primary)' }}
                    >
                      <li><strong>Required columns:</strong> name, email, role</li>
                      <li><strong>Optional columns:</strong> department, job_title</li>
                      <li><strong>Valid roles:</strong> admin, analyst, auditor, leadership</li>
                      <li><strong>File size limit:</strong> 5MB maximum</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Sample CSV Download */}
              <div className="flex justify-between items-center">
                <h3 
                  className="text-lg font-medium"
                  style={{ color: 'var(--daakyi-text)' }}
                >
                  Upload CSV File
                </h3>
                <button
                  onClick={downloadSampleCSV}
                  className="flex items-center space-x-2 text-sm font-medium transition-colors duration-200"
                  style={{ color: 'var(--daakyi-primary)' }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--daakyi-primary-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--daakyi-primary)'}
                >
                  <Download className="w-4 h-4" />
                  <span>Download Sample CSV</span>
                </button>
              </div>

              {/* File Upload Area */}
              <div
                className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
                  dragActive 
                    ? 'bg-blue-50' 
                    : file 
                      ? 'bg-green-50' 
                      : ''
                }`}
                style={{
                  borderColor: dragActive 
                    ? 'var(--daakyi-primary)' 
                    : file 
                      ? 'var(--daakyi-success)' 
                      : 'var(--daakyi-border)',
                  backgroundColor: dragActive
                    ? 'var(--daakyi-primary-light)'
                    : file
                      ? 'var(--daakyi-success-light)'
                      : 'var(--daakyi-background)'
                }}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onMouseEnter={(e) => {
                  if (!file && !dragActive) {
                    e.currentTarget.style.borderColor = 'var(--daakyi-border-hover)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!file && !dragActive) {
                    e.currentTarget.style.borderColor = 'var(--daakyi-border)';
                  }
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={(e) => e.target.files[0] && handleFileSelect(e.target.files[0])}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                
                <div className="space-y-4">
                  {file ? (
                    <>
                      <CheckCircle 
                        className="mx-auto w-12 h-12"
                        style={{ color: 'var(--daakyi-success)' }}
                      />
                      <div>
                        <p 
                          className="text-lg font-medium"
                          style={{ color: 'var(--daakyi-success)' }}
                        >
                          {file.name}
                        </p>
                        <p 
                          className="text-sm"
                          style={{ color: 'var(--daakyi-success)' }}
                        >
                          {(file.size / 1024).toFixed(1)} KB • Ready to preview
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Upload 
                        className="mx-auto w-12 h-12"
                        style={{ color: 'var(--daakyi-text-muted)' }}
                      />
                      <div>
                        <p 
                          className="text-lg font-medium"
                          style={{ color: 'var(--daakyi-text-secondary)' }}
                        >
                          Drop your CSV file here, or <span style={{ color: 'var(--daakyi-primary)' }}>browse</span>
                        </p>
                        <p 
                          className="text-sm"
                          style={{ color: 'var(--daakyi-text-muted)' }}
                        >
                          Supports CSV files up to 5MB
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4">
                <button
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={previewCSV}
                  disabled={!file || loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" />
                      <span>Preview Import</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Preview */}
          {step === 'preview' && previewData && (
            <div className="space-y-6">
              
              {/* Preview Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{previewData.total_rows}</div>
                  <div className="text-sm text-blue-700">Total Rows</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{previewData.valid_rows}</div>
                  <div className="text-sm text-green-700">Valid Rows</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{previewData.invalid_rows}</div>
                  <div className="text-sm text-red-700">Invalid Rows</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{previewData.duplicate_emails.length}</div>
                  <div className="text-sm text-yellow-700">Duplicates</div>
                </div>
              </div>

              {/* Email Option */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={sendEmails}
                    onChange={(e) => setSendEmails(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-gray-600" />
                    <span className="font-medium text-gray-700">Send onboarding emails to new users</span>
                  </div>
                </label>
                <p className="text-sm text-gray-500 ml-7 mt-1">
                  Users will receive branded welcome emails with secure password reset links
                </p>
              </div>

              {/* Preview Table */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                  <h3 className="font-medium text-gray-900">Preview (First 10 Rows)</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Row</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Title</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {previewData.preview_rows.map((row) => (
                        <tr key={row.row_number} className={row.is_valid ? '' : 'bg-red-50'}>
                          <td className="px-4 py-3 text-sm text-gray-900">{row.row_number}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{row.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{row.email}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{row.role}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{row.department || 'N/A'}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{row.job_title || 'N/A'}</td>
                          <td className="px-4 py-3">
                            {row.is_valid ? (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Valid
                              </span>
                            ) : (
                              <div className="space-y-1">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  Invalid
                                </span>
                                {row.errors.map((error, idx) => (
                                  <div key={idx} className="text-xs text-red-600">
                                    {error.field}: {error.message}
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between">
                <button
                  onClick={() => setStep('upload')}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Back to Upload
                </button>
                <div className="space-x-4">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={importUsers}
                    disabled={previewData.valid_rows === 0 || loading}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Import {previewData.valid_rows} Users</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Importing */}
          {step === 'importing' && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Importing Users...</h3>
              <p className="text-gray-500">This may take a few moments. Please don't close this window.</p>
            </div>
          )}

          {/* Step 4: Complete */}
          {step === 'complete' && importResults && (
            <div className="space-y-6">
              
              {/* Success Summary */}
              <div className="text-center">
                <CheckCircle className="mx-auto w-16 h-16 text-green-500 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Import Complete!</h3>
                <p className="text-gray-600">Your bulk user import has been processed successfully.</p>
              </div>

              {/* Results Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-green-600">{importResults.successful_imports}</div>
                  <div className="text-sm text-green-700">Successfully Imported</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-red-600">{importResults.failed_imports}</div>
                  <div className="text-sm text-red-700">Failed Imports</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-yellow-600">{importResults.skipped_rows}</div>
                  <div className="text-sm text-yellow-700">Skipped Rows</div>
                </div>
              </div>

              {/* Email Status */}
              {sendEmails && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Mail className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-blue-800">Email Notifications</span>
                  </div>
                  <p className="text-sm text-blue-700">
                    Onboarding emails have been sent to all successfully imported users.
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-center space-x-4">
                <button
                  onClick={onClose}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Done</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default BulkUserImport;