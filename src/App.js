import React from "react";
import "./App.css";
import "./styles/apple-inspired.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { NotificationProvider } from "./components/notifications/NotificationSystem";
import RoleBasedRoute from "./components/auth/RoleBasedRoute";
import { Toaster } from "./components/ui/toaster";
import MainLayout from "./components/layout/MainLayout";
import LoginPage from "./components/auth/LoginPage";
import PasswordResetPage from "./components/auth/PasswordResetPage";
import Dashboard from "./components/dashboard/Dashboard";
import AssessmentDetail from "./components/assessments/AssessmentDetail";
import EvidenceUpload from "./components/evidence/EvidenceUpload";
import FrameworkSelector from "./components/frameworks/FrameworkSelector";
import AdvancedAIAnalysis from "./components/ai/AdvancedAIAnalysis";
import RemediationTracker from "./components/remediation/RemediationTracker";
import AdvancedAnalyticsDashboard from "./components/analytics/AdvancedAnalyticsDashboard";
import ReportBuilderDashboard from "./components/reports/ReportBuilderDashboard";
import AuditReadinessTracker from "./components/audit/AuditReadinessTracker";
import FrameworkLibraryPage from "./components/frameworks/FrameworkLibraryPage";
import ControlLibraryViewer from "./components/frameworks/ControlLibraryViewer";
import ControlMappingEngine from "./components/frameworks/ControlMappingEngine";
// Phase 2A: Assessment Engine Components
import AssessmentDashboard from "./components/assessments/AssessmentDashboard";
import DynamicFormRenderer from "./components/assessments/DynamicFormRenderer";
// Phase 2B: Enhanced Evidence Collection & Workflow Management
import EvidenceReviewerDashboard from "./components/evidence/EvidenceReviewerDashboard";
// Phase 2C-C: Assessment Analytics & Aggregated Dashboards
import ExecutiveDashboard from "./components/analytics/ExecutiveDashboard";
import TacticalDashboard from "./components/analytics/TacticalDashboard";
import OperationalDashboard from "./components/analytics/OperationalDashboard";
import DrillDownDemo from "./components/analytics/DrillDownDemo";
// Phase 2C-D: Role-Based Reporting & Export Engine
import RoleBasedReportEngine from "./components/reports/RoleBasedReportEngine";
// Phase 3A: Real-Time Control Status Engine
import ControlHealthMonitor from "./components/control/ControlHealthMonitor";
// Phase 3B: Automated Remediation Playbooks
import PlaybookBuilder from "./components/playbooks/PlaybookBuilder";
// Phase 3C: Task Workflow & Assignment System
import TaskWorkflowManager from "./components/workflow/TaskWorkflowManager";
// Phase 3D: Evidence Linkage & Milestone Tracking
import EvidenceLinkageManager from "./components/evidence/EvidenceLinkageManager";
import MilestoneTracker from "./components/milestones/MilestoneTracker";
import EvidenceLifecycleMap from "./components/evidence/EvidenceLifecycleMap";
// Phase 4A: Audit Preparation & Evidence Bundling
import AuditPreparationManager from "./components/audit/AuditPreparationManager";
// Phase 4B: Advanced Compliance Framework Mapper
import FrameworkMapper from "./components/mapper/FrameworkMapper";
import AIGapAnalysisDashboard from "./components/analytics/AIGapAnalysisDashboard";
import VisualMappingCanvas from "./components/mapping/VisualMappingCanvas";
import ControlInheritanceManager from "./components/inheritance/ControlInheritanceManager";
import GapSeverityAnalyticsDashboard from "./components/analytics/GapSeverityAnalyticsDashboard";
// Phase 3: Module-Specific Dashboards & Analytics
import AnalystAnalyticsDashboard from "./components/analytics/dashboards/AnalystAnalyticsDashboard";
import LeadershipAnalyticsDashboard from "./components/analytics/dashboards/LeadershipAnalyticsDashboard";
// Phase 4B: Admin & Auditor Analytics Dashboards  
import AdminAnalyticsDashboard from "./components/analytics/dashboards/AdminAnalyticsDashboard";
import AuditorAnalyticsDashboard from "./components/analytics/dashboards/AuditorAnalyticsDashboard";
// Phase 4A: Tokuro AI Report Generation Engine
import ReportManagementDashboard from "./components/admin/ReportManagementDashboard";
// Comprehensive Testing Suite
import ComprehensiveTestingSuite from "./components/testing/ComprehensiveTestingSuite";
// PHASE 1 IMPLEMENTATION: Role-Specific Navigation & 4-Phase Assessment Workflow
import AdminDashboard from "./components/admin/AdminDashboard";
import ExecutiveSummary from "./components/admin/ExecutiveSummary";
import MapAssess from "./components/assessments/MapAssess";
import MapEvidence from "./components/assessments/MapEvidence";
import AiAnalysis from "./components/assessments/AiAnalysis";
import ReviewState from "./components/assessments/ReviewState";
import AssessmentReport from "./components/assessments/AssessmentReport";

// MVP 1: Admin Portal
import AdminPortal from "./components/admin/AdminPortal";
import UserManagementDashboard from "./components/admin/UserManagementDashboard";
import BulkUserImport from "./components/admin/BulkUserImport";
import AdminUserCreationPage from "./components/admin/AdminUserCreationPage";
import EngagementManagement from "./components/admin/EngagementManagement";
// MVP 1 Week 3: Analyst Workflow Components
import AnalystDashboard from "./components/analyst/AnalystDashboard";
import DynamicIntakeForm from "./components/analyst/DynamicIntakeForm";
import AnalystEvidenceUpload from "./components/analyst/EvidenceUpload";
// MVP 1 Week 4: Auditor Workflow Components
import AuditorDashboard from "./components/auditor/AuditorDashboard";
import AnalystSubmissionReviewer from "./components/auditor/AnalystSubmissionReviewer";
import FeedbackSubmissionPanel from "./components/auditor/FeedbackSubmissionPanel";
// MVP 1 Week 5: Leadership View Components
import LeadershipDashboard from "./components/leadership/LeadershipDashboard";
// MVP 1 Week 6: Cross-Role Synchronization Components
import CrossRoleSynchronization from "./components/sync/CrossRoleSynchronization";

// RBAC Protected Route Component (RBAC-POST-CREATION-001)
const ProtectedRoute = ({ children, allowedRoles = [], requiredPermissions = [] }) => {
  return (
    <RoleBasedRoute
      allowedRoles={allowedRoles}
      requiredPermissions={requiredPermissions}
      showAccessDenied={true}
    >
      <MainLayout>
        {children}
      </MainLayout>
    </RoleBasedRoute>
  );
};

// Public Route Component (redirects if already authenticated)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-[#1a1b3a] text-lg" aria-live="polite">Loading...</div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <main role="main">{children}</main>;
};

function App() {
  return (
    <div className="App">
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route
                  path="/login"
                  element={
                    <PublicRoute>
                      <LoginPage />
                    </PublicRoute>
                  }
                />

                <Route
                  path="/reset-password"
                  element={
                    <PublicRoute>
                      <PasswordResetPage />
                    </PublicRoute>
                  }
                />

                {/* Protected Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Phase 2A: Assessment Engine Routes */}
                <Route
                  path="/assessments"
                  element={
                    <ProtectedRoute>
                      <AssessmentDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/assessments/:assessmentId"
                  element={
                    <ProtectedRoute>
                      <DynamicFormRenderer />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/assessments/:assessmentId/edit"
                  element={
                    <ProtectedRoute>
                      <div className="min-h-screen bg-gray-50 text-gray-800 p-8">
                        <h1 className="text-2xl font-bold mb-4">Edit Assessment</h1>
                        <p>Assessment editing interface coming in Phase 2B...</p>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Phase 2: Multi-Framework Assessment Creation */}
                <Route
                  path="/assessments/new"
                  element={
                    <ProtectedRoute>
                      <FrameworkSelector onFrameworksSelected={(assessment) => {
                        console.log('Assessment created:', assessment);
                        // Navigate to assessment detail or dashboard
                      }} />
                    </ProtectedRoute>
                  }
                />

                {/* Phase 1: Framework Library Management */}
                <Route
                  path="/frameworks"
                  element={
                    <ProtectedRoute>
                      <FrameworkLibraryPage />
                    </ProtectedRoute>
                  }
                />

                {/* Phase 1B: Control Library Viewer */}
                <Route
                  path="/frameworks/:frameworkId/controls"
                  element={
                    <ProtectedRoute>
                      <ControlLibraryViewer />
                    </ProtectedRoute>
                  }
                />

                {/* Phase 1C: Control Mapping Engine */}
                <Route
                  path="/frameworks/:frameworkId/mappings"
                  element={
                    <ProtectedRoute>
                      <ControlMappingEngine />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/assessments/:assessmentId"
                  element={
                    <ProtectedRoute>
                      <AssessmentDetail />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/assessments/:assessmentId/evidence"
                  element={
                    <ProtectedRoute>
                      <EvidenceUpload />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/evidence/upload"
                  element={
                    <ProtectedRoute>
                      <EvidenceUpload />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/evidence"
                  element={
                    <ProtectedRoute>
                      <EvidenceUpload />
                    </ProtectedRoute>
                  }
                />

                {/* Phase 2B: Evidence Reviewer Dashboard */}
                <Route
                  path="/evidence/review"
                  element={
                    <ProtectedRoute>
                      <EvidenceReviewerDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Phase 2C-C: Assessment Analytics & Aggregated Dashboards */}
                <Route
                  path="/analytics/executive"
                  element={
                    <ProtectedRoute>
                      <ExecutiveDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analytics/tactical"
                  element={
                    <ProtectedRoute>
                      <TacticalDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analytics/operational"
                  element={
                    <ProtectedRoute>
                      <OperationalDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Drill-Down Demo Route (Public for demonstration) */}
                <Route
                  path="/demo/drill-down"
                  element={<DrillDownDemo />}
                />

                {/* Advanced AI Analysis Route */}
                <Route
                  path="/ai/analysis/:evidenceId"
                  element={
                    <ProtectedRoute>
                      <AdvancedAIAnalysis />
                    </ProtectedRoute>
                  }
                />

                {/* Remediation Tracking Module */}
                <Route
                  path="/remediation"
                  element={
                    <ProtectedRoute>
                      <RemediationTracker />
                    </ProtectedRoute>
                  }
                />

                {/* Advanced Analytics Dashboard */}
                <Route
                  path="/analytics"
                  element={
                    <ProtectedRoute>
                      <AdvancedAnalyticsDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Phase 3: Module-Specific Analytics Dashboards */}
                <Route
                  path="/analytics/analyst"
                  element={
                    <RoleBasedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <AnalystAnalyticsDashboard />
                    </RoleBasedRoute>
                  }
                />

                <Route
                  path="/analytics/leadership"
                  element={
                    <RoleBasedRoute allowedRoles={['admin', 'leadership']}>
                      <LeadershipAnalyticsDashboard />
                    </RoleBasedRoute>
                  }
                />

                {/* Phase 4B: Admin & Auditor Analytics Dashboards */}
                <Route
                  path="/analytics/admin"
                  element={
                    <RoleBasedRoute allowedRoles={['admin']}>
                      <AdminAnalyticsDashboard />
                    </RoleBasedRoute>
                  }
                />

                <Route
                  path="/analytics/auditor"
                  element={
                    <RoleBasedRoute allowedRoles={['admin', 'auditor']}>
                      <AuditorAnalyticsDashboard />
                    </RoleBasedRoute>
                  }
                />

                {/* Phase 4A: Tokuro AI Report Generation Engine */}
                <Route
                  path="/admin/reports"
                  element={
                    <RoleBasedRoute allowedRoles={['admin']}>
                      <ReportManagementDashboard />
                    </RoleBasedRoute>
                  }
                />

                <Route
                  path="/reports"
                  element={
                    <ProtectedRoute>
                      <ReportManagementDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/audit-readiness"
                  element={
                    <ProtectedRoute>
                      <AuditReadinessTracker />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/framework"
                  element={
                    <ProtectedRoute>
                      <div className="min-h-screen bg-gray-50 text-gray-800 p-8">
                        <h1 className="text-2xl font-bold mb-4">Multi-Framework Explorer</h1>
                        <p>Interactive framework explorer coming soon...</p>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/reports/role-based"
                  element={
                    <ProtectedRoute>
                      <RoleBasedReportEngine userRole="executive" />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/control-health"
                  element={
                    <ProtectedRoute>
                      <ControlHealthMonitor />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/playbook-builder"
                  element={
                    <ProtectedRoute>
                      <PlaybookBuilder />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/task-workflow"
                  element={
                    <ProtectedRoute>
                      <TaskWorkflowManager />
                    </ProtectedRoute>
                  }
                />

                {/* Phase 3D: Evidence Linkage & Milestone Tracking Routes */}
                <Route
                  path="/evidence-linkage"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <EvidenceLinkageManager />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auditor/review-dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <MainLayout>
                        <div className="min-h-screen bg-gray-50 p-8">
                          <div className="max-w-7xl mx-auto">
                            <h1 className="text-3xl font-bold mb-6 text-[#1a1b3a]">Auditor Review Dashboard</h1>
                            <AuditReadinessTracker />
                          </div>
                        </div>
                      </MainLayout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/milestone-tracker"
                  element={
                    <ProtectedRoute>
                      <MilestoneTracker />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/evidence-lifecycle"
                  element={
                    <ProtectedRoute>
                      <EvidenceLifecycleMap />
                    </ProtectedRoute>
                  }
                />

                {/* Phase 4A: Audit Preparation & Evidence Bundling Routes */}
                <Route
                  path="/audit-preparation"
                  element={
                    <ProtectedRoute>
                      <AuditPreparationManager />
                    </ProtectedRoute>
                  }
                />

                {/* Phase 4B: Advanced Compliance Framework Mapper */}
                <Route
                  path="/framework-mapper"
                  element={
                    <ProtectedRoute>
                      <FrameworkMapper />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/visual-mapping"
                  element={
                    <ProtectedRoute>
                      <VisualMappingCanvas />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/ai-gap-analysis"
                  element={
                    <ProtectedRoute>
                      <AIGapAnalysisDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/control-inheritance"
                  element={
                    <ProtectedRoute>
                      <ControlInheritanceManager />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/gap-severity-analytics"
                  element={
                    <ProtectedRoute>
                      <GapSeverityAnalyticsDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Comprehensive Testing Suite - Final Phase Implementation */}
                <Route
                  path="/testing-suite"
                  element={
                    <ProtectedRoute>
                      <ComprehensiveTestingSuite />
                    </ProtectedRoute>
                  }
                />

                {/* PHASE 1: ROLE-SPECIFIC NAVIGATION & 4-PHASE ASSESSMENT WORKFLOW */}

                {/* Admin Dashboard - Enhanced Real-time Compliance */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/executive-summary"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <ExecutiveSummary />
                    </ProtectedRoute>
                  }
                />

                {/* 4-Phase Assessment Workflow - Admin Role */}
                <Route
                  path="/admin/assessments/map-assess"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <MapAssess />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/assessments/map-evidence"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <MapEvidence />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/assessments/:engagementId/map-evidence"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <MapEvidence />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/assessments/:engagementId/map-evidence/:controlId"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <MapEvidence />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/assessments/ai-analysis"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AiAnalysis />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/assessments/review-state"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <ReviewState />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/assessments/report"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AssessmentReport />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Engagement Management */}
                <Route
                  path="/admin/engagements"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <EngagementManagement />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Framework Management */}
                <Route
                  path="/admin/frameworks/browse"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <FrameworkLibraryPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/frameworks/mapping"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <FrameworkMapper />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Analytics */}
                <Route
                  path="/admin/analytics/activity"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>User Activity Logs</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Comprehensive user activity tracking and analytics</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/analytics/evidence-approval"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Evidence Approval Analytics</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Evidence approval rates and processing analytics</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/analytics/maturity"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>AI-Generated Maturity Scores</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">AI-powered compliance maturity scoring and analytics</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Admin Settings - Enhanced */}
                <Route
                  path="/admin/settings/create-user"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminUserCreationPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/user-creation"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminUserCreationPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/settings/manage-users"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <UserManagementDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/settings/access-control"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Access Control Management</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Role-based access control configuration and management</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/settings/configuration"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Platform Configuration</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Global platform settings and system configuration</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* 4-Phase Assessment Workflow - Analyst Role */}
                <Route
                  path="/analyst/assessments/map-assess"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <MapAssess />
                    </ProtectedRoute>
                  }
                />

                {/* MapAssess for a specific engagement (engagement_id param) */}
                <Route
                  path="/analyst/assessments/:engagement_id/map-assess"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <MapAssess />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/assessments/map-evidence"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <MapEvidence />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/assessments/:engagementId/map-evidence"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <MapEvidence />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/assessments/:engagementId/map-evidence/:controlId"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <MapEvidence />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/assessments/ai-analysis"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <AiAnalysis />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/assessments/review-state"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <ReviewState />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/assessments/report"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <AssessmentReport />
                    </ProtectedRoute>
                  }
                />

                {/* Analyst Overview and Framework Routes */}
                <Route
                  path="/analyst/compliance-journey"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Compliance Journey Snapshot</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Visual overview of your organization's compliance journey and progress</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/frameworks/view"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <FrameworkLibraryPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/frameworks/gaps"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Gap Libraries</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Comprehensive gap analysis libraries and documentation</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Analyst Analytics */}
                <Route
                  path="/analyst/analytics/completion"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Completion Analytics</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Assessment completion rates and progress tracking</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/analytics/quality"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst', 'assessment manager']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Evidence Quality Trends</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Evidence quality metrics and improvement trends</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* MVP 1: Admin Portal - Week 2 Implementation */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminPortal />
                    </ProtectedRoute>
                  }
                />

                {/* MVP 1: User Management Dashboard - Critical Security Fix */}
                <Route
                  path="/admin/user-management"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <UserManagementDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* MVP 1 Week 3: Analyst Workflow Routes */}
                <Route
                  path="/analyst"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <AnalystDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <AnalystDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* MVP 1 Week 4: Auditor Workflow Routes */}
                <Route
                  path="/auditor"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <AuditorDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/auditor/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <AuditorDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* MVP 1 Week 5: Leadership View Routes */}
                <Route
                  path="/leadership"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <LeadershipDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/leadership/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <LeadershipDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* MVP 1 Week 6: Cross-Role Synchronization Routes */}
                <Route
                  path="/sync"
                  element={
                    <ProtectedRoute>
                      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-8">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                          <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-900">Real-Time Collaboration</h1>
                            <p className="text-gray-600 mt-1">Cross-role synchronization and workflow coordination</p>
                          </div>
                          <CrossRoleSynchronization />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/sync/dashboard"
                  element={
                    <ProtectedRoute>
                      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-8">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                          <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-900">Real-Time Collaboration</h1>
                            <p className="text-gray-600 mt-1">Cross-role synchronization and workflow coordination</p>
                          </div>
                          <CrossRoleSynchronization />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* CRITICAL MISSING ROUTES - PHASE 1A FIXES */}

                {/* Admin-Specific Routes */}
                <Route
                  path="/admin/bulk-import"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Bulk User Import</h1>
                          <BulkUserImport />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/audit-logs"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>System Audit Logs</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Comprehensive audit logging system - Implementation in progress</p>
                            <p className="text-sm text-gray-500 mt-2">Track user activities, authentication events, and system changes</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/settings"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>System Settings</h1>
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-white rounded-lg shadow p-6">
                              <h3 className="text-lg font-semibold mb-4">Platform Configuration</h3>
                              <p className="text-gray-600">Global platform settings and configurations</p>
                            </div>
                            <div className="bg-white rounded-lg shadow p-6">
                              <h3 className="text-lg font-semibold mb-4">Security Settings</h3>
                              <p className="text-gray-600">Authentication and authorization policies</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Analyst-Specific Routes */}
                <Route
                  path="/analyst/assessments"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>My Assessments</h1>
                          <AssessmentDashboard />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/evidence-upload"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Evidence Upload</h1>
                          <AnalystEvidenceUpload />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/collaboration"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Collaboration Hub</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Team collaboration and discussion threads</p>
                            <p className="text-sm text-gray-500 mt-2">Real-time messaging and document collaboration</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/notifications"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Notifications</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">System notifications and alerts</p>
                            <p className="text-sm text-gray-500 mt-2">Assessment deadlines, review requests, and system updates</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analyst/intake-form"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Assessment Intake Form</h1>
                          <DynamicIntakeForm />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Auditor-Specific Routes */}
                <Route
                  path="/auditor/review-submissions"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Review Submissions</h1>
                          <AnalystSubmissionReviewer />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/auditor/feedback-panel"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Feedback Panel</h1>
                          <FeedbackSubmissionPanel />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/auditor/review/:reviewId"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Assessment Review</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Individual assessment review interface</p>
                            <p className="text-sm text-gray-500 mt-2">Review evidence, provide feedback, and approve/reject submissions</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/auditor/reviewed"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Review History</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Historical review records and audit trail</p>
                            <p className="text-sm text-gray-500 mt-2">Track completed reviews and decisions</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Leadership-Specific Routes */}
                <Route
                  path="/leadership/reports"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Executive Reports</h1>
                          <RoleBasedReportEngine userRole="executive" />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/leadership/risks"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Risk Dashboard</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Organization-wide risk monitoring and analysis</p>
                            <p className="text-sm text-gray-500 mt-2">Track, assess, and mitigate compliance risks</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/leadership/teams"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Team Performance</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Team productivity and performance metrics</p>
                            <p className="text-sm text-gray-500 mt-2">Monitor team efficiency and workload distribution</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/leadership/strategy"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Strategic Planning</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Compliance strategy and long-term roadmap</p>
                            <p className="text-sm text-gray-500 mt-2">Plan future compliance initiatives and framework adoption</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/leadership/frameworks"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Framework Overview</h1>
                          <FrameworkLibraryPage />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/leadership/deadlines"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Audit Deadlines</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">Comprehensive deadline tracking and management</p>
                            <p className="text-sm text-gray-500 mt-2">Monitor all upcoming audit and compliance deadlines</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Profile & Settings Routes (All Roles) */}
                <Route
                  path="/settings/profile"
                  element={
                    <ProtectedRoute>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-4xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Profile Settings</h1>
                          <div className="bg-white rounded-lg shadow p-6">
                            <p className="text-gray-600">User profile management and preferences</p>
                            <p className="text-sm text-gray-500 mt-2">Update personal information, change password, and configure notifications</p>
                          </div>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Enhanced Analytics Routes */}
                <Route
                  path="/analytics/basic"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Basic Analytics</h1>
                          <AdvancedAnalyticsDashboard />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/analytics/review"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Review Analytics</h1>
                          <OperationalDashboard />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Framework Mapper View Routes */}
                <Route
                  path="/framework-mapper/view"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Framework Viewer</h1>
                          <FrameworkLibraryPage />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/framework-mapper/review"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Framework Review</h1>
                          <FrameworkMapper />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Enhanced Report Routes */}
                <Route
                  path="/reports/executive"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Executive Reports</h1>
                          <RoleBasedReportEngine userRole="executive" />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/reports/compliance-summary"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <div className="min-h-screen bg-gray-50 p-8">
                        <div className="max-w-7xl mx-auto">
                          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--daakyi-text)' }}>Compliance Summary</h1>
                          <ReportBuilderDashboard />
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />



                {/* Default redirect */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />

                {/* 404 fallback */}
                <Route
                  path="*"
                  element={
                    <div className="min-h-screen bg-gray-50 text-[#1a1b3a] flex items-center justify-center">
                      <div className="text-center">
                        <h1 className="text-4xl font-bold mb-4">404</h1>
                        <p className="text-xl">Page not found</p>
                      </div>
                    </div>
                  }
                />

                <Route
                  path="/auditor/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auditor/assessments/detail/:assessmentId"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <AssessmentDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auditor/assessments/review-state"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <ReviewState /> {/* Reuses existing ReviewState component */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auditor/assessments/upload-additional"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <EvidenceUpload /> {/* Reuses existing EvidenceUpload component */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auditor/assessments/decisions"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <AnalystSubmissionReviewer /> {/* Reuses existing review component */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auditor/assessments/report"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <ReportBuilderDashboard /> {/* Reuses report component for generating audit report */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auditor/frameworks/cross-check"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <FrameworkMapper /> {/* Reuses mapper for control cross-checking */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auditor/frameworks/alignment"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <FrameworkLibraryPage /> {/* Reuses framework viewer for alignment view */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auditor/analytics/trail"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <Dashboard /> {/* FIX: Replaced <Activity /> with <Dashboard /> to ensure code runs */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/auditor/analytics/non-conformity"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'auditor']}>
                      <AdvancedAnalyticsDashboard /> {/* Reuses for non-conformity analysis */}
                    </ProtectedRoute>
                  }
                />

                {/* ==================================================================== */}
                {/* --- LEADERSHIP ROUTES (8 Routes - Missing Access or Path) --- */}
                {/* ==================================================================== */}
                <Route
                  path="/leadership/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/leadership/change-logs"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <Dashboard /> {/* FIX: Replaced <Activity /> with <Dashboard /> to ensure code runs */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/leadership/scoring-summary"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <AdvancedAnalyticsDashboard /> {/* Reuses for high-level scoring summary */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/leadership/reports/by-framework"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <ReportBuilderDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/leadership/reports/assessment-summaries"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <ReportBuilderDashboard /> {/* Reuses for assessment summaries */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/leadership/analytics/gaps"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <AdvancedAIAnalysis />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/leadership/analytics/maturity"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <AdvancedAnalyticsDashboard /> {/* Reuses for maturity analysis */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/leadership/analytics/remediation"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'leadership']}>
                      <RemediationTracker /> {/* Adds leadership access to existing component */}
                    </ProtectedRoute>
                  }
                />

                {/* ==================================================================== */}
                {/* --- ANALYST ROUTES (3 Routes - Missing Paths) --- */}
                {/* ==================================================================== */}
                <Route
                  path="/analyst/frameworks/gaps"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <AdvancedAIAnalysis /> {/* Reuses AI analysis for gap identification */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/analyst/analytics/completion"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <AdvancedAnalyticsDashboard /> {/* Reuses for completion analytics */}
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/analyst/analytics/quality"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                      <AdvancedAnalyticsDashboard /> {/* Reuses for quality analytics */}
                    </ProtectedRoute>
                  }
                />

              </Routes>
            </BrowserRouter>
            <Toaster />
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </div>
  );
}

export default App;
