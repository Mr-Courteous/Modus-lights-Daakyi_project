/**
 * MVP 1 Week 3 - Dynamic Current State Intake Form
 * Framework-specific forms with validation, autosave, and AI integration
 * 
 * Features:
 * - Framework-specific questions (ISO 27001, NIST CSF, SOC 2, Ghana CII)
 * - Real-time validation and autosave
 * - Progress tracking and completion indicators
 * - AI-powered analysis upon submission
 * - Evidence upload integration
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Save, Send, AlertCircle, CheckCircle, Clock,
  Brain, Upload, Eye, ArrowLeft, ArrowRight, HelpCircle,
  Zap, Target, Shield
} from 'lucide-react';

const DynamicIntakeForm = ({ engagementId, controlId, onClose, onSubmit: onSubmitProp }) => {
  const [formData, setFormData] = useState({});
  const [formQuestions, setFormQuestions] = useState([]);
  const [validationRules, setValidationRules] = useState({});
  const [engagement, setEngagement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [lastSaved, setLastSaved] = useState(null);

  useEffect(() => {
    fetchFormData();
  }, [engagementId, controlId]);

  // Autosave functionality
  useEffect(() => {
    const autosaveTimer = setTimeout(() => {
      if (Object.keys(formData).length > 0) {
        autosave();
      }
    }, 2000);

    return () => clearTimeout(autosaveTimer);
  }, [formData]);

  // Calculate completion percentage
  useEffect(() => {
    calculateCompletion();
  }, [formData, validationRules]);

  const fetchFormData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const response = await fetch(`${backendUrl}/api/mvp1/analyst/engagements/${engagementId}/intake-form?control_id=${controlId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch form data');
      }

      const data = await response.json();
      setEngagement(data.engagement);
      setFormQuestions(data.framework_questions);
      setValidationRules(data.validation_rules);
      
      // Load existing form data if available
      if (data.existing_form) {
        setFormData(data.existing_form);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const autosave = useCallback(async () => {
    if (saving || submitting) return;

    try {
      setSaving(true);
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const response = await fetch(`${backendUrl}/api/mvp1/analyst/engagements/${engagementId}/intake-form`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          control_id: controlId,
          status: 'draft'
        })
      });

      if (response.ok) {
        setLastSaved(new Date());
      }
    } catch (err) {
      console.error('Autosave failed:', err);
    } finally {
      setSaving(false);
    }
  }, [formData, engagementId, controlId, saving, submitting]);

  const calculateCompletion = () => {
    const requiredFields = validationRules.required_fields || [];
    const completedFields = requiredFields.filter(field => formData[field]);
    const percentage = (completedFields.length / requiredFields.length) * 100;
    setCompletionPercentage(Math.round(percentage));
  };

  const validateField = (questionId, value) => {
    const question = formQuestions.find(q => q.id === questionId);
    const errors = [];

    if (question?.required && (!value || value.length === 0)) {
      errors.push(`${question.question} is required`);
    }

    const minLength = validationRules.min_lengths?.[questionId];
    if (minLength && value && value.length < minLength) {
      errors.push(`Minimum length is ${minLength} characters`);
    }

    return errors;
  };

  const handleFieldChange = (questionId, value) => {
    setFormData(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = async (status = 'submitted') => {
    try {
      setSubmitting(true);
      const token = localStorage.getItem('daakyi_session_id');
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const response = await fetch(`${backendUrl}/api/mvp1/analyst/engagements/${engagementId}/intake-form`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          control_id: controlId,
          status
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit form');
      }

      const result = await response.json();
      
      if (onSubmitProp) {
        onSubmitProp(result);
      }

      if (status === 'submitted') {
        // Show success message and potentially redirect or show AI analysis
        alert('Form submitted successfully! AI analysis will be performed.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const renderField = (question) => {
    const value = formData[question.id] || '';
    const errors = validateField(question.id, value);
    const hasError = errors.length > 0;

    const fieldProps = {
      id: question.id,
      value,
      onChange: (e) => handleFieldChange(question.id, e.target.value),
      className: `w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 ${
        hasError ? 'border-red-300 bg-red-50' : 'border-gray-300'
      }`,
      placeholder: question.placeholder || '',
      required: question.required
    };

    const renderInput = () => {
      switch (question.type) {
        case 'textarea':
          return (
            <textarea
              {...fieldProps}
              rows={4}
              minLength={question.min_length}
            />
          );
        
        case 'select':
          return (
            <select {...fieldProps}>
              <option value="">Select an option...</option>
              {question.options?.map(option => (
                <option key={option} value={option}>
                  {option.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </option>
              ))}
            </select>
          );
        
        case 'multiselect':
          return (
            <div className="space-y-2">
              {question.options?.map(option => (
                <label key={option} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={(value || []).includes(option)}
                    onChange={(e) => {
                      const currentValues = value || [];
                      const newValues = e.target.checked
                        ? [...currentValues, option]
                        : currentValues.filter(v => v !== option);
                      handleFieldChange(question.id, newValues);
                    }}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-700">
                    {option.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                </label>
              ))}
            </div>
          );
        
        case 'checkbox_list':
          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {question.options?.map(option => (
                <label key={option} className="flex items-center space-x-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={(value || []).includes(option)}
                    onChange={(e) => {
                      const currentValues = value || [];
                      const newValues = e.target.checked
                        ? [...currentValues, option]
                        : currentValues.filter(v => v !== option);
                      handleFieldChange(question.id, newValues);
                    }}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-700">
                    {option.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                </label>
              ))}
            </div>
          );
        
        case 'number':
          return (
            <input
              type="number"
              min={question.min || 0}
              max={question.max || 1000}
              {...fieldProps}
            />
          );
        
        case 'date':
          return (
            <input
              type="date"
              {...fieldProps}
              value={value ? new Date(value).toISOString().split('T')[0] : ''}
              onChange={(e) => handleFieldChange(question.id, e.target.value)}
            />
          );
        
        default:
          return <input type="text" {...fieldProps} />;
      }
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-3"
      >
        <label className="block">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm font-medium text-gray-700">{question.question}</span>
            {question.required && <span className="text-red-500">*</span>}
            {question.help && (
              <div className="relative group">
                <HelpCircle className="h-4 w-4 text-gray-400 cursor-help" />
                <div className="absolute hidden group-hover:block bg-gray-800 text-white text-xs rounded-lg p-2 top-5 left-0 w-64 z-10">
                  {question.help}
                </div>
              </div>
            )}
          </div>
          {renderInput()}
        </label>
        
        {hasError && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="text-red-600 text-sm space-y-1"
          >
            {errors.map((error, index) => (
              <div key={index} className="flex items-center space-x-1">
                <AlertCircle className="h-3 w-3" />
                <span>{error}</span>
              </div>
            ))}
          </motion.div>
        )}
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading form...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Form</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={onClose}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const questionsPerStep = 3;
  const totalSteps = Math.ceil(formQuestions.length / questionsPerStep);
  const currentQuestions = formQuestions.slice(
    currentStep * questionsPerStep,
    (currentStep + 1) * questionsPerStep
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Current State Assessment</h2>
              <p className="text-purple-100">{engagement?.name} - {engagement?.framework}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{completionPercentage}%</div>
              <div className="text-sm text-purple-100">Complete</div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="bg-purple-400 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-300"
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Step Navigation */}
          {totalSteps > 1 && (
            <div className="flex items-center justify-between mb-6">
              <div className="text-sm text-gray-600">
                Step {currentStep + 1} of {totalSteps}
              </div>
              <div className="flex space-x-2">
                {Array.from({ length: totalSteps }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentStep(i)}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      i === currentStep ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Questions */}
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {currentQuestions.map((question) => (
                <div key={question.id}>
                  {renderField(question)}
                </div>
              ))}
            </AnimatePresence>
          </div>

          {/* AI Enhancement Note */}
          <div className="mt-8 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <Brain className="h-5 w-5 text-purple-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-purple-900">AI-Powered Analysis</h4>
                <p className="text-sm text-purple-700">
                  Upon submission, our AI will analyze your responses and provide personalized recommendations
                  for improving your compliance posture and identifying potential risks.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6">
          <div className="flex items-center justify-between">
            {/* Autosave Status */}
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                  <span>Saving...</span>
                </>
              ) : lastSaved ? (
                <>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Saved {lastSaved.toLocaleTimeString()}</span>
                </>
              ) : (
                <>
                  <Clock className="h-4 w-4" />
                  <span>Autosave enabled</span>
                </>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              {/* Navigation */}
              {totalSteps > 1 && (
                <>
                  <button
                    onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                    disabled={currentStep === 0}
                    className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </button>
                  
                  {currentStep < totalSteps - 1 ? (
                    <button
                      onClick={() => setCurrentStep(Math.min(totalSteps - 1, currentStep + 1))}
                      className="flex items-center space-x-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200"
                    >
                      <span>Next</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : null
                }
                </>
              )}

              {/* Close Button */}
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-300"
              >
                Close
              </button>

              {/* Save Draft */}
              <button
                onClick={() => handleSubmit('draft')}
                disabled={saving}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 transition-all duration-300"
              >
                <Save className="h-4 w-4" />
                <span>Save Draft</span>
              </button>

              {/* Submit */}
              <button
                onClick={() => handleSubmit('submitted')}
                disabled={submitting || completionPercentage < 80}
                className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 disabled:opacity-50 transition-all duration-300"
              >
                {submitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>Submit for Review</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default DynamicIntakeForm;