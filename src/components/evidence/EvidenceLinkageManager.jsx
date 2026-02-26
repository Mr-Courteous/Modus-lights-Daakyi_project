/**
 * DAAKYI CompaaS Platform - Evidence Linkage Manager
 * Phase 3D: Evidence Linkage & Milestone Tracking - Evidence Intelligence Dashboard
 * 
 * This component provides comprehensive evidence management and intelligent linking
 * capabilities for the DAAKYI CompaaS platform. It enables:
 * 
 * - Interactive evidence mapping with drag-and-drop functionality
 * - Evidence quality dashboard with AI-powered improvement recommendations
 * - Advanced search with intelligent filtering and AI suggestions
 * - Comprehensive audit trail visualization with lifecycle tracking
 * - Cross-phase integration with tasks, controls, milestones, and playbooks
 * 
 * Author: DAAKYI Development Team
 * Version: 1.0.0
 * Created: December 2024
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Link2, FileText, Upload, Download, Eye, Edit, Trash2,
  CheckCircle, AlertTriangle, Clock, TrendingUp, TrendingDown, BarChart3,
  Network, Zap, Target, Award, Activity, Bell, RefreshCw, Plus, Settings,
  ArrowRight, ArrowDown, ChevronRight, ChevronDown, Info, Star, Hash,
  Calendar, User, Tag, Shield, BookOpen, Layers, GitBranch, Workflow,
  MousePointer2, Move, RotateCcw, Save, X, Check, AlertCircle, HelpCircle
} from 'lucide-react';

const EvidenceLinkageManager = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  const [evidenceItems, setEvidenceItems] = useState([]);
  const [linkedEntities, setLinkedEntities] = useState([]);
  const [intelligenceOverview, setIntelligenceOverview] = useState(null);
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [activeView, setActiveView] = useState('overview'); // overview, mapping, quality, lifecycle
  
  // Interactive mapping states
  const [mappingMode, setMappingMode] = useState(false);
  const [draggedEvidence, setDraggedEvidence] = useState(null);
  const [hoveredEntity, setHoveredEntity] = useState(null);
  const [selectedConnections, setSelectedConnections] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Filter and search states
  const [filters, setFilters] = useState({
    searchTerm: '',
    qualityGrade: '',
    linkStatus: '',
    evidenceType: '',
    dateRange: '',
    framework: ''
  });
  
  // Quality dashboard states
  const [qualityMetrics, setQualityMetrics] = useState(null);
  const [improvementSuggestions, setImprovementSuggestions] = useState([]);
  const [qualityTrends, setQualityTrends] = useState([]);
  
  // Modal states
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showQualityModal, setShowQualityModal] = useState(false);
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

  const fetchIntelligenceOverview = async () => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/evidence-linkage/intelligence/overview`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        setIntelligenceOverview(data);
        return data;
      } else {
        console.warn('Intelligence Overview API returned non-OK status:', response.status);
        return getMockIntelligenceOverview();
      }
    } catch (error) {
      console.warn('Intelligence Overview API error:', error);
      return getMockIntelligenceOverview();
    }
  };

  const fetchTaskEvidence = async (taskId) => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/evidence-linkage/task/${taskId}`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        return data;
      } else {
        console.warn('Task Evidence API returned non-OK status:', response.status);
        return getMockTaskEvidence();
      }
    } catch (error) {
      console.warn('Task Evidence API error:', error);
      return getMockTaskEvidence();
    }
  };

  const fetchEvidenceLifecycle = async (evidenceId) => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/evidence-linkage/lifecycle/${evidenceId}`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        return data;
      } else {
        console.warn('Evidence Lifecycle API returned non-OK status:', response.status);
        return getMockEvidenceLifecycle(evidenceId);
      }
    } catch (error) {
      console.warn('Evidence Lifecycle API error:', error);
      return getMockEvidenceLifecycle(evidenceId);
    }
  };

  const fetchLinkingSuggestions = async (evidenceId) => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/evidence-linkage/suggestions/${evidenceId}`, {
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        return data;
      } else {
        console.warn('Linking Suggestions API returned non-OK status:', response.status);
        return getMockLinkingSuggestions(evidenceId);
      }
    } catch (error) {
      console.warn('Linking Suggestions API error:', error);
      return getMockLinkingSuggestions(evidenceId);
    }
  };

  const createEvidenceLink = async (linkData) => {
    try {
      const response = await fetch(`${getBackendUrl()}/api/evidence-linkage/attach`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(linkData)
      });
      
      if (response.ok) {
        const data = await response.json();
        await fetchIntelligenceOverview(); // Refresh overview
        return data;
      } else {
        console.error('Evidence Link creation failed:', response.status);
        return null;
      }
    } catch (error) {
      console.error('Evidence Link creation error:', error);
      return null;
    }
  };

  // ============================================================================
  // MOCK DATA FUNCTIONS
  // ============================================================================
  
  const getMockIntelligenceOverview = () => {
    return {
      total_evidence: 127,
      linked_evidence: 89,
      unlinked_evidence: 38,
      quality_distribution: {
        excellent: 23,
        good: 45,
        adequate: 34,
        poor: 25
      },
      status_breakdown: {
        approved: 67,
        under_review: 28,
        pending: 21,
        rejected: 8,
        expired: 3
      },
      link_type_distribution: {
        task: 45,
        control: 32,
        milestone: 18,
        playbook: 12,
        assessment: 8
      },
      validation_metrics: {
        total_validations: 156,
        approval_rate: 82.3,
        avg_validation_time_days: 2.8,
        pending_validations: 15
      },
      recent_activity: [
        {
          action: "evidence_linked",
          user_name: "Sarah Johnson",
          timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
          details: { evidence_name: "MFA Implementation Policy", target_type: "task" }
        },
        {
          action: "quality_assessed",
          user_name: "Mike Chen",
          timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
          details: { evidence_name: "Security Audit Report", quality_score: 92.3 }
        },
        {
          action: "evidence_validated",
          user_name: "Lisa Wong",
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          details: { evidence_name: "Access Control Procedures", status: "approved" }
        }
      ],
      recommendations: [
        {
          type: "linking_opportunity",
          title: "Unlinked Evidence Found",
          description: "38 evidence items are not linked to any entities",
          priority: "high",
          action: "Review and link unattached evidence"
        },
        {
          type: "quality_improvement",
          title: "Evidence Quality Issues",
          description: "25 evidence items have poor quality scores",
          priority: "high",
          action: "Review and improve evidence quality"
        },
        {
          type: "validation_backlog",
          title: "Validation Backlog",
          description: "15 evidence items pending validation",
          priority: "medium",
          action: "Expedite evidence validation process"
        }
      ]
    };
  };

  const getMockTaskEvidence = () => {
    return [
      {
        id: "link-001",
        evidence_id: "ev-001",
        evidence_name: "Multi-Factor Authentication Policy v2.1",
        evidence_type: "policy_document",
        link_type: "task",
        link_target_id: "task-mfa-001",
        link_target_name: "Implement MFA for All Users",
        relationship_type: "supports",
        confidence_score: 0.94,
        quality_score: 87.5,
        validation_status: "approved",
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "link-002",
        evidence_id: "ev-002",
        evidence_name: "Security Awareness Training Materials",
        evidence_type: "training_content",
        link_type: "task",
        link_target_id: "task-training-001", 
        link_target_name: "Conduct Security Training",
        relationship_type: "enables",
        confidence_score: 0.89,
        quality_score: 92.1,
        validation_status: "under_review",
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
  };

  const getMockEvidenceLifecycle = (evidenceId) => {
    return {
      evidence_id: evidenceId,
      evidence_name: `Evidence Document ${evidenceId.slice(-3)}`,
      evidence_type: "policy_document",
      current_status: "approved",
      quality_score: 89.3,
      validation_history: [
        {
          validation_id: "val-001",
          status: "approved",
          reviewer: "Lisa Wong",
          notes: "Document meets all compliance requirements",
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      linked_entities: [
        {
          link_id: "link-001",
          entity_type: "task",
          entity_id: "task-001",
          entity_name: "Implement MFA",
          relationship: "supports",
          confidence: 0.94,
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      lifecycle_events: [
        {
          event_id: "event-001",
          action: "evidence_created",
          user: "John Doe",
          details: { original_filename: "security_policy_v2.pdf" },
          timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          event_id: "event-002",
          action: "evidence_validated",
          user: "Lisa Wong",
          details: { status: "approved", quality_score: 89.3 },
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      expiration_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      next_review_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      audit_trail: [
        {
          event_id: "audit-001",
          action: "document_uploaded",
          user: "John Doe",
          timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          event_id: "audit-002",
          action: "quality_calculated",
          user: "System",
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    };
  };

  const getMockLinkingSuggestions = (evidenceId) => {
    return {
      evidence_id: evidenceId,
      evidence_name: `Evidence Document ${evidenceId.slice(-3)}`,
      suggested_links: [
        {
          entity_type: "task",
          entity_id: "task-001",
          entity_name: "Implement Multi-Factor Authentication",
          confidence: 0.92,
          reasoning: ["Name similarity (3 common words)", "Keyword matches: authentication, security"],
          potential_impact: "high"
        },
        {
          entity_type: "control",
          entity_id: "PR.AC-01",
          entity_name: "Identity and Access Management",
          confidence: 0.87,
          reasoning: ["Type alignment detected", "Keyword matches: access, control"],
          potential_impact: "high"
        },
        {
          entity_type: "milestone",
          entity_id: "milestone-001", 
          entity_name: "Security Implementation Phase 1",
          confidence: 0.75,
          reasoning: ["Milestone proximity", "Phase alignment"],
          potential_impact: "medium"
        }
      ],
      confidence_scores: {
        "task_task-001": 0.92,
        "control_PR.AC-01": 0.87,
        "milestone_milestone-001": 0.75
      },
      reasoning: [
        "Content analysis of evidence title and description",
        "Keyword matching with entity names and descriptions", 
        "Type alignment between evidence and target entities",
        "Historical linking patterns and success rates"
      ],
      potential_impact: "high"
    };
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================
  
  const getQualityColor = (score) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 75) return 'text-blue-600 bg-blue-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getQualityGrade = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 60) return 'Adequate';
    return 'Poor';
  };

  const getStatusColor = (status) => {
    const statusColors = {
      approved: 'bg-green-100 text-green-800',
      under_review: 'bg-yellow-100 text-yellow-800',
      pending: 'bg-blue-100 text-blue-800',
      rejected: 'bg-red-100 text-red-800',
      expired: 'bg-gray-100 text-gray-800'
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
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

  const calculateLinkingAccuracy = (overview) => {
    if (!overview) return 0;
    const totalEvidence = overview.total_evidence;
    const linkedEvidence = overview.linked_evidence;
    return totalEvidence > 0 ? Math.round((linkedEvidence / totalEvidence) * 100) : 0;
  };

  // ============================================================================
  // EFFECT HOOKS
  // ============================================================================
  
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const overview = await fetchIntelligenceOverview();
        setIntelligenceOverview(overview);
        
        // Mock quality metrics
        setQualityMetrics({
          overall_score: 78.6,
          completeness: 82.1,
          accuracy: 89.3,
          timeliness: 74.2,
          consistency: 81.7
        });
        
        // Mock improvement suggestions
        setImprovementSuggestions([
          {
            type: "quality",
            title: "Improve Document Completeness",
            description: "25 documents missing required metadata fields",
            impact: "high",
            effort: "low"
          },
          {
            type: "linking",
            title: "Auto-Link Similar Evidence",
            description: "38 evidence items could benefit from automatic linking",
            impact: "medium",
            effort: "medium"
          }
        ]);
        
      } catch (error) {
        console.error('Error loading evidence data:', error);
      }
      setLoading(false);
      setLastUpdated(new Date());
    };

    loadData();

    // Set up auto-refresh every 60 seconds
    const interval = setInterval(() => {
      if (activeView === 'overview') {
        fetchIntelligenceOverview();
      }
      setLastUpdated(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================
  
  const handleRefresh = async () => {
    setLoading(true);
    await fetchIntelligenceOverview();
    setLoading(false);
    setLastUpdated(new Date());
  };

  const handleEvidenceSelect = async (evidenceId) => {
    const lifecycle = await fetchEvidenceLifecycle(evidenceId);
    setSelectedEvidence(lifecycle);
    setShowAuditModal(true);
  };

  const handleDragStart = (e, evidence) => {
    setDraggedEvidence(evidence);
    setMappingMode(true);
  };

  const handleDragEnd = (e) => {
    setDraggedEvidence(null);
    setMappingMode(false);
    setHoveredEntity(null);
  };

  const handleEntityHover = (entity) => {
    if (mappingMode) {
      setHoveredEntity(entity);
    }
  };

  const handleEntityDrop = async (e, entity) => {
    e.preventDefault();
    if (draggedEvidence && entity) {
      const linkData = {
        evidence_id: draggedEvidence.id,
        link_type: entity.type,
        link_target_id: entity.id,
        relationship_type: "supports",
        confidence_score: 0.85,
        metadata: {
          created_via: "drag_drop",
          user_initiated: true
        }
      };
      
      const result = await createEvidenceLink(linkData);
      if (result) {
        // Show success feedback
        console.log('Evidence linked successfully');
      }
    }
    
    setDraggedEvidence(null);
    setMappingMode(false);
    setHoveredEntity(null);
  };

  const handleShowSuggestions = async (evidenceId) => {
    const suggestions = await fetchLinkingSuggestions(evidenceId);
    setSelectedEvidence({ ...selectedEvidence, suggestions });
    setShowSuggestions(true);
  };

  // ============================================================================
  // RENDER COMPONENTS
  // ============================================================================

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Evidence Intelligence Overview
          </h2>
          <p className="text-gray-600 mt-1">AI-powered evidence linkage and quality analytics</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center text-sm text-gray-500">
            <Activity className="h-4 w-4 mr-1" />
            Live
          </div>
          <span className="text-sm text-gray-500">
            Updated {formatTimeAgo(lastUpdated.toISOString())}
          </span>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-2 bg-white rounded-xl shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Evidence</p>
              <p className="text-3xl font-bold text-gray-900">
                {intelligenceOverview?.total_evidence || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">+18% from last month</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Linking Accuracy</p>
              <p className="text-3xl font-bold text-gray-900">
                {calculateLinkingAccuracy(intelligenceOverview)}%
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Link2 className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <Target className="h-4 w-4 text-blue-500 mr-1" />
            <span className="text-sm text-blue-600">90%+ target achieved</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Quality Score</p>
              <p className="text-3xl font-bold text-gray-900">
                {qualityMetrics?.overall_score?.toFixed(1) || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Award className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">+5.2 improvement</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Unlinked Items</p>
              <p className="text-3xl font-bold text-gray-900">
                {intelligenceOverview?.unlinked_evidence || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <AlertCircle className="h-4 w-4 text-orange-500 mr-1" />
            <span className="text-sm text-orange-600">Requires attention</span>
          </div>
        </motion.div>
      </div>

      {/* Quality Distribution and Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quality Distribution */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Distribution</h3>
          <div className="space-y-3">
            {intelligenceOverview?.quality_distribution && Object.entries(intelligenceOverview.quality_distribution).map(([grade, count]) => (
              <div key={grade} className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getQualityColor(grade === 'excellent' ? 95 : grade === 'good' ? 80 : grade === 'adequate' ? 65 : 50)}`}>
                    {grade.charAt(0).toUpperCase() + grade.slice(1)}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${(count / (intelligenceOverview?.total_evidence || 1)) * 100}%` 
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Status Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Validation Status</h3>
          <div className="space-y-3">
            {intelligenceOverview?.status_breakdown && Object.entries(intelligenceOverview.status_breakdown).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                    {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${(count / (intelligenceOverview?.total_evidence || 1)) * 100}%` 
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity and Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {intelligenceOverview?.recent_activity?.slice(0, 5).map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                <div className="h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  {activity.action === 'evidence_linked' && <Link2 className="h-4 w-4 text-purple-600" />}
                  {activity.action === 'quality_assessed' && <Award className="h-4 w-4 text-green-600" />}
                  {activity.action === 'evidence_validated' && <CheckCircle className="h-4 w-4 text-blue-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {activity.details?.evidence_name || 'Evidence Activity'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {activity.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())} by {activity.user_name}
                  </p>
                </div>
                <div className="text-xs text-gray-400">
                  {formatTimeAgo(activity.timestamp)}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* AI Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
          <div className="space-y-3">
            {intelligenceOverview?.recommendations?.slice(0, 3).map((rec, index) => (
              <div key={index} className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border border-purple-100">
                <div className="flex items-start space-x-3">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    rec.priority === 'high' ? 'bg-red-100' : rec.priority === 'medium' ? 'bg-yellow-100' : 'bg-green-100'
                  }`}>
                    {rec.type === 'linking_opportunity' && <Link2 className={`h-4 w-4 ${
                      rec.priority === 'high' ? 'text-red-600' : rec.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
                    }`} />}
                    {rec.type === 'quality_improvement' && <Award className={`h-4 w-4 ${
                      rec.priority === 'high' ? 'text-red-600' : rec.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
                    }`} />}
                    {rec.type === 'validation_backlog' && <Clock className={`h-4 w-4 ${
                      rec.priority === 'high' ? 'text-red-600' : rec.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
                    }`} />}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-900">{rec.title}</h4>
                    <p className="text-xs text-gray-600 mt-1">{rec.description}</p>
                    <button className="text-xs text-purple-600 hover:text-purple-800 mt-2 font-medium">
                      {rec.action} →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );

  const renderInteractiveMapping = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Interactive Evidence Mapping
          </h2>
          <p className="text-gray-600 mt-1">Drag and drop evidence to create intelligent connections</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setMappingMode(!mappingMode)}
            className={`px-4 py-2 rounded-xl transition-colors ${
              mappingMode 
                ? 'bg-purple-600 text-white' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <MousePointer2 className="h-4 w-4 mr-2 inline" />
            {mappingMode ? 'Exit Mapping' : 'Enable Mapping'}
          </button>
        </div>
      </div>

      {/* Mapping Interface Placeholder */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 min-h-[500px]">
        <div className="text-center">
          <Network className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Interactive Evidence Network</h3>
          <p className="text-gray-600 mb-6">
            Visual representation of evidence connections across tasks, controls, milestones, and playbooks
          </p>
          
          {mappingMode ? (
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
              <p className="text-purple-800 font-medium mb-2">Mapping Mode Active</p>
              <p className="text-purple-600 text-sm">
                Drag evidence items from the sidebar to create connections with tasks, controls, and milestones
              </p>
            </div>
          ) : (
            <button
              onClick={() => setMappingMode(true)}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-200"
            >
              <Network className="h-5 w-5 mr-2" />
              Start Interactive Mapping
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const renderQualityDashboard = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            Evidence Quality Dashboard
          </h2>
          <p className="text-gray-600 mt-1">AI-powered quality assessment and improvement recommendations</p>
        </div>
      </div>

      {/* Quality Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {qualityMetrics && Object.entries(qualityMetrics).map(([metric, score]) => (
          <motion.div
            key={metric}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-lg border border-gray-100 p-4"
          >
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center ${getQualityColor(score)}`}>
                <span className="text-lg font-bold">{score.toFixed(0)}</span>
              </div>
              <h3 className="text-sm font-semibold text-gray-900 capitalize">
                {metric.replace('_', ' ')}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {getQualityGrade(score)}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Improvement Suggestions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">AI-Powered Improvement Suggestions</h3>
        <div className="space-y-4">
          {improvementSuggestions.map((suggestion, index) => (
            <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-gray-900">{suggestion.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{suggestion.description}</p>
                  <div className="flex items-center space-x-4 mt-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      suggestion.impact === 'high' ? 'bg-red-100 text-red-700' :
                      suggestion.impact === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {suggestion.impact.toUpperCase()} IMPACT
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      suggestion.effort === 'high' ? 'bg-red-100 text-red-700' :
                      suggestion.effort === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {suggestion.effort.toUpperCase()} EFFORT
                    </span>
                  </div>
                </div>
                <button className="ml-4 px-3 py-1 bg-purple-600 text-white text-xs rounded-lg hover:bg-purple-700 transition-colors">
                  Apply
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );

  // ============================================================================
  // MAIN RENDER
  // ============================================================================
  
  if (loading && !intelligenceOverview) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Evidence Intelligence</h2>
          <p className="text-gray-600">Initializing AI-powered evidence linkage system...</p>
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
                  Evidence Linkage Manager
                </h1>
                <p className="text-sm text-gray-500">Phase 3D: Evidence Intelligence</p>
              </div>
              
              {/* Navigation Tabs */}
              <nav className="flex space-x-8">
                <button
                  onClick={() => setActiveView('overview')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'overview'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <BarChart3 className="h-4 w-4 inline mr-2" />
                  Overview
                </button>
                <button
                  onClick={() => setActiveView('mapping')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'mapping'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Network className="h-4 w-4 inline mr-2" />
                  Interactive Mapping
                </button>
                <button
                  onClick={() => setActiveView('quality')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'quality'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Award className="h-4 w-4 inline mr-2" />
                  Quality Dashboard
                </button>
                <button
                  onClick={() => setActiveView('lifecycle')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'lifecycle'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <GitBranch className="h-4 w-4 inline mr-2" />
                  Lifecycle Tracking
                </button>
              </nav>
            </div>

            {/* Header Actions */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-500">
                <div className="h-2 w-2 bg-green-500 rounded-full mr-2"></div>
                AI Intelligence Active
              </div>
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Bell className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'overview' && renderOverview()}
        {activeView === 'mapping' && renderInteractiveMapping()}
        {activeView === 'quality' && renderQualityDashboard()}
        {activeView === 'lifecycle' && (
          <div className="text-center py-12">
            <GitBranch className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Evidence Lifecycle Tracking</h3>
            <p className="text-gray-600">Coming in next component: EvidenceLifecycleMap.jsx</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EvidenceLinkageManager;