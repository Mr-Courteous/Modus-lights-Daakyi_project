import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Save, Upload, Clock, User, AlertCircle, CheckCircle, 
  FileText, Calendar, Star, MessageSquare, Camera, Paperclip 
} from 'lucide-react';

const DynamicFormRenderer = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentSection, setCurrentSection] = useState('');
  const [sections, setSections] = useState([]);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    fetchAssessmentData();
  }, [assessmentId]);

  const fetchAssessmentData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('daakyi_session_id');
      
      // Fetch assessment details
      const assessmentResponse = await fetch(
        `${process.env.REACT_APP_BACKEND_URL || ''}/api/assessment-engine/assessments/${assessmentId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (assessmentResponse.ok) {
        const assessmentData = await assessmentResponse.json();
        setAssessment(assessmentData.assessment);
        setQuestions(assessmentData.questions || []);
        
        // Initialize responses from existing data
        const initialResponses = {};
        (assessmentData.responses || []).forEach(response => {
          initialResponses[response.question_id] = {
            value: response.response_value,
            data: response.response_data,
            comments: response.comments,
            confidence: response.confidence_level
          };
        });
        setResponses(initialResponses);

        // Extract sections
        const uniqueSections = [...new Set(assessmentData.questions?.map(q => q.section).filter(Boolean))];
        setSections(uniqueSections);
        if (uniqueSections.length > 0 && !currentSection) {
          setCurrentSection(uniqueSections[0]);
        }

        // Set progress data
        setProgress(assessmentData.progress_summary || {});
      } else {
        // Fallback to mock data
        loadMockData();
      }
    } catch (error) {
      console.error('Error fetching assessment data:', error);
      loadMockData();
    } finally {
      setLoading(false);
    }
  };

  const loadMockData = () => {
    const mockAssessment = {
      id: assessmentId,
      name: 'Q1 2025 NIST CSF Self-Assessment',
      framework_name: 'NIST CSF 2.0',
      status: 'in_progress',
      completion_percentage: 48.9
    };

    const mockQuestions = [
      {
        id: 'q1',
        assessment_id: assessmentId,
        control_id: 'PR.AC-1',
        question_text: 'How is access to your organization\'s systems and data managed?',
        question_type: 'multiple_choice',
        help_text: 'Select the option that best describes your current access management practices.',
        is_required: true,
        display_order: 1,
        section: 'Identity & Access Management',
        options: [
          { value: 'fully_implemented', label: 'Fully Implemented', score: 4 },
          { value: 'largely_implemented', label: 'Largely Implemented', score: 3 },
          { value: 'partially_implemented', label: 'Partially Implemented', score: 2 },
          { value: 'not_implemented', label: 'Not Implemented', score: 0 }
        ],
        visibility_conditions: { always: true }
      },
      {
        id: 'q2',
        assessment_id: assessmentId,
        control_id: 'PR.AC-1',
        question_text: 'Please provide evidence of your access management procedures.',
        question_type: 'file_upload',
        help_text: 'Upload policies, procedures, or documentation that demonstrates access management.',
        is_required: false,
        display_order: 2,
        section: 'Identity & Access Management',
        allowed_file_types: ['pdf', 'docx', 'xlsx'],
        max_file_size_mb: 10,
        max_files: 3,
        visibility_conditions: {
          if: { in: [{ var: 'q1' }, ['partially_implemented', 'largely_implemented', 'fully_implemented']] }
        }
      },
      {
        id: 'q3',
        assessment_id: assessmentId,
        control_id: 'PR.DS-1',
        question_text: 'Rate the effectiveness of your data protection measures.',
        question_type: 'scale',
        help_text: 'Rate from 1 (Ineffective) to 5 (Highly Effective)',
        is_required: true,
        display_order: 3,
        section: 'Data Protection',
        scale_min: 1,
        scale_max: 5,
        scale_labels: { '1': 'Ineffective', '2': 'Poor', '3': 'Fair', '4': 'Good', '5': 'Excellent' }
      },
      {
        id: 'q4',
        assessment_id: assessmentId,
        control_id: 'PR.DS-2',
        question_text: 'Describe your data encryption practices.',
        question_type: 'text',
        help_text: 'Provide details about how data is encrypted at rest and in transit.',
        is_required: true,
        display_order: 4,
        section: 'Data Protection'
      },
      {
        id: 'q5',
        assessment_id: assessmentId,
        control_id: 'DE.CM-1',
        question_text: 'Do you have continuous monitoring capabilities in place?',
        question_type: 'yes_no',
        help_text: 'Indicate whether your organization has implemented continuous monitoring.',
        is_required: true,
        display_order: 5,
        section: 'Detection & Monitoring'
      }
    ];

    setAssessment(mockAssessment);
    setQuestions(mockQuestions);
    setSections(['Identity & Access Management', 'Data Protection', 'Detection & Monitoring']);
    setCurrentSection('Identity & Access Management');
    setProgress({
      sections: {
        'Identity & Access Management': { completed: 1, total: 2, percentage: 50.0 },
        'Data Protection': { completed: 0, total: 2, percentage: 0.0 },
        'Detection & Monitoring': { completed: 0, total: 1, percentage: 0.0 }
      }
    });
  };

  const handleResponseChange = (questionId, value, additionalData = {}) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        value: value,
        ...additionalData
      }
    }));
  };

  const saveResponse = async (questionId) => {
    const response = responses[questionId];
    if (!response) return;

    setSaving(true);
    try {
      const token = localStorage.getItem('daakyi_session_id');
      
      const submitData = {
        question_id: questionId,
        response_value: response.value,
        response_data: response.data || {},
        comments: response.comments,
        confidence_level: response.confidence
      };

      const saveResponse = await fetch(
        `${process.env.REACT_APP_BACKEND_URL || ''}/api/assessment-engine/assessments/${assessmentId}/responses`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(submitData)
        }
      );

      if (saveResponse.ok) {
        console.log('Response saved successfully');
        // Update progress after save
        fetchProgressUpdate();
      }
    } catch (error) {
      console.error('Error saving response:', error);
    } finally {
      setSaving(false);
    }
  };

  const fetchProgressUpdate = async () => {
    try {
      const token = localStorage.getItem('daakyi_session_id');
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL || ''}/api/assessment-engine/assessments/${assessmentId}/progress`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.ok) {
        const progressData = await response.json();
        setProgress({ sections: progressData.sections_progress || {} });
        
        // Update assessment completion percentage
        if (assessment) {
          setAssessment(prev => ({
            ...prev,
            completion_percentage: progressData.completion_percentage
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching progress update:', error);
    }
  };

  const isQuestionVisible = (question) => {
    // Simple visibility logic implementation
    if (question.visibility_conditions?.always) {
      return true;
    }
    
    if (question.visibility_conditions?.if) {
      // In a real implementation, this would use json-logic library
      // For now, simple hardcoded logic for demo
      if (question.id === 'q2') {
        const q1Response = responses['q1']?.value;
        return ['partially_implemented', 'largely_implemented', 'fully_implemented'].includes(q1Response);
      }
    }
    
    return true;
  };

  const renderQuestion = (question) => {
    const response = responses[question.id] || {};
    const isVisible = isQuestionVisible(question);
    
    if (!isVisible) return null;

    return (
      <div key={question.id} className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded">
                {question.control_id}
              </span>
              {question.is_required && (
                <span className="text-xs text-red-500">Required</span>
              )}
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              {question.question_text}
            </h3>
            {question.help_text && (
              <p className="text-sm text-slate-600 mb-4">{question.help_text}</p>
            )}
          </div>
          <div className="ml-4">
            {getQuestionIcon(question.question_type)}
          </div>
        </div>

        {/* Question Input */}
        <div className="mb-4">
          {renderQuestionInput(question, response)}
        </div>

        {/* Comments Section */}
        <div className="border-t border-slate-100 pt-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Additional Comments (Optional)
          </label>
          <textarea
            value={response.comments || ''}
            onChange={(e) => handleResponseChange(question.id, response.value, { comments: e.target.value })}
            placeholder="Add any additional context or comments..."
            rows={3}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Confidence Level */}
        <div className="border-t border-slate-100 pt-4 mt-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Confidence Level
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                onClick={() => handleResponseChange(question.id, response.value, { confidence: level })}
                className={`p-1 rounded ${
                  response.confidence === level
                    ? 'text-yellow-500'
                    : 'text-slate-300 hover:text-yellow-400'
                }`}
              >
                <Star className="w-5 h-5 fill-current" />
              </button>
            ))}
            <span className="text-sm text-slate-600 ml-2">
              {response.confidence ? `${response.confidence}/5` : 'Not rated'}
            </span>
          </div>
        </div>

        {/* Save Button */}
        <div className="border-t border-slate-100 pt-4 mt-4">
          <button
            onClick={() => saveResponse(question.id)}
            disabled={saving}
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-200 disabled:opacity-50"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Response'}
          </button>
        </div>
      </div>
    );
  };

  const renderQuestionInput = (question, response) => {
    switch (question.question_type) {
      case 'multiple_choice':
        return (
          <div className="space-y-2">
            {question.options?.map((option) => (
              <label key={option.value} className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name={question.id}
                  value={option.value}
                  checked={response.value === option.value}
                  onChange={(e) => handleResponseChange(question.id, e.target.value)}
                  className="h-4 w-4 text-purple-600"
                />
                <span className="ml-3 text-sm text-slate-700">{option.label}</span>
              </label>
            ))}
          </div>
        );

      case 'scale':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">
                {question.scale_labels?.[question.scale_min] || question.scale_min}
              </span>
              <span className="text-sm text-slate-600">
                {question.scale_labels?.[question.scale_max] || question.scale_max}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              {Array.from({ length: question.scale_max - question.scale_min + 1 }, (_, i) => {
                const value = question.scale_min + i;
                return (
                  <button
                    key={value}
                    onClick={() => handleResponseChange(question.id, value.toString())}
                    className={`w-10 h-10 rounded-full border-2 text-sm font-medium transition-all duration-200 ${
                      response.value === value.toString()
                        ? 'border-purple-500 bg-purple-500 text-white'
                        : 'border-slate-300 text-slate-700 hover:border-purple-300'
                    }`}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
            <div className="text-center">
              <span className="text-sm text-slate-600">
                {response.value && question.scale_labels?.[response.value] 
                  ? question.scale_labels[response.value] 
                  : response.value ? `Selected: ${response.value}` : 'Not selected'
                }
              </span>
            </div>
          </div>
        );

      case 'yes_no':
        return (
          <div className="flex space-x-4">
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name={question.id}
                value="yes"
                checked={response.value === 'yes'}
                onChange={(e) => handleResponseChange(question.id, e.target.value)}
                className="h-4 w-4 text-purple-600"
              />
              <span className="ml-2 text-sm text-green-700">Yes</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name={question.id}
                value="no"
                checked={response.value === 'no'}
                onChange={(e) => handleResponseChange(question.id, e.target.value)}
                className="h-4 w-4 text-purple-600"
              />
              <span className="ml-2 text-sm text-red-700">No</span>
            </label>
          </div>
        );

      case 'text':
        return (
          <textarea
            value={response.value || ''}
            onChange={(e) => handleResponseChange(question.id, e.target.value)}
            placeholder="Enter your response..."
            rows={4}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
          />
        );

      case 'file_upload':
        return (
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm text-slate-600 mb-2">
              Upload files ({question.allowed_file_types?.join(', ') || 'any format'})
            </p>
            <p className="text-xs text-slate-500 mb-4">
              Max {question.max_files || 1} file(s), up to {question.max_file_size_mb || 10}MB each
            </p>
            <input
              type="file"
              multiple={question.max_files > 1}
              accept={question.allowed_file_types?.map(type => `.${type}`).join(',')}
              onChange={(e) => {
                // File upload logic would go here
                console.log('Files selected:', e.target.files);
              }}
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
            />
          </div>
        );

      default:
        return (
          <input
            type="text"
            value={response.value || ''}
            onChange={(e) => handleResponseChange(question.id, e.target.value)}
            placeholder="Enter your response..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        );
    }
  };

  const getQuestionIcon = (type) => {
    switch (type) {
      case 'multiple_choice': return <CheckCircle className="w-5 h-5 text-blue-500" />;
      case 'scale': return <Star className="w-5 h-5 text-yellow-500" />;
      case 'yes_no': return <AlertCircle className="w-5 h-5 text-green-500" />;
      case 'text': return <MessageSquare className="w-5 h-5 text-purple-500" />;
      case 'file_upload': return <Paperclip className="w-5 h-5 text-orange-500" />;
      case 'date': return <Calendar className="w-5 h-5 text-pink-500" />;
      default: return <FileText className="w-5 h-5 text-slate-500" />;
    }
  };

  const getSectionProgress = (sectionName) => {
    const sectionProgress = progress.sections?.[sectionName];
    return sectionProgress ? sectionProgress.percentage : 0;
  };

  const currentSectionQuestions = questions.filter(q => q.section === currentSection);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-1/2 mb-6"></div>
            <div className="flex gap-4 mb-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-10 bg-slate-200 rounded flex-1"></div>
              ))}
            </div>
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg p-6">
                  <div className="h-6 bg-slate-200 rounded w-3/4 mb-4"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/2 mb-4"></div>
                  <div className="h-32 bg-slate-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/assessments')}
              className="mr-4 p-2 text-slate-400 hover:text-slate-600 transition-colors duration-150"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{assessment?.name}</h1>
              <p className="text-slate-600">{assessment?.framework_name}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-purple-600">
              {Math.round(assessment?.completion_percentage || 0)}%
            </div>
            <div className="text-sm text-slate-600">Complete</div>
          </div>
        </div>

        {/* Section Navigation */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {sections.map((section) => (
              <button
                key={section}
                onClick={() => setCurrentSection(section)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentSection === section
                    ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{section}</span>
                  <div className="w-12 bg-slate-300 rounded-full h-1.5">
                    <div
                      className="bg-white h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${getSectionProgress(section)}%` }}
                    ></div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Section Progress */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-slate-900">{currentSection}</h2>
            <span className="text-sm text-slate-600">
              {progress.sections?.[currentSection]?.completed || 0} of{' '}
              {progress.sections?.[currentSection]?.total || currentSectionQuestions.length} completed
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${getSectionProgress(currentSection)}%` }}
            ></div>
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-6">
          {currentSectionQuestions.map(renderQuestion)}
        </div>

        {/* Section Navigation Footer */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 mt-8">
          <div className="flex justify-between">
            <button
              onClick={() => {
                const currentIndex = sections.indexOf(currentSection);
                if (currentIndex > 0) {
                  setCurrentSection(sections[currentIndex - 1]);
                }
              }}
              disabled={sections.indexOf(currentSection) === 0}
              className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous Section
            </button>
            <button
              onClick={() => {
                const currentIndex = sections.indexOf(currentSection);
                if (currentIndex < sections.length - 1) {
                  setCurrentSection(sections[currentIndex + 1]);
                }
              }}
              disabled={sections.indexOf(currentSection) === sections.length - 1}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next Section
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicFormRenderer;