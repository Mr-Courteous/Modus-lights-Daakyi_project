// Save analysis review (POST to backend)
export const saveAnalysisReview = (reviewData) => client.post('/api/ai-gap-analysis/save-review', reviewData);
import axios from 'axios';

// Use frontend .env value for backend base URL
const baseURL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';

const client = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to add Authorization header with session token
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('daakyi_token') || localStorage.getItem('daakyi_session_id');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  // POST -> call backend authlogin router (routers/authlogin.py)
  // router is mounted under /api/v2 in the main server, so full path:
  // POST /api/v2/authlogin/login
  login: (email, password) => client.post('/api/v2/authlogin/login', { email, password }),

  // GET current authenticated user (matches `mvp1_router` mounted under `/api/v2`)
  // resulting path: /api/v2/api/mvp1/auth/me
  getCurrentUser: () => client.get('/api/v2/api/mvp1/auth/me'),

  // Validate emergent session flow
  validateEmergentSession: (sessionId) => client.post('/api/auth/validate-emergent', { session_id: sessionId }),

  // Logout (mvp1 logout endpoint)
  logout: () => client.post('/api/v2/api/mvp1/auth/logout')
};

export const analystAPI = {
  // Get analyst dashboard stats and assignments
  getDashboard: () => client.get('/api/mvp1/analyst/dashboard'),

  // Bulk auto-map selected pending requirements
  bulkAutoMap: (engagementId, controlIds) => client.post(`/api/mvp1/analyst/engagements/${engagementId}/bulk-auto-map`, { control_ids: controlIds }),

  // Get engagement controls
  getEngagementControls: (engagementId) => client.get(`/api/mvp1/analyst/engagements/${engagementId}/controls`),

  // Get evidence/documents for engagement
  getEngagementEvidence: (engagementId) => client.get(`/api/mvp1/analyst/engagements/${engagementId}/evidence`),

  // Get all intake forms for an engagement (all controls)
  getIntakeForms: (engagementId) =>
    client.get(`/api/mvp1/analyst/engagements/${engagementId}/intake-forms`),

  // Get intake form for specific control
  getIntakeForm: (engagementId, controlId) =>
    client.get(`/api/mvp1/analyst/engagements/${engagementId}/intake-form`, { params: { control_id: controlId } }),

  // Submit intake form for a specific engagement
  // POST /api/mvp1/analyst/engagements/{engagementId}/intake-form
  // Body: { form_data: { control_id, implementation_status, ... } }
  submitForm: (engagementId, formData) =>
    client.post(`/api/mvp1/analyst/engagements/${engagementId}/intake-form`, formData),

  // Upload evidence for a control
  uploadEvidence: (engagementId, formData) =>
    client.post(`/api/mvp1/analyst/engagements/${engagementId}/evidence/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),

  // Get uploaded evidence list
  getEvidenceList: (engagementId, controlId) =>
    client.get(`/api/mvp1/analyst/engagements/${engagementId}/evidence`, { params: { control_id: controlId } }),

  // Get AI analysis results
  getAiAnalysis: (analysisId) => client.get(`/api/mvp1/analyst/ai-analysis/${analysisId}`),

  // Phase 3A: Context Sync methods
  // Control Context: GET /api/control-status/controls/${controlId}
  getControlHealth: (controlId) => client.get(`/api/control-status/controls/${controlId}`),

  // Risk Intelligence: GET /api/risk-intelligence/scores/${controlId}
  getRiskScores: (controlId) => client.get(`/api/risk-intelligence/scores/${controlId}`),

  // Compliance Mapping: GET /api/mvp1/analyst/engagements/${engagementId}/progress
  getEngagementProgress: (engagementId) => client.get(`/api/mvp1/analyst/engagements/${engagementId}/progress`),

  // Engagement Status: GET /api/mvp1/analyst/engagements/${engagementId}/status
  getEngagementStatus: (engagementId) => client.get(`/api/mvp1/analyst/engagements/${engagementId}/status`)
};

export const adminAPI = {
  // Get list of engagements with advanced filtering
  getEngagements: (params) => client.get('/api/mvp1/admin/engagements/advanced', { params }),

  // Create new engagement
  createEngagement: (engagementData) => client.post('/api/mvp1/admin/engagements', engagementData),

  // Update existing engagement
  updateEngagement: (engagementId, engagementData) =>
    client.put(`/api/mvp1/admin/engagements/${engagementId}`, engagementData),

  // Delete engagement
  deleteEngagement: (engagementId) => client.delete(`/api/mvp1/admin/engagements/${engagementId}`),

  // Assign users to engagement
  assignUsersToEngagement: (engagementId, assignmentData) =>
    client.post(`/api/mvp1/admin/engagements/${engagementId}/assign-users`, assignmentData),

  // Get users for assignment - advanced endpoint with filtering
  getUsers: (params) => client.get('/api/mvp1/admin/users/advanced', { params })
};

export const auditorAPI = {
  // Get auditor dashboard data
  getDashboard: () => client.get('/api/mvp1/auditor/dashboard'),

  // Get findings for an engagement
  getFindings: (engagementId) => client.get(`/api/mvp1/auditor/findings/${engagementId}`),

  // Get pending submissions
  getSubmissions: (params) => client.get('/api/mvp1/auditor/submissions', { params }),


  // Get submission details (legacy)
  getSubmissionDetail: (submissionId) => client.get(`/api/mvp1/auditor/submissions/${submissionId}`),

  // Get all review data for an engagement
  getEngagementReview: (engagementId) => client.get(`/api/mvp1/auditor/engagement-review/${engagementId}`),

  // Submit feedback
  submitFeedback: (feedbackData) => client.post('/api/mvp1/auditor/feedback', feedbackData),

  // Get feedback history
  getFeedbackHistory: (submissionId) => client.get(`/api/mvp1/auditor/feedback/${submissionId}`),

  // Get approval workflow
  getApprovalWorkflow: (submissionId) => client.get(`/api/mvp1/auditor/workflow/${submissionId}`),

  // Create evidence annotation
  createAnnotation: (annotationData) => client.post('/api/mvp1/auditor/annotations', annotationData),

  // Get evidence annotations
  getAnnotations: (evidenceId) => client.get(`/api/mvp1/auditor/evidence/${evidenceId}/annotations`),

  // Validate gap finding
  validateGap: (validationData) => client.post('/api/mvp1/auditor/gap-reviews', validationData),

  // Engagement Status: GET /api/mvp1/auditor/engagements/${engagementId}/status
  getEngagementStatus: (engagementId) => client.get(`/api/mvp1/auditor/engagements/${engagementId}/status`)
};

export const aiGapAnalysisAPI = {
  detectGaps: (frameworks) => client.get('/api/ai-gap-analysis/detect', { params: { frameworks } }),
  analyzeGaps: (requestData) => client.post('/api/ai-gap-analysis/analyze', requestData),
  analyzeEngagement: (engagementId) => client.post('/api/ai-gap-analysis/analyze-engagement', { engagement_id: engagementId })
};

export const assessmentAnalyticsAPI = {
  getOverview: (assessmentId) => client.get(`/api/assessment-analytics/overview/${assessmentId}`),
  getExecutiveDashboard: () => client.get('/api/assessment-analytics/dashboard/executive')
};

export const advancedAiAPI = {
  overrideConfidence: (overrideData) => client.post('/api/advanced-ai/override-confidence', overrideData)
};

export default client;
