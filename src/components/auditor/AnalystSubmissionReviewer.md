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

const AnalystSubmissionReviewer = ({ submissionId, onClose }) => {
  const [submissionData, setSubmissionData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('responses');
  const [engagements, setEngagements] = useState([]);

  // Fetch engagements on mount
  useEffect(() => {
    const fetchEngagements = async () => {
      try {
        const response = await auditorAPI.getDashboard();
        if (response && response.data && response.data.engagement_insights && response.data.engagement_insights.engagements) {
          setEngagements(response.data.engagement_insights.engagements);
        } else if (response && response.data && response.data.pending_reviews) {
          // Fallback for alternate dashboard structure
          setEngagements(response.data.pending_reviews.map(r => ({ id: r.engagement_id, name: r.engagement_name })));
        }
      } catch (err) {
        // Optionally handle error
      }
    };
    fetchEngagements();
  }, []);

  // Dismiss modal on Escape key
  useEscapeEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (submissionId) {
      fetchSubmissionDetails();
    }
  }, [submissionId]);

  const fetchSubmissionDetails = async () => {
    try {
      setLoading(true);
      const response = await auditorAPI.getSubmissionDetail(submissionId);
      if (response && response.data) {
        setSubmissionData(response.data);
      } else {
        throw new Error('No data returned from API');
      }
    } catch (err) {
      console.error('Error fetching submission details:', err);
      setError(err.message);
      // Fallback to mock data for development
      setSubmissionData({
        submission_id: submissionId,
        engagement_id: 'ENG-ABC12345',
        analyst_id: 'USR-DEF67890',
        analyst_name: 'Sarah Johnson',
        framework: 'ISO 27001',
        control_id: 'A.5.1.1',
        form_responses: {
          control_implementation: {
            status: 'Implemented',
            implementation_date: '2024-10-15',
            responsible_party: 'Information Security Team',
            implementation_method: 'Policy Documentation and Training'
          },
          effectiveness_assessment: {
            rating: 'High',
            evidence_strength: 'Strong',
            testing_results: 'Passed all compliance tests',
            risk_level: 'Low'
          },
          documentation: {
            policy_document: 'Information Security Policy v2.1',
            procedures: ['Security Incident Response', 'Access Control Procedures'],
            training_records: 'All staff completed security awareness training',
            audit_findings: 'No significant findings in last audit'
          }
        },
        ai_recommendations: [
          {
            recommendation_id: 'REC-ABC12345',
            type: 'enhancement',
            priority: 'medium',
            title: 'Enhanced Policy Review Process',
            description: 'Consider implementing automated policy review reminders',
            confidence_score: 89.5,
            implementation_effort: 'Low',
            business_impact: 'Medium'
          },
          {
            recommendation_id: 'REC-DEF67890',
            type: 'compliance',
            priority: 'high',
            title: 'Annual Policy Updates',
            description: 'Schedule annual reviews of all security policies',
            confidence_score: 95.2,
            implementation_effort: 'Medium',
            business_impact: 'High'
          }
        ],
        evidence_files: [
          {
            evidence_id: 'EVD-ABC12345',
            filename: 'Information_Security_Policy_v2.1.pdf',
            file_type: 'policy',
            file_size: '2.4 MB',
            upload_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            ai_analysis: {
              confidence_score: 94.8,
              classification: 'POLICY_DOCUMENT',
              key_findings: ['Comprehensive coverage', 'Recent updates', 'Clear procedures'],
              compliance_rating: 'Excellent'
            },
            annotations_count: 0
          }
        ],
        submission_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'submitted',
        completion_percentage: 95.5,
        ai_confidence_score: 92.5
      });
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

  const renderFormResponses = () => {
    if (!submissionData?.form_responses) return null;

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
    if (!submissionData?.ai_recommendations?.length) {
      return (
        <div className="text-center py-8">
          <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No AI Recommendations</h3>
          <p className="text-gray-600">No recommendations generated for this submission</p>
        </div>
      );
    }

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
  };

  const renderEvidenceFiles = () => {
    if (!submissionData?.evidence_files?.length) {
      return (
        <div className="text-center py-8">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Evidence Files</h3>
          <p className="text-gray-600">No evidence files uploaded for this submission</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {submissionData.evidence_files.map((file, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-6">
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
                          {file.ai_analysis.confidence_score}% confidence
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-purple-700">Classification: </span>
                        <span className="text-purple-900">{file.ai_analysis.classification}</span>
                      </div>
                      <div>
                        <span className="font-medium text-purple-700">Rating: </span>
                        <span className="text-purple-900">{file.ai_analysis.compliance_rating}</span>
                      </div>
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
                className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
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
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Review this submission and provide feedback to the analyst
            </div>
            <div className="flex space-x-3">
              <button
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center"
                onClick={async () => {
                  const daakyi_token = localStorage.getItem('daakyi_token');
                  let comments = window.prompt('Please provide Auditor Comments for remediation:');
                  if (comments === null) return; // Cancelled
                  if (!comments.trim()) comments = 'Reviewer rejected gap.';
                  await auditorAPI.validateGap({
                    gap_id: submissionId,
                    status: 'gap_found',
                    comments
                  });
                  onClose();
                }}
              >
                <ThumbsDown className="h-4 w-4 mr-2" />
                Reject
              </button>
              <button
                className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors font-medium flex items-center"
                onClick={async () => {
                  const daakyi_token = localStorage.getItem('daakyi_token');
                  await auditorAPI.validateGap({
                    gap_id: submissionId,
                    status: 'requires_revision',
                    comments: 'Reviewer requests revision.'
                  });
                  onClose();
                }}
              >
                <Flag className="h-4 w-4 mr-2" />
                Request Revision
              </button>
              <button
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center"
                onClick={async () => {
                  const daakyi_token = localStorage.getItem('daakyi_token');
                  await auditorAPI.validateGap({
                    gap_id: submissionId,
                    status: 'approved',
                    comments: 'Reviewer approved gap.'
                  });
                  onClose();
                }}
              >
                <ThumbsUp className="h-4 w-4 mr-2" />
                Approve
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalystSubmissionReviewer;