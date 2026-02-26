// Mock data for DAAKYI CompaaS Platform

export const mockUser = {
  id: "1",
  name: "John Doe",
  email: "john.doe@techcorp.com",
  organization: "TechCorp Inc",
  role: "Security Manager",
  avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=face"
};

export const mockAssessments = [
  {
    id: "1",
    title: "AI-Powered Demo Assessment",
    description: "Demonstration of AI-powered NIST CSF 2.0 assessment",
    organization: "DAAKYI Demo Org",
    progress: 45,
    status: "In Progress",
    createdAt: "2025-07-26",
    updatedAt: "2025-07-26",
    totalControls: 60,
    completedControls: 27
  },
  {
    id: "2", 
    title: "Q1 2025 Security Assessment",
    description: "Comprehensive security maturity evaluation",
    organization: "TechCorp Inc",
    progress: 100,
    status: "Completed",
    createdAt: "2025-01-15",
    updatedAt: "2025-01-15",
    totalControls: 60,
    completedControls: 60
  },
  {
    id: "3",
    title: "Annual Compliance Review",
    description: "Full organizational compliance assessment",
    organization: "SecureTech LLC",
    progress: 75,
    status: "In Progress", 
    createdAt: "2025-06-01",
    updatedAt: "2025-07-20",
    totalControls: 60,
    completedControls: 45
  }
];

export const mockEvidenceFiles = [
  {
    id: "1",
    name: "Information_Security_Policy.pdf",
    size: "45 KB",
    type: "PDF",
    uploadedAt: "2025-07-26",
    uploadedBy: "John Doe",
    aiClassification: "POLICY",
    aiConfidence: 95,
    aiDescription: "Comprehensive information security policy document with access control and incident response procedures",
    nistControls: ["GV.OC-01", "PR.AA-01", "RS.RP-01", "DE.AE-01"],
    additionalControls: 3
  },
  {
    id: "2",
    name: "Vulnerability_Scan_Report.xlsx", 
    size: "2.1 MB",
    type: "XLSX",
    uploadedAt: "2025-07-26",
    uploadedBy: "John Doe",
    aiClassification: "AUDIT REPORT",
    aiConfidence: 92,
    aiDescription: "Network vulnerability assessment with critical findings and remediation recommendations",
    nistControls: ["ID.RA-01", "DE.CM-01", "RS.MI-01"],
    additionalControls: 0
  },
  {
    id: "3",
    name: "Employee_Security_Training.pdf",
    size: "850 KB", 
    type: "PDF",
    uploadedAt: "2025-07-25",
    uploadedBy: "Sarah Johnson",
    aiClassification: "TRAINING MATERIAL",
    aiConfidence: 88,
    aiDescription: "Security awareness training documentation and completion records",
    nistControls: ["PR.AT-01", "PR.AT-02"],
    additionalControls: 1
  }
];

export const mockNistControls = [
  {
    id: "GV.OC-01",
    function: "GOVERN",
    title: "Organizational mission",
    description: "The organizational mission is understood and informs cybersecurity risk management",
    status: "Compliant",
    evidenceCount: 2,
    aiConfidence: 95,
    lastUpdated: "2025-07-26",
    comments: "Mission statement clearly defines cybersecurity priorities",
    aiSuggestions: []
  },
  {
    id: "GV.RM-01", 
    function: "GOVERN",
    title: "Risk management strategy",
    description: "A risk management strategy is established and informs cybersecurity risk management",
    status: "In Progress",
    evidenceCount: 1,
    aiConfidence: 65,
    lastUpdated: "2025-07-25",
    comments: "Working on updated risk policy...",
    aiSuggestions: [
      "Upload formal risk management policy",
      "Include risk appetite statement", 
      "Add risk register documentation"
    ]
  },
  {
    id: "ID.RA-01",
    function: "IDENTIFY", 
    title: "Asset vulnerabilities",
    description: "Asset vulnerabilities are identified and documented",
    status: "Compliant",
    evidenceCount: 3,
    aiConfidence: 92,
    lastUpdated: "2025-07-26",
    comments: "Comprehensive vulnerability management program in place",
    aiSuggestions: []
  },
  {
    id: "PR.AA-01",
    function: "PROTECT",
    title: "Identities and credentials",
    description: "Identities and credentials are issued, managed, verified, revoked, and audited",
    status: "Partially Compliant", 
    evidenceCount: 2,
    aiConfidence: 78,
    lastUpdated: "2025-07-24",
    comments: "Need to update privileged account management procedures",
    aiSuggestions: [
      "Document privileged access review process",
      "Update credential lifecycle management policy"
    ]
  }
];

export const mockDashboardStats = {
  totalAssessments: 8,
  completedAssessments: 3, 
  inProgressAssessments: 2,
  averageComplianceRate: 75,
  criticalGaps: 3,
  aiAnalysisCount: 247,
  lastUpdated: "2025-07-26T10:30:00Z"
};

export const mockComplianceTrend = [
  { month: "Jan", compliance: 45 },
  { month: "Feb", compliance: 52 },
  { month: "Mar", compliance: 58 },
  { month: "Apr", compliance: 65 },
  { month: "May", compliance: 71 },
  { month: "Jun", compliance: 78 },
  { month: "Jul", compliance: 85 }
];

export const mockNistFunctionBreakdown = [
  { function: "Govern", percentage: 82, color: "#1a1b3a" },
  { function: "Identify", percentage: 95, color: "#ff8c42" },
  { function: "Protect", percentage: 78, color: "#22c55e" },
  { function: "Detect", percentage: 85, color: "#3b82f6" },
  { function: "Respond", percentage: 65, color: "#f59e0b" },
  { function: "Recover", percentage: 72, color: "#8b5cf6" }
];

export const mockReports = [
  {
    id: "1",
    title: "Q1 2025 Executive Summary",
    type: "Executive Report",
    generatedAt: "2025-07-26",
    format: "PDF",
    size: "2.4 MB"
  },
  {
    id: "2", 
    title: "Detailed Technical Report",
    type: "Technical Report", 
    generatedAt: "2025-07-25",
    format: "DOCX",
    size: "5.7 MB"
  }
];

export const mockAiStatus = {
  status: "OPERATIONAL",
  lastCheck: "2025-07-26T10:30:00Z",
  featuresActive: [
    "Document Analysis",
    "NIST Mapping", 
    "Gap Analysis",
    "Remediation Recommendations"
  ],
  provider: "DAAKYI AI",
  uptime: "99.9%"
};