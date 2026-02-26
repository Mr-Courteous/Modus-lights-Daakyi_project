import React, { useState, useEffect } from 'react';
import { 
  Send, 
  MessageSquare, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Star,
  FileText,
  User,
  Calendar,
  Clock,
  Target,
  TrendingUp
} from 'lucide-react';

const FeedbackSubmissionPanel = ({ submissionId, onClose, onFeedbackSubmitted }) => {
  const [feedbackData, setFeedbackData] = useState({
    feedback_type: '',
    overall_assessment: '',
    detailed_comments: '',
    evidence_feedback: [],
    corrective_actions: [],
    compliance_rating: null,
    resubmission_required: false,
    priority_level: 'medium'
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [currentAction, setCurrentAction] = useState('');
  const [errors, setErrors] = useState({});

  const feedbackTypes = [
    { 
      value: 'approve', 
      label: 'Approve', 
      icon: CheckCircle, 
      color: 'green',
      description: 'Submission meets all requirements'
    },
    { 
      value: 'requires_revision', 
      label: 'Request Revision', 
      icon: AlertTriangle, 
      color: 'yellow',
      description: 'Needs improvement before approval'
    },
    { 
      value: 'reject', 
      label: 'Reject', 
      icon: XCircle, 
      color: 'red',
      description: 'Significant issues require rework'
    }
  ];

  const priorityLevels = [
    { value: 'low', label: 'Low Priority', color: 'green' },
    { value: 'medium', label: 'Medium Priority', color: 'yellow' },
    { value: 'high', label: 'High Priority', color: 'orange' },
    { value: 'critical', label: 'Critical Priority', color: 'red' }
  ];

  const complianceRatings = [
    { value: 1, label: 'Poor', color: 'red', description: 'Major compliance gaps' },
    { value: 2, label: 'Below Average', color: 'orange', description: 'Several issues to address' },
    { value: 3, label: 'Average', color: 'yellow', description: 'Meets basic requirements' },
    { value: 4, label: 'Good', color: 'blue', description: 'Strong compliance posture' },
    { value: 5, label: 'Excellent', color: 'green', description: 'Exceeds expectations' }
  ];

  const handleInputChange = (field, value) => {
    setFeedbackData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear field-specific errors
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const addCorrectiveAction = () => {
    const newAction = currentAction.trim();
    if (newAction) {
      setFeedbackData(prev => ({
        ...prev,
        corrective_actions: [...prev.corrective_actions, newAction]
      }));
      setCurrentAction('');
    }
  };

  const removeCorrectiveAction = (index) => {
    setFeedbackData(prev => ({
      ...prev,
      corrective_actions: prev.corrective_actions.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!feedbackData.feedback_type) {
      newErrors.feedback_type = 'Please select a feedback type';
    }

    if (!feedbackData.overall_assessment.trim()) {
      newErrors.overall_assessment = 'Overall assessment is required';
    }

    if (!feedbackData.detailed_comments.trim()) {
      newErrors.detailed_comments = 'Detailed comments are required';
    }

    if (feedbackData.feedback_type === 'approve' && !feedbackData.compliance_rating) {
      newErrors.compliance_rating = 'Compliance rating is required for approval';
    }

    if (feedbackData.feedback_type === 'requires_revision' && feedbackData.corrective_actions.length === 0) {
      newErrors.corrective_actions = 'At least one corrective action is required for revision requests';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      
      const payload = {
        ...feedbackData,
        submission_id: submissionId,
        resubmission_required: feedbackData.feedback_type === 'requires_revision' || feedbackData.feedback_type === 'reject'
      };

      const response = await fetch(`${backendUrl}/api/mvp1/auditor/feedback`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Feedback submitted successfully:', result);
        
        if (onFeedbackSubmitted) {
          onFeedbackSubmitted(result);
        }
        
        onClose();
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      // In a real app, show an error message
      alert('Error submitting feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      approve: 'border-green-300 bg-green-50 text-green-700',
      requires_revision: 'border-yellow-300 bg-yellow-50 text-yellow-700',
      reject: 'border-red-300 bg-red-50 text-red-700'
    };
    return colors[type] || 'border-gray-300 bg-gray-50 text-gray-700';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'border-green-300 bg-green-50 text-green-700',
      medium: 'border-yellow-300 bg-yellow-50 text-yellow-700',
      high: 'border-orange-300 bg-orange-50 text-orange-700',
      critical: 'border-red-300 bg-red-50 text-red-700'
    };
    return colors[priority] || colors.medium;
  };

  const getRatingColor = (rating) => {
    const colors = {
      1: 'text-red-600',
      2: 'text-orange-600',
      3: 'text-yellow-600',
      4: 'text-blue-600',
      5: 'text-green-600'
    };
    return colors[rating] || 'text-gray-600';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold flex items-center">
                <MessageSquare className="h-6 w-6 mr-3" />
                Submit Auditor Feedback
              </h2>
              <p className="text-purple-100 mt-1">
                Provide detailed feedback on analyst submission
              </p>
            </div>
            
            <div className="bg-white bg-opacity-20 rounded-lg px-4 py-2">
              <div className="text-sm text-purple-100">Submission ID</div>
              <div className="font-semibold">{submissionId}</div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-8">
            {/* Feedback Type Selection */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                Feedback Decision *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {feedbackTypes.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => handleInputChange('feedback_type', type.value)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      feedbackData.feedback_type === type.value 
                        ? getTypeColor(type.value)
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <type.icon className="h-8 w-8 mx-auto mb-2" />
                    <div className="font-semibold">{type.label}</div>
                    <div className="text-sm mt-1 opacity-75">{type.description}</div>
                  </button>
                ))}
              </div>
              {errors.feedback_type && (
                <p className="text-red-600 text-sm mt-2">{errors.feedback_type}</p>
              )}
            </div>

            {/* Overall Assessment */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-3">
                Overall Assessment *
              </label>
              <textarea
                value={feedbackData.overall_assessment}
                onChange={(e) => handleInputChange('overall_assessment', e.target.value)}
                placeholder="Provide a high-level summary of your assessment..."
                className="w-full h-24 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              />
              {errors.overall_assessment && (
                <p className="text-red-600 text-sm mt-2">{errors.overall_assessment}</p>
              )}
            </div>

            {/* Detailed Comments */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-3">
                Detailed Comments *
              </label>
              <textarea
                value={feedbackData.detailed_comments}
                onChange={(e) => handleInputChange('detailed_comments', e.target.value)}
                placeholder="Provide specific feedback on the submission, evidence quality, completeness, and areas for improvement..."
                className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              />
              {errors.detailed_comments && (
                <p className="text-red-600 text-sm mt-2">{errors.detailed_comments}</p>
              )}
            </div>

            {/* Compliance Rating (for approvals) */}
            {feedbackData.feedback_type === 'approve' && (
              <div>
                <label className="block text-lg font-semibold text-gray-900 mb-4">
                  Compliance Rating *
                </label>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {complianceRatings.map((rating) => (
                    <button
                      key={rating.value}
                      onClick={() => handleInputChange('compliance_rating', rating.value)}
                      className={`p-3 rounded-lg border-2 text-center transition-all ${
                        feedbackData.compliance_rating === rating.value
                          ? `border-${rating.color}-300 bg-${rating.color}-50 text-${rating.color}-700`
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-center mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i}
                            className={`h-4 w-4 ${
                              i < rating.value 
                                ? `text-${rating.color}-500 fill-current` 
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="font-medium text-sm">{rating.label}</div>
                      <div className="text-xs mt-1 opacity-75">{rating.description}</div>
                    </button>
                  ))}
                </div>
                {errors.compliance_rating && (
                  <p className="text-red-600 text-sm mt-2">{errors.compliance_rating}</p>
                )}
              </div>
            )}

            {/* Corrective Actions (for revisions/rejections) */}
            {(feedbackData.feedback_type === 'requires_revision' || feedbackData.feedback_type === 'reject') && (
              <div>
                <label className="block text-lg font-semibold text-gray-900 mb-3">
                  Corrective Actions Required *
                </label>
                
                <div className="space-y-3">
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      value={currentAction}
                      onChange={(e) => setCurrentAction(e.target.value)}
                      placeholder="Add a specific corrective action..."
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      onKeyPress={(e) => e.key === 'Enter' && addCorrectiveAction()}
                    />
                    <button
                      onClick={addCorrectiveAction}
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors font-medium"
                    >
                      Add
                    </button>
                  </div>
                  
                  {feedbackData.corrective_actions.length > 0 && (
                    <div className="space-y-2">
                      {feedbackData.corrective_actions.map((action, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                          <span className="text-gray-900">{action}</span>
                          <button
                            onClick={() => removeCorrectiveAction(index)}
                            className="text-red-600 hover:text-red-700 font-medium text-sm"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {errors.corrective_actions && (
                  <p className="text-red-600 text-sm mt-2">{errors.corrective_actions}</p>
                )}
              </div>
            )}

            {/* Priority Level */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                Priority Level
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {priorityLevels.map((priority) => (
                  <button
                    key={priority.value}
                    onClick={() => handleInputChange('priority_level', priority.value)}
                    className={`p-3 rounded-lg border-2 text-center transition-all ${
                      feedbackData.priority_level === priority.value
                        ? getPriorityColor(priority.value)
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="font-medium">{priority.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 bg-gray-50 p-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              This feedback will be sent to the analyst and recorded in the audit trail
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors font-medium"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting || !feedbackData.feedback_type}
                className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors font-medium flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Feedback
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackSubmissionPanel;