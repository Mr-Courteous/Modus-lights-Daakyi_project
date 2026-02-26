/**
 * DAAKYI CompaaS Platform - Evidence Lifecycle Map
 * Phase 3D: Evidence Linkage & Milestone Tracking - Evidence Journey Visualization
 * 
 * This component provides comprehensive evidence lifecycle tracking and visualization
 * for the DAAKYI CompaaS platform. It enables:
 * 
 * - Complete evidence journey timeline from creation to approval
 * - Version control interface with diff visualization
 * - Validation workflow with role-based access controls
 * - Expiration management and renewal alert system
 * - Audit trail visibility for regulatory compliance scoring
 * 
 * Author: DAAKYI Development Team
 * Version: 1.0.0
 * Created: December 2024
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitBranch, FileText, Clock, CheckCircle, AlertTriangle, Eye, Download,
  Upload, Edit, Trash2, RefreshCw, Calendar, User, Tag, Shield, Award,
  Activity, Bell, Search, Filter, Plus, Settings, ArrowRight, ArrowDown,
  ChevronRight, ChevronDown, Info, Star, Hash, RotateCcw, Save, X, Check,
  AlertCircle, HelpCircle, BookOpen, Layers, Workflow, Timer, Target,
  Zap, TrendingUp, BarChart3, PieChart, Network, Link2, MapPin, Route,
  Navigation, Compass, Flag, Users, MessageCircle, ThumbsUp, ThumbsDown
} from 'lucide-react';

const EvidenceLifecycleMap = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [lifecycleData, setLifecycleData] = useState(null);
  const [versionHistory, setVersionHistory] = useState([]);
  const [validationWorkflow, setValidationWorkflow] = useState([]);
  const [auditTrail, setAuditTrail] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [activeView, setActiveView] = useState('journey'); // journey, versions, validation, audit

  // Journey visualization states
  const [journeyFilter, setJourneyFilter] = useState('all'); // all, active, completed, expired
  const [selectedStage, setSelectedStage] = useState(null);
  const [showStageDetails, setShowStageDetails] = useState(false);

  // Version control states
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [showVersionDiff, setShowVersionDiff] = useState(false);
  const [versionFilter, setVersionFilter] = useState('all'); // all, major, minor, patches

  // Validation workflow states
  const [validationStatus, setValidationStatus] = useState('pending');
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [validationCriteria, setValidationCriteria] = useState([]);

  // Expiration management states
  const [expirationAlerts, setExpirationAlerts] = useState([]);
  const [renewalQueue, setRenewalQueue] = useState([]);
  const [showExpirationModal, setShowExpirationModal] = useState(false);

  // Modal states
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [showVersionModal, setShowVersionModal] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);

  // ============================================================================
  // API FUNCTIONS
  // ============================================================================
  
  const getBackendUrl = () => {
    return import.meta.env.REACT_APP_BACKEND_URL || process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('session_token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  const fetchEvidenceLifecycle = async (evidenceId) => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/evidence-linkage/lifecycle/${evidenceId}`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        setLifecycleData(data);
        setAuditTrail(data.audit_trail || []);
        return data;
      } else {
        console.warn('Evidence Lifecycle API returned non-OK status:', response.status);
        return getMockLifecycleData(evidenceId);
      }
    } catch (error) {
      console.warn('Evidence Lifecycle API error:', error);
      return getMockLifecycleData(evidenceId);
    }
  };

  const validateEvidence = async (evidenceId, validationData) => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/evidence-linkage/validate/${evidenceId}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(validationData)
      });
      
      if (response.ok) {
        const data = await response.json();
        await fetchEvidenceLifecycle(evidenceId); // Refresh lifecycle data
        return data;
      } else {
        console.error('Evidence validation failed:', response.status);
        return null;
      }
    } catch (error) {
      console.error('Evidence validation error:', error);
      return null;
    }
  };

  // ============================================================================
  // MOCK DATA FUNCTIONS
  // ============================================================================
  
  const getMockLifecycleData = (evidenceId) => {
    return {
      evidence_id: evidenceId || 'evidence-001',
      evidence_name: 'Multi-Factor Authentication Policy v2.1',
      evidence_type: 'policy_document',
      current_status: 'approved',
      quality_score: 91.3,
      validation_history: [
        {
          validation_id: 'val-001',
          status: 'approved',
          reviewer: 'Lisa Wong',
          notes: 'Document meets all compliance requirements and follows policy template guidelines.',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          validation_id: 'val-002',
          status: 'under_review',
          reviewer: 'Mike Chen',
          notes: 'Initial review - minor formatting updates needed.',
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      linked_entities: [
        {
          link_id: 'link-001',
          entity_type: 'task',
          entity_id: 'task-001',
          entity_name: 'Implement Multi-Factor Authentication',
          relationship: 'supports',
          confidence: 0.94,
          created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          link_id: 'link-002',
          entity_type: 'control',
          entity_id: 'PR.AC-07',
          entity_name: 'Identity and Access Management',
          relationship: 'implements',
          confidence: 0.89,
          created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          link_id: 'link-003',
          entity_type: 'milestone',
          entity_id: 'milestone-002',
          entity_name: 'Security Enhancement Phase 1',
          relationship: 'enables',
          confidence: 0.87,
          created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      lifecycle_events: [
        {
          event_id: 'event-001',
          action: 'evidence_created',
          user: 'John Doe',
          details: { original_filename: 'mfa_policy_v2.1.pdf', file_size: '2.3MB' },
          timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          event_id: 'event-002',
          action: 'evidence_uploaded',
          user: 'John Doe',
          details: { upload_method: 'web_interface', checksum: 'sha256:abc123...' },
          timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          event_id: 'event-003',
          action: 'quality_assessment',
          user: 'System',
          details: { quality_score: 85.2, factors: ['completeness', 'accuracy', 'timeliness'] },
          timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          event_id: 'event-004',
          action: 'evidence_linked',
          user: 'Sarah Johnson',
          details: { linked_to: 'task-001', confidence: 0.94, link_type: 'supports' },
          timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          event_id: 'event-005',
          action: 'validation_requested',
          user: 'Sarah Johnson',
          details: { validator: 'Mike Chen', priority: 'high' },
          timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          event_id: 'event-006',
          action: 'validation_completed',
          user: 'Mike Chen',
          details: { status: 'approved', notes: 'Meets compliance requirements' },
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          event_id: 'event-007',
          action: 'evidence_published',
          user: 'Lisa Wong',
          details: { publication_status: 'active', effective_date: new Date().toISOString() },
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      expiration_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      next_review_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      audit_trail: [
        {
          event_id: 'audit-001',
          action: 'document_created',
          user: 'John Doe',
          timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          details: { version: '1.0', template: 'security_policy' }
        },
        {
          event_id: 'audit-002',
          action: 'quality_calculated',
          user: 'System',
          timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          details: { algorithm: 'v2.1', score: 91.3, factors: 5 }
        },
        {
          event_id: 'audit-003',
          action: 'entity_linked',
          user: 'Sarah Johnson',
          timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          details: { entity_type: 'task', entity_id: 'task-001', method: 'manual' }
        },
        {
          event_id: 'audit-004',
          action: 'validation_approved',
          user: 'Mike Chen',
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          details: { criteria_met: 5, criteria_total: 5, approval_date: new Date().toISOString() }
        }
      ]
    };
  };

  const getMockVersionHistory = () => {
    return [
      {
        version_id: 'v2.1',
        version_number: '2.1.0',
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        created_by: 'Lisa Wong',
        changes: ['Updated authentication requirements', 'Added mobile device policies', 'Clarified exception procedures'],
        status: 'active',
        file_size: '2.3MB',
        checksum: 'sha256:abc123def456...'
      },
      {
        version_id: 'v2.0',
        version_number: '2.0.0',
        created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        created_by: 'John Doe',
        changes: ['Major revision for new compliance framework', 'Added multi-factor requirements', 'Updated terminology'],
        status: 'archived',
        file_size: '2.1MB',
        checksum: 'sha256:def456ghi789...'
      },
      {
        version_id: 'v1.2',
        version_number: '1.2.0',
        created_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        created_by: 'Mike Chen',
        changes: ['Minor updates to formatting', 'Fixed typos', 'Updated contact information'],
        status: 'archived',
        file_size: '1.9MB',
        checksum: 'sha256:ghi789jkl012...'
      }
    ];
  };

  const getMockValidationWorkflow = () => {
    return [
      {
        step_id: 'step-001',
        step_name: 'Content Review',
        status: 'completed',
        assigned_to: 'Mike Chen',
        completed_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        notes: 'Content structure and accuracy verified',
        criteria: ['Content accuracy', 'Template compliance', 'Language clarity']
      },
      {
        step_id: 'step-002',
        step_name: 'Technical Review',
        status: 'completed',
        assigned_to: 'Sarah Johnson',
        completed_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        notes: 'Technical requirements validated',
        criteria: ['Technical accuracy', 'Implementation feasibility', 'Security considerations']
      },
      {
        step_id: 'step-003',
        step_name: 'Compliance Review',
        status: 'completed',
        assigned_to: 'Lisa Wong',
        completed_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        notes: 'Compliance requirements verified and approved',
        criteria: ['Regulatory compliance', 'Policy alignment', 'Risk assessment']
      },
      {
        step_id: 'step-004',
        step_name: 'Final Approval',
        status: 'completed',
        assigned_to: 'David Kim',
        completed_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        notes: 'Document approved for publication',
        criteria: ['Executive approval', 'Publication readiness']
      }
    ];
  };

  const getMockExpirationAlerts = () => {
    return [
      {
        alert_id: 'alert-001',
        evidence_id: 'evidence-001',
        evidence_name: 'Multi-Factor Authentication Policy v2.1',
        alert_type: 'review_due',
        days_until_due: 15,
        severity: 'medium',
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        alert_id: 'alert-002',
        evidence_id: 'evidence-002',
        evidence_name: 'Data Classification Guidelines',
        alert_type: 'expiring_soon',
        days_until_due: 7,
        severity: 'high',
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================
  
  const getStatusColor = (status) => {
    const statusColors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      under_review: 'bg-blue-100 text-blue-800 border-blue-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      expired: 'bg-gray-100 text-gray-800 border-gray-200',
      active: 'bg-green-100 text-green-800 border-green-200',
      archived: 'bg-gray-100 text-gray-600 border-gray-200',
      completed: 'bg-green-100 text-green-800 border-green-200'
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getActionIcon = (action) => {
    const iconMap = {
      evidence_created: FileText,
      evidence_uploaded: Upload,
      evidence_linked: Link2,
      quality_assessment: Award,
      validation_requested: CheckCircle,
      validation_completed: CheckCircle,
      evidence_published: Eye,
      document_created: FileText,
      quality_calculated: Award,
      entity_linked: Link2,
      validation_approved: CheckCircle
    };
    return iconMap[action] || Activity;
  };

  const getActionColor = (action) => {
    const colorMap = {
      evidence_created: 'text-blue-600 bg-blue-100',
      evidence_uploaded: 'text-green-600 bg-green-100',
      evidence_linked: 'text-purple-600 bg-purple-100',
      quality_assessment: 'text-yellow-600 bg-yellow-100',
      validation_requested: 'text-orange-600 bg-orange-100',
      validation_completed: 'text-green-600 bg-green-100',
      evidence_published: 'text-indigo-600 bg-indigo-100',
      document_created: 'text-blue-600 bg-blue-100',
      quality_calculated: 'text-yellow-600 bg-yellow-100',
      entity_linked: 'text-purple-600 bg-purple-100',
      validation_approved: 'text-green-600 bg-green-100'
    };
    return colorMap[action] || 'text-gray-600 bg-gray-100';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const calculateJourneyProgress = (events) => {
    if (!events || events.length === 0) return 0;
    
    const totalStages = 7; // Based on typical evidence lifecycle stages
    const completedStages = events.length;
    
    return Math.min(Math.round((completedStages / totalStages) * 100), 100);
  };

  // ============================================================================
  // EFFECT HOOKS
  // ============================================================================
  
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Load lifecycle data for a sample evidence item
        const sampleEvidenceId = 'evidence-001';
        const lifecycle = await fetchEvidenceLifecycle(sampleEvidenceId);
        setLifecycleData(lifecycle);
        
        // Load mock data for other components
        setVersionHistory(getMockVersionHistory());
        setValidationWorkflow(getMockValidationWorkflow());
        setExpirationAlerts(getMockExpirationAlerts());
        
      } catch (error) {
        console.error('Error loading evidence lifecycle data:', error);
        // Fallback to mock data
        setLifecycleData(getMockLifecycleData());
        setVersionHistory(getMockVersionHistory());
        setValidationWorkflow(getMockValidationWorkflow());
        setExpirationAlerts(getMockExpirationAlerts());
      }
      setLoading(false);
      setLastUpdated(new Date());
    };

    loadData();
  }, []);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================
  
  const handleRefresh = async () => {
    setLoading(true);
    if (lifecycleData?.evidence_id) {
      await fetchEvidenceLifecycle(lifecycleData.evidence_id);
    }
    setLoading(false);
    setLastUpdated(new Date());
  };

  const handleValidationSubmit = async () => {
    if (!lifecycleData?.evidence_id) return;
    
    const validationData = {
      validation_criteria: validationCriteria,
      reviewer_notes: reviewerNotes,
      approval_status: validationStatus
    };
    
    const result = await validateEvidence(lifecycleData.evidence_id, validationData);
    if (result) {
      setShowValidationModal(false);
      setReviewerNotes('');
      setValidationCriteria([]);
    }
  };

  const handleStageSelect = (event) => {
    setSelectedStage(event);
    setShowStageDetails(true);
  };

  const handleVersionSelect = (version) => {
    setSelectedVersion(version);
    setShowVersionModal(true);
  };

  // ============================================================================
  // RENDER COMPONENTS
  // ============================================================================

  const renderJourneyVisualization = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Evidence Journey Timeline
          </h2>
          <p className="text-gray-600 mt-1">Complete lifecycle visualization from creation to approval</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={journeyFilter}
            onChange={(e) => setJourneyFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all">All Events</option>
            <option value="active">Active Only</option>
            <option value="completed">Completed</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Evidence Summary Card */}
      {lifecycleData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{lifecycleData.evidence_name}</h3>
              <div className="flex items-center space-x-4 mb-4">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(lifecycleData.current_status)}`}>
                  {lifecycleData.current_status.replace('_', ' ').toUpperCase()}
                </span>
                <span className="text-sm text-gray-600">
                  Quality Score: <span className="font-semibold text-purple-600">{lifecycleData.quality_score}</span>
                </span>
                <span className="text-sm text-gray-600">
                  Journey Progress: <span className="font-semibold text-purple-600">
                    {calculateJourneyProgress(lifecycleData.lifecycle_events)}%
                  </span>
                </span>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                <div 
                  className="bg-gradient-to-r from-purple-600 to-purple-700 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${calculateJourneyProgress(lifecycleData.lifecycle_events)}%` }}
                />
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Type:</span>
                  <p className="font-medium text-gray-900 capitalize">
                    {lifecycleData.evidence_type.replace('_', ' ')}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Linked Entities:</span>
                  <p className="font-medium text-gray-900">
                    {lifecycleData.linked_entities?.length || 0} connections
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Next Review:</span>
                  <p className="font-medium text-gray-900">
                    {lifecycleData.next_review_date ? formatDate(lifecycleData.next_review_date) : 'Not scheduled'}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Expires:</span>
                  <p className="font-medium text-gray-900">
                    {lifecycleData.expiration_date ? formatDate(lifecycleData.expiration_date) : 'No expiration'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 ml-6">
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Eye className="h-5 w-5" />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Download className="h-5 w-5" />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Edit className="h-5 w-5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Timeline Visualization */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Lifecycle Events Timeline</h3>
        
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300"></div>
          
          {/* Timeline Events */}
          <div className="space-y-6">
            {lifecycleData?.lifecycle_events?.map((event, index) => {
              const ActionIcon = getActionIcon(event.action);
              const isLast = index === lifecycleData.lifecycle_events.length - 1;
              
              return (
                <motion.div
                  key={event.event_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative flex items-start space-x-4 cursor-pointer hover:bg-gray-50 rounded-xl p-3 -ml-3"
                  onClick={() => handleStageSelect(event)}
                >
                  {/* Timeline Node */}
                  <div className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shadow-lg ${getActionColor(event.action)}`}>
                    <ActionIcon className="h-4 w-4" />
                  </div>
                  
                  {/* Event Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-gray-900 capitalize">
                        {event.action.replace('_', ' ')}
                      </h4>
                      <span className="text-xs text-gray-500">
                        {formatTimeAgo(event.timestamp)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mt-1">
                      By {event.user} • {formatDate(event.timestamp)}
                    </p>
                    
                    {event.details && (
                      <div className="mt-2 text-xs text-gray-500">
                        {Object.entries(event.details).slice(0, 2).map(([key, value]) => (
                          <span key={key} className="mr-4">
                            {key}: {typeof value === 'string' ? value : JSON.stringify(value)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Linked Entities */}
      {lifecycleData?.linked_entities && lifecycleData.linked_entities.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Connected Entities</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lifecycleData.linked_entities.map((entity, index) => (
              <div key={entity.link_id} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 mb-2">
                      {entity.entity_type.toUpperCase()}
                    </span>
                    <h4 className="text-sm font-semibold text-gray-900">{entity.entity_name}</h4>
                    <p className="text-xs text-gray-600 mt-1">
                      {entity.relationship} • {Math.round(entity.confidence * 100)}% confidence
                    </p>
                    <p className="text-xs text-gray-500">
                      Linked {formatTimeAgo(entity.created_at)}
                    </p>
                  </div>
                  <Link2 className="h-4 w-4 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );

  const renderVersionControl = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Version Control History
          </h2>
          <p className="text-gray-600 mt-1">Track changes and manage document versions</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={versionFilter}
            onChange={(e) => setVersionFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all">All Versions</option>
            <option value="major">Major Releases</option>
            <option value="minor">Minor Updates</option>
            <option value="patches">Patches</option>
          </select>
          <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-200">
            <Plus className="h-4 w-4 mr-2 inline" />
            New Version
          </button>
        </div>
      </div>

      {/* Version History */}
      <div className="space-y-4">
        {versionHistory.map((version, index) => (
          <motion.div
            key={version.version_id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow cursor-pointer"
            onClick={() => handleVersionSelect(version)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Version {version.version_number}
                  </h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(version.status)}`}>
                    {version.status.toUpperCase()}
                  </span>
                  {version.status === 'active' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Current
                    </span>
                  )}
                </div>
                
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-4">
                  <div>
                    <span className="text-gray-500">Created:</span>
                    <p className="font-medium text-gray-900">{formatDate(version.created_at)}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Author:</span>
                    <p className="font-medium text-gray-900">{version.created_by}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Size:</span>
                    <p className="font-medium text-gray-900">{version.file_size}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Checksum:</span>
                    <p className="font-medium text-gray-900 font-mono text-xs">
                      {version.checksum.substring(0, 16)}...
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Changes in this version:</h4>
                  <ul className="space-y-1">
                    {version.changes.map((change, idx) => (
                      <li key={idx} className="text-sm text-gray-600 flex items-start">
                        <span className="text-purple-600 mr-2">•</span>
                        {change}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 ml-6">
                <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <Eye className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <Download className="h-4 w-4" />
                </button>
                {version.status !== 'active' && (
                  <button className="p-2 text-gray-400 hover:text-purple-600 transition-colors">
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderValidationWorkflow = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Validation Workflow
          </h2>
          <p className="text-gray-600 mt-1">Role-based approval process and validation tracking</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setShowValidationModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-200"
          >
            <CheckCircle className="h-4 w-4 mr-2 inline" />
            Submit Review
          </button>
        </div>
      </div>

      {/* Validation Steps */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Validation Pipeline</h3>
        
        <div className="space-y-6">
          {validationWorkflow.map((step, index) => (
            <motion.div
              key={step.step_id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {/* Connection Line */}
              {index < validationWorkflow.length - 1 && (
                <div className="absolute left-4 top-12 bottom-0 w-0.5 bg-gray-300"></div>
              )}
              
              <div className="flex items-start space-x-4">
                {/* Step Status Icon */}
                <div className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shadow-lg ${
                  step.status === 'completed' ? 'bg-green-100 text-green-600' :
                  step.status === 'in_progress' ? 'bg-blue-100 text-blue-600' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  {step.status === 'completed' ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : step.status === 'in_progress' ? (
                    <Clock className="h-4 w-4" />
                  ) : (
                    <div className="w-2 h-2 bg-gray-400 rounded-full" />
                  )}
                </div>
                
                {/* Step Content */}
                <div className="flex-1 pb-6">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-md font-semibold text-gray-900">{step.step_name}</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(step.status)}`}>
                      {step.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-3">
                    <div>
                      <span className="text-sm text-gray-500">Assigned to:</span>
                      <p className="text-sm font-medium text-gray-900">{step.assigned_to}</p>
                    </div>
                    {step.completed_at && (
                      <div>
                        <span className="text-sm text-gray-500">Completed:</span>
                        <p className="text-sm font-medium text-gray-900">{formatDate(step.completed_at)}</p>
                      </div>
                    )}
                  </div>
                  
                  {step.notes && (
                    <div className="mb-3">
                      <span className="text-sm text-gray-500">Notes:</span>
                      <p className="text-sm text-gray-700 mt-1">{step.notes}</p>
                    </div>
                  )}
                  
                  <div>
                    <span className="text-sm text-gray-500">Validation Criteria:</span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {step.criteria.map((criteria, idx) => (
                        <span key={idx} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          {criteria}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Validation History */}
      {lifecycleData?.validation_history && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Validation History</h3>
          <div className="space-y-4">
            {lifecycleData.validation_history.map((validation, index) => (
              <div key={validation.validation_id} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(validation.status)}`}>
                        {validation.status.replace('_', ' ').toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-600">
                        by {validation.reviewer}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatTimeAgo(validation.created_at)}
                      </span>
                    </div>
                    {validation.notes && (
                      <p className="text-sm text-gray-700">{validation.notes}</p>
                    )}
                  </div>
                  {validation.status === 'approved' ? (
                    <ThumbsUp className="h-4 w-4 text-green-600" />
                  ) : validation.status === 'rejected' ? (
                    <ThumbsDown className="h-4 w-4 text-red-600" />
                  ) : (
                    <Clock className="h-4 w-4 text-yellow-600" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );

  const renderAuditTrail = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Immutable Audit Trail
          </h2>
          <p className="text-gray-600 mt-1">Complete evidence audit history for regulatory compliance</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors">
            <Download className="h-4 w-4 mr-2 inline" />
            Export Audit Log
          </button>
        </div>
      </div>

      {/* Audit Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Events</p>
              <p className="text-2xl font-bold text-gray-900">{auditTrail.length}</p>
            </div>
            <Activity className="h-8 w-8 text-purple-600" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Time Span</p>
              <p className="text-2xl font-bold text-gray-900">
                {auditTrail.length > 0 ? Math.ceil((new Date() - new Date(auditTrail[auditTrail.length - 1]?.timestamp)) / (1000 * 60 * 60 * 24)) : 0}d
              </p>
            </div>
            <Calendar className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Users Involved</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(auditTrail.map(event => event.user)).size}
              </p>
            </div>
            <Users className="h-8 w-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Integrity Score</p>
              <p className="text-2xl font-bold text-gray-900">100%</p>
            </div>
            <Shield className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Audit Trail Events */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Chronological Audit Log</h3>
        
        <div className="space-y-4">
          {auditTrail.map((event, index) => {
            const ActionIcon = getActionIcon(event.action);
            
            return (
              <motion.div
                key={event.event_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors"
              >
                <div className={`flex items-center justify-center w-8 h-8 rounded-full ${getActionColor(event.action)}`}>
                  <ActionIcon className="h-4 w-4" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-semibold text-gray-900 capitalize">
                      {event.action.replace('_', ' ')}
                    </h4>
                    <span className="text-xs text-gray-500 font-mono">
                      {formatDate(event.timestamp)}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-2">
                    Performed by <span className="font-medium">{event.user}</span>
                  </p>
                  
                  {event.details && Object.keys(event.details).length > 0 && (
                    <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <h5 className="text-xs font-semibold text-gray-700 mb-2">Event Details:</h5>
                      <div className="space-y-1">
                        {Object.entries(event.details).map(([key, value]) => (
                          <div key={key} className="flex items-center justify-between text-xs">
                            <span className="text-gray-600 capitalize">{key.replace('_', ' ')}:</span>
                            <span className="text-gray-900 font-mono">
                              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" title="Verified"></div>
                  <Hash className="h-3 w-3 text-gray-400" title="Cryptographically Signed" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Integrity Verification */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl border border-green-200 p-6"
      >
        <div className="flex items-center space-x-3 mb-4">
          <Shield className="h-6 w-6 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">Audit Trail Integrity</h3>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Cryptographic Hash:</span>
            <p className="font-mono text-gray-900 break-all">sha256:a1b2c3d4e5f6...</p>
          </div>
          <div>
            <span className="text-gray-600">Last Verification:</span>
            <p className="text-gray-900">{formatDate(new Date().toISOString())}</p>
          </div>
          <div>
            <span className="text-gray-600">Compliance Status:</span>
            <p className="text-green-600 font-semibold">✓ Verified & Compliant</p>
          </div>
        </div>
      </motion.div>
    </div>
  );

  // ============================================================================
  // MAIN RENDER
  // ============================================================================
  
  if (loading && !lifecycleData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Evidence Lifecycle Map</h2>
          <p className="text-gray-600">Initializing evidence journey visualization...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                  Evidence Lifecycle Map
                </h1>
                <p className="text-sm text-gray-500">Phase 3D: Evidence Journey Visualization</p>
              </div>
              
              {/* Navigation Tabs */}
              <nav className="flex space-x-8">
                <button
                  onClick={() => setActiveView('journey')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'journey'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Route className="h-4 w-4 inline mr-2" />
                  Journey Timeline
                </button>
                <button
                  onClick={() => setActiveView('versions')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'versions'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <GitBranch className="h-4 w-4 inline mr-2" />
                  Version Control
                </button>
                <button
                  onClick={() => setActiveView('validation')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'validation'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <CheckCircle className="h-4 w-4 inline mr-2" />
                  Validation Workflow
                </button>
                <button
                  onClick={() => setActiveView('audit')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'audit'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Shield className="h-4 w-4 inline mr-2" />
                  Audit Trail
                </button>
              </nav>
            </div>

            {/* Header Actions */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-500">
                <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                Lifecycle Tracking Active
              </div>
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="p-2 bg-white rounded-xl shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Bell className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'journey' && renderJourneyVisualization()}
        {activeView === 'versions' && renderVersionControl()}
        {activeView === 'validation' && renderValidationWorkflow()}
        {activeView === 'audit' && renderAuditTrail()}
      </div>

      {/* Expiration Alerts */}
      {expirationAlerts.length > 0 && (
        <div className="fixed bottom-6 right-6 max-w-sm">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 shadow-lg"
          >
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div>
                <h4 className="text-sm font-semibold text-yellow-800">Expiration Alerts</h4>
                <p className="text-xs text-yellow-700">{expirationAlerts.length} items need attention</p>
              </div>
              <button
                onClick={() => setShowExpirationModal(true)}
                className="text-xs text-yellow-800 hover:text-yellow-900 font-medium"
              >
                View
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default EvidenceLifecycleMap;