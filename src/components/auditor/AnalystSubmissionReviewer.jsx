import React, { useState, useEffect } from 'react';
import { auditorAPI } from '../../services/api';
import { useEffect as useEscapeEffect } from 'react';
import {
  ArrowLeft,
  User,
  Calendar,
  FileText,
  Star,
  AlertCircle,
  CheckCircle,
  Clock,
  MessageSquare,
  Eye,
  Download,
  Flag,
  ThumbsUp,
  ThumbsDown,
  Edit3
} from 'lucide-react';


const AnalystSubmissionReviewer = ({ engagementId, submissionId, onClose, onReload }) => {
  const [submissionData, setSubmissionData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [activeTab, setActiveTab] = useState('responses');
  const [allSubmissions, setAllSubmissions] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [auditorComments, setAuditorComments] = useState('');

  // Dismiss modal on Escape key
  useEscapeEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (engagementId) {
      fetchEngagementReview();
    }
  }, [engagementId]);

  useEffect(() => {
    if (submissionId && allSubmissions.length > 0) {
      const found = allSubmissions.find(s => s.submission_id === submissionId);
      setSubmissionData(found || null);
    }
  }, [submissionId, allSubmissions]);

  const fetchEngagementReview = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await auditorAPI.getEngagementReview(engagementId);
      if (response && response.data) {
        setAllSubmissions(response.data.submissions || []);
        setEvidence(response.data.evidence || []);
        // Optionally set the first submission as default
        if (response.data.submissions && response.data.submissions.length > 0) {
          if (submissionId) {
            const found = response.data.submissions.find(s => s.submission_id === submissionId);
            setSubmissionData(found || null);
          } else {
            setSubmissionData(response.data.submissions[0]);
          }
        } else {
          setSubmissionData(null);
          // If no submissions but evidence exists, default to Evidence tab
          if (response.data.evidence && response.data.evidence.length > 0) {
            setActiveTab('evidence');
          }
        }
      } else {
        throw new Error('No data returned from API');
      }
    } catch (err) {
      setError(err.message);
      setAllSubmissions([]);
      setSubmissionData(null);
      setEvidence([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      submitted: 'text-blue-600 bg-blue-50 border-blue-200',
      under_review: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      approved: 'text-green-600 bg-green-50 border-green-200',
      rejected: 'text-red-600 bg-red-50 border-red-200',
      requires_revision: 'text-orange-600 bg-orange-50 border-orange-200'
    };
    return colors[status] || colors.submitted;
  };

  const getRecommendationPriorityColor = (priority) => {
    const colors = {
      high: 'border-l-red-500 bg-red-50',
      medium: 'border-l-yellow-500 bg-yellow-50',
      low: 'border-l-green-500 bg-green-50'
    };
    return colors[priority] || colors.medium;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const submitValidation = async (status) => {
    if (!submissionData) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await auditorAPI.validateGap({
        gap_id: submissionData.submission_id,
        status: status,
        comments: auditorComments || `Auditor ${status} this submission.`
      });
      if (onReload) onReload();
      onClose();
    } catch (err) {
      setActionError(`Failed to ${status}. Please try again.`);
    } finally {
      setActionLoading(false);
    }
  };

  const renderFormResponses = () => {
    if (!submissionData?.form_responses) {
      return (
        <div className="text-center py-8 text-gray-500">
          No form responses available for this engagement.
        </div>
      );
    }
    return (
      <div className="space-y-6">
        {Object.entries(submissionData.form_responses).map(([section, responses]) => (
          <div key={section} className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 capitalize">
              {section.replace('_', ' ')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(responses).map(([field, value]) => (
                <div key={field} className="bg-white rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                    {field.replace('_', ' ')}
                  </label>
                  {Array.isArray(value) ? (
                    <ul className="list-disc list-inside space-y-1">
                      {value.map((item, index) => (
                        <li key={index} className="text-gray-900">{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-900">{value}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderAIRecommendations = () => {
    // If there are no submissions but evidence exists, show evidence-level AI recommendations
    if (!submissionData && evidence.length > 0) {
      const file = evidence[0];
      const ai = file.ai_analysis || {};
      return (
        <div className="bg-purple-50 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-purple-900 mb-2">Evidence AI Recommendations</h4>
          {file.upload_date && (
            <div className="mb-2 text-sm text-purple-900">
              <strong>Uploaded:</strong> {formatDate(file.upload_date)}
            </div>
          )}
          {ai.confidence_score !== undefined && (
            <div className="mb-2 text-sm text-purple-900">
              <strong>Confidence Score:</strong> {Math.round((ai.confidence_score || 0) * 100)}%
            </div>
          )}
          {ai.risk_level && (
            <div className="mb-2 text-sm text-purple-900">
              <strong>Risk Level:</strong> {ai.risk_level}
            </div>
          )}
          {ai.compliance_assessment && (
            <div className="mb-2 text-sm text-purple-900">
              <strong>Compliance Assessment:</strong> {ai.compliance_assessment}
            </div>
          )}
          {ai.mapped_controls && (
            <div className="mb-2 text-sm text-purple-900">
              <strong>Mapped Controls:</strong> {ai.mapped_controls.join(', ')}
            </div>
          )}
          {ai.compliance_frameworks && (
            <div className="mb-2 text-sm text-purple-900">
              <strong>Compliance Frameworks:</strong> {ai.compliance_frameworks.join(', ')}
            </div>
          )}
          {ai.key_findings?.length > 0 && (
            <div className="mb-2">
              <strong>Key Findings:</strong>
              <ul className="list-disc list-inside text-purple-800">
                {ai.key_findings.map((finding, i) => (
                  <li key={i}>{finding}</li>
                ))}
              </ul>
            </div>
          )}
          {ai.recommendations?.length > 0 && (
            <div className="mb-2">
              <strong>Recommendations:</strong>
              <ul className="list-disc list-inside text-purple-800">
                {ai.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }
    // ...existing code for recommendations and AI analysis...
    if (!submissionData) {
      return (
        <div className="text-center py-8 text-gray-500">
          No AI recommendations or analysis available for this engagement.
        </div>
      );
    }
    if (submissionData?.ai_recommendations?.length) {
      return (
        <div className="space-y-4">
          {submissionData.ai_recommendations.map((recommendation, index) => (
            <div
              key={index}
              className={`border-l-4 rounded-lg p-6 ${getRecommendationPriorityColor(recommendation.priority)}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-lg font-semibold text-gray-900">
                      {recommendation.title}
                    </h4>
                    <span className="text-xs px-2 py-1 bg-white rounded font-medium text-gray-700">
                      {recommendation.type?.toUpperCase()}
                    </span>
                    <span className="text-xs px-2 py-1 bg-white rounded font-medium text-gray-700">
                      {recommendation.priority?.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-4">{recommendation.description}</p>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">Confidence: </span>
                      <span className="text-gray-900">{recommendation.confidence_score}%</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Effort: </span>
                      <span className="text-gray-900">{recommendation.implementation_effort}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Impact: </span>
                      <span className="text-gray-900">{recommendation.business_impact}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <Star className="h-5 w-5 text-yellow-500" />
                  <span className="text-sm font-medium text-gray-700">
                    {recommendation.confidence_score}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }
    // If no recommendations, show AI analysis summary if available
    const ai = submissionData?.ai_analysis_results || submissionData?.ai_analysis || null;
    if (ai) {
      return (
        <div className="bg-purple-50 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-purple-900 mb-2">AI Analysis Summary</h4>
          {ai.confidence_score !== undefined && (
            <div className="mb-2 text-sm text-purple-900">
              <strong>Confidence Score:</strong> {Math.round((ai.confidence_score || 0) * 100)}%
            </div>
          )}
          {ai.risk_level && (
            <div className="mb-2 text-sm text-purple-900">
              <strong>Risk Level:</strong> {ai.risk_level}
            </div>
          )}
          {ai.compliance_assessment && (
            <div className="mb-2 text-sm text-purple-900">
              <strong>Compliance Assessment:</strong> {ai.compliance_assessment}
            </div>
          )}
          {ai.key_findings?.length > 0 && (
            <div className="mb-2">
              <strong>Key Findings:</strong>
              <ul className="list-disc list-inside text-purple-800">
                {ai.key_findings.map((finding, i) => (
                  <li key={i}>{finding}</li>
                ))}
              </ul>
            </div>
          )}
          {ai.recommendations?.length > 0 && (
            <div className="mb-2">
              <strong>Recommendations:</strong>
              <ul className="list-disc list-inside text-purple-800">
                {ai.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }
    // Fallback if no AI data at all
    return (
      <div className="text-center py-8">
        <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No AI Analysis</h3>
        <p className="text-gray-600">No AI recommendations or analysis available for this submission</p>
      </div>
    );
  };

  const renderEvidenceFiles = () => {
    // If there are evidence files (from engagement, not just submission)
    const evidenceFiles = submissionData?.evidence_files?.length ? submissionData.evidence_files : evidence;
    if (!evidenceFiles || evidenceFiles.length === 0) {
      return (
        <div className="text-center py-8">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Evidence Files</h3>
          <p className="text-gray-600">No evidence files uploaded for this engagement</p>
        </div>
      );
    }
    return (
      <div className="space-y-4">
        {evidenceFiles.map((file, index) => (
          <div key={file.evidence_id} className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                  {file.filename}
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                  <div>Type: <span className="font-medium text-gray-900">{file.file_type}</span></div>
                  <div>Size: <span className="font-medium text-gray-900">{file.file_size}</span></div>
                  <div>Uploaded: <span className="font-medium text-gray-900">{formatDate(file.upload_date)}</span></div>
                  <div>Annotations: <span className="font-medium text-gray-900">{file.annotations_count}</span></div>
                </div>
                {file.ai_analysis && (
                  <div className="bg-purple-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-semibold text-purple-900">AI Analysis Results</h5>
                      <div className="flex items-center space-x-2">
                        <Star className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-900">
                          {file.ai_analysis.confidence_score ? `${Math.round(file.ai_analysis.confidence_score * 100)}% confidence` : 'N/A'}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      {file.ai_analysis.risk_level && (
                        <div>
                          <span className="font-medium text-purple-700">Risk Level: </span>
                          <span className="text-purple-900">{file.ai_analysis.risk_level}</span>
                        </div>
                      )}
                      {file.ai_analysis.compliance_assessment && (
                        <div>
                          <span className="font-medium text-purple-700">Compliance Assessment: </span>
                          <span className="text-purple-900">{file.ai_analysis.compliance_assessment}</span>
                        </div>
                      )}
                      {file.ai_analysis.mapped_controls && (
                        <div>
                          <span className="font-medium text-purple-700">Mapped Controls: </span>
                          <span className="text-purple-900">{file.ai_analysis.mapped_controls.join(', ')}</span>
                        </div>
                      )}
                      {file.ai_analysis.compliance_frameworks && (
                        <div>
                          <span className="font-medium text-purple-700">Compliance Frameworks: </span>
                          <span className="text-purple-900">{file.ai_analysis.compliance_frameworks.join(', ')}</span>
                        </div>
                      )}
                    </div>
                    {file.ai_analysis.key_findings?.length > 0 && (
                      <div className="mt-3">
                        <span className="font-medium text-purple-700">Key Findings: </span>
                        <div className="mt-1">
                          {file.ai_analysis.key_findings.map((finding, i) => (
                            <span key={i} className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded mr-2 mb-1">
                              {finding}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {file.ai_analysis.recommendations?.length > 0 && (
                      <div className="mt-3">
                        <span className="font-medium text-purple-700">Recommendations: </span>
                        <div className="mt-1">
                          {file.ai_analysis.recommendations.map((rec, i) => (
                            <span key={i} className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded mr-2 mb-1">
                              {rec}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="flex space-x-2 ml-4">
                <button className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </button>
                <button className="bg-gray-600 text-white px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium flex items-center">
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </button>
                <button className="bg-purple-600 text-white px-3 py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center">
                  <Edit3 className="h-4 w-4 mr-1" />
                  Annotate
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        onClick={onClose}
        tabIndex={-1}
        aria-modal="true"
        role="dialog"
      >
        <div
          className="bg-white rounded-lg p-8 max-w-md w-full mx-4"
          onClick={e => e.stopPropagation()}
        >
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading submission details...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
      tabIndex={-1}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onClose}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg p-2 transition-colors"
                title="Go Back"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button
                onClick={onClose}
                className="ml-2 bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
                title="Close Reviewer"
              >
                Close
              </button>
              <div>
                <h2 className="text-2xl font-bold">Analyst Submission Review</h2>
                <p className="text-purple-100 mt-1">
                  {submissionData?.framework} • Control {submissionData?.control_id}
                </p>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center space-x-2 mb-2">
                <User className="h-4 w-4" />
                <span className="text-purple-100">{submissionData?.analyst_name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span className="text-purple-100">
                  {submissionData?.submission_date && formatDate(submissionData.submission_date)}
                </span>
              </div>
            </div>
          </div>

          {/* Status and Progress */}
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(submissionData?.status)}`}>
                {submissionData?.status?.replace('_', ' ').toUpperCase()}
              </span>

              <div className="flex items-center space-x-2 bg-white bg-opacity-20 rounded-lg px-3 py-1">
                <Star className="h-4 w-4" />
                <span className="text-sm font-medium">
                  AI Confidence: {submissionData?.ai_confidence_score}%
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm text-purple-100 mb-1">Completion</div>
              <div className="text-lg font-bold">{submissionData?.completion_percentage}%</div>
            </div>
          </div>

          {error && (
            <div className="mt-4 bg-yellow-500 bg-opacity-20 border border-yellow-300 rounded-lg p-3">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-yellow-200 mr-2" />
                <span className="text-yellow-100 text-sm">
                  Using demo data. Backend connection: {error}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 bg-gray-50">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'responses', label: 'Form Responses', icon: FileText },
              { id: 'recommendations', label: 'AI Recommendations', icon: Star },
              { id: 'evidence', label: 'Evidence Files', icon: Eye }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'responses' && renderFormResponses()}
          {activeTab === 'recommendations' && renderAIRecommendations()}
          {activeTab === 'evidence' && renderEvidenceFiles()}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 bg-gray-50 p-6">
          <div className="flex flex-col space-y-4">
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Auditor Comments & Feedback
              </label>
              <textarea
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-purple-500 focus:border-purple-500"
                rows="3"
                placeholder="Provide detailed reasoning for approval, rejection, or revision requests..."
                value={auditorComments}
                onChange={(e) => setAuditorComments(e.target.value)}
              ></textarea>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Review this submission and provide feedback to the analyst
              </div>
              <div className="flex space-x-3">
                <button
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center"
                  disabled={actionLoading}
                  onClick={() => submitValidation('rejected')}
                >
                  <ThumbsDown className="h-4 w-4 mr-2" />
                  {actionLoading ? 'Processing...' : 'Reject'}
                </button>
                <button
                  className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors font-medium flex items-center"
                  disabled={actionLoading}
                  onClick={() => submitValidation('requires_revision')}
                >
                  <Flag className="h-4 w-4 mr-2" />
                  {actionLoading ? 'Processing...' : 'Request Revision'}
                </button>
                <button
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center"
                  disabled={actionLoading}
                  onClick={() => submitValidation('approved')}
                >
                  <ThumbsUp className="h-4 w-4 mr-2" />
                  {actionLoading ? 'Processing...' : 'Approve'}
                </button>
              </div>
            </div>
            {actionError && (
              <div className="text-red-600 text-sm font-medium">{actionError}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalystSubmissionReviewer;