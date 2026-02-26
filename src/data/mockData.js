// Mock data for DAAKYI CompaaS Platform - Phase 1 MVP

export const mockUser = {
  id: "user_001",
  name: "John Doe",
  email: "john.doe@techcorp.com",
  organization: "TechCorp Inc",
  role: "Analyst",
  avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=face",
  permissions: ["create_assessment", "upload_evidence", "view_reports"]
};

export const mockOrganization = {
  id: "org_001",
  name: "TechCorp Inc",
  industry: "Technology",
  size: "Medium (500-1000 employees)",
  established: "2018",
  compliancePrograms: ["NIST CSF 2.0", "SOC 2", "ISO 27001"]
};

export const mockAssessments = [
  {
    id: "assess_001",
    title: "Q4 2025 NIST CSF Assessment",
    description: "Comprehensive cybersecurity framework assessment for annual compliance review",
    framework: "NIST CSF 2.0",
    status: "In Progress",
    progress: 45,
    createdAt: "2025-01-15",
    dueDate: "2025-02-28",
    assignedTeam: ["john.doe@techcorp.com", "sarah.johnson@techcorp.com"],
    organizationId: "org_001",
    totalControls: 106,
    completedControls: 48,
    lastActivity: "2025-01-26T14:30:00Z",
    riskScore: "Medium",
    compliancePercentage: 45
  },
  {
    id: "assess_002", 
    title: "Incident Response Readiness Assessment",
    description: "Focused assessment on incident response capabilities and procedures",
    framework: "NIST CSF 2.0",
    status: "Completed",
    progress: 100,
    createdAt: "2024-12-01",
    dueDate: "2024-12-31",
    assignedTeam: ["john.doe@techcorp.com"],
    organizationId: "org_001",
    totalControls: 23,
    completedControls: 23,
    lastActivity: "2024-12-28T16:45:00Z",
    riskScore: "Low",
    compliancePercentage: 100
  },
  {
    id: "assess_003",
    title: "Supply Chain Security Review", 
    description: "Assessment of third-party vendor security controls and compliance",
    framework: "NIST CSF 2.0",
    status: "Planning",
    progress: 10,
    createdAt: "2025-01-20",
    dueDate: "2025-03-15",
    assignedTeam: ["sarah.johnson@techcorp.com", "mike.wilson@techcorp.com"],
    organizationId: "org_001",
    totalControls: 67,
    completedControls: 7,
    lastActivity: "2025-01-22T09:15:00Z",
    riskScore: "High",
    compliancePercentage: 10
  }
];

export const mockNistFramework = {
  functions: [
    {
      id: "GV",
      name: "Govern",
      description: "The organization's cybersecurity risk management strategy, expectations, and policy are established, communicated, and monitored.",
      categories: [
        {
          id: "GV.OC",
          name: "Organizational Context", 
          subcategories: [
            {
              id: "GV.OC-01",
              description: "The organizational mission is understood and informs cybersecurity risk management",
              examples: ["Mission statements", "Strategic plans", "Organizational charts"],
              status: "Compliant",
              score: 3,
              evidenceCount: 2,
              lastUpdated: "2025-01-25"
            },
            {
              id: "GV.OC-02", 
              description: "Internal and external stakeholders are understood, and their needs and expectations regarding cybersecurity risk management are understood",
              examples: ["Stakeholder analysis", "Requirements documentation"],
              status: "Partially Compliant",
              score: 2,
              evidenceCount: 1,
              lastUpdated: "2025-01-20"
            }
          ]
        },
        {
          id: "GV.RM",
          name: "Risk Management Strategy",
          subcategories: [
            {
              id: "GV.RM-01",
              description: "A risk management strategy is established and is informed by organizational context",
              examples: ["Risk management policy", "Risk appetite statements"],
              status: "In Progress", 
              score: 1,
              evidenceCount: 0,
              lastUpdated: "2025-01-15"
            }
          ]
        }
      ]
    },
    {
      id: "ID",
      name: "Identify",
      description: "The organization's current cybersecurity risks are understood.",
      categories: [
        {
          id: "ID.AM",
          name: "Asset Management",
          subcategories: [
            {
              id: "ID.AM-01", 
              description: "Inventories of hardware managed by the organization are maintained",
              examples: ["Asset inventory", "Configuration management database"],
              status: "Compliant",
              score: 4,
              evidenceCount: 3,
              lastUpdated: "2025-01-24"
            }
          ]
        }
      ]
    },
    {
      id: "PR",
      name: "Protect", 
      description: "Safeguards to ensure delivery of critical infrastructure services are implemented.",
      categories: [
        {
          id: "PR.AA",
          name: "Identity Management, Authentication and Access Control",
          subcategories: [
            {
              id: "PR.AA-01",
              description: "Identities and credentials for authorized individuals are issued, managed, verified, revoked, and audited",
              examples: ["Identity management procedures", "Access control policies"],
              status: "Partially Compliant",
              score: 2, 
              evidenceCount: 2,
              lastUpdated: "2025-01-23"
            }
          ]
        }
      ]
    }
  ]
};

export const mockEvidenceFiles = [
  {
    id: "evidence_001",
    filename: "Information_Security_Policy_v2.1.pdf",
    originalName: "Information Security Policy v2.1.pdf",
    size: "2.4 MB",
    type: "PDF",
    uploadedAt: "2025-01-25T10:30:00Z",
    uploadedBy: "john.doe@techcorp.com",
    assessmentId: "assess_001",
    aiAnalysis: {
      classification: "POLICY_DOCUMENT",
      confidence: 0.95,
      description: "Comprehensive organizational information security policy document covering access controls, data protection, incident response, and compliance requirements.",
      extractedMetadata: {
        documentType: "Policy",
        version: "2.1",
        effectiveDate: "2025-01-01",
        reviewDate: "2025-12-31",
        approver: "CISO"
      },
      nistMappings: [
        { controlId: "GV.OC-01", confidence: 0.92, rationale: "Document establishes organizational cybersecurity mission and objectives" },
        { controlId: "PR.AA-01", confidence: 0.88, rationale: "Contains comprehensive access control and identity management procedures" },
        { controlId: "PR.DS-01", confidence: 0.85, rationale: "Defines data protection and classification requirements" }
      ],
      riskFindings: [
        {
          level: "Medium", 
          description: "Policy lacks specific AI and machine learning security considerations",
          recommendation: "Add section addressing AI/ML system security requirements"
        }
      ]
    }
  },
  {
    id: "evidence_002",
    filename: "Q4_Vulnerability_Assessment_Report.xlsx",
    originalName: "Q4 2024 Vulnerability Assessment Report.xlsx", 
    size: "5.7 MB",
    type: "XLSX",
    uploadedAt: "2025-01-24T14:45:00Z",
    uploadedBy: "sarah.johnson@techcorp.com",
    assessmentId: "assess_001",
    aiAnalysis: {
      classification: "AUDIT_REPORT",
      confidence: 0.93,
      description: "Quarterly vulnerability assessment report documenting network scanning results, identified vulnerabilities, risk ratings, and remediation timeline.",
      extractedMetadata: {
        documentType: "Vulnerability Report",
        reportPeriod: "Q4 2024",
        totalAssets: "347",
        criticalVulns: "12",
        highVulns: "34"
      },
      nistMappings: [
        { controlId: "ID.RA-01", confidence: 0.96, rationale: "Report demonstrates asset vulnerability identification processes" },
        { controlId: "DE.CM-01", confidence: 0.89, rationale: "Shows continuous monitoring and detection capabilities" },
        { controlId: "RS.MI-01", confidence: 0.82, rationale: "Includes incident mitigation and response procedures" }
      ],
      riskFindings: [
        {
          level: "High",
          description: "12 critical vulnerabilities identified with exposure > 30 days",
          recommendation: "Implement accelerated patching process for critical vulnerabilities"
        }
      ]
    }
  },
  {
    id: "evidence_003",
    filename: "Incident_Response_Playbook.docx",
    originalName: "Incident Response Playbook 2025.docx",
    size: "1.8 MB", 
    type: "DOCX",
    uploadedAt: "2025-01-23T16:20:00Z",
    uploadedBy: "john.doe@techcorp.com",
    assessmentId: "assess_001",
    aiAnalysis: {
      classification: "PROCEDURE_DOCUMENT",
      confidence: 0.91,
      description: "Detailed incident response procedures and playbooks covering detection, analysis, containment, eradication, recovery, and lessons learned.",
      extractedMetadata: {
        documentType: "Procedure",
        version: "3.0",
        lastUpdated: "2025-01-15",
        scope: "Enterprise-wide"
      },
      nistMappings: [
        { controlId: "RS.RP-01", confidence: 0.94, rationale: "Comprehensive incident response planning documentation" },
        { controlId: "RS.CO-01", confidence: 0.87, rationale: "Defines communication procedures during incidents" },
        { controlId: "RS.AN-01", confidence: 0.90, rationale: "Includes detailed incident analysis procedures" }
      ],
      riskFindings: [
        {
          level: "Low",
          description: "Playbook does not address supply chain incident scenarios",
          recommendation: "Add specific procedures for third-party security incidents"
        }
      ]
    }
  }
];

export const mockDashboardMetrics = {
  organizationOverview: {
    totalAssessments: 8,
    activeAssessments: 3,
    completedAssessments: 4,
    averageComplianceScore: 72,
    criticalFindings: 5,
    lastAssessmentDate: "2025-01-25"
  },
  frameworkCoverage: {
    nistFunctions: [
      { function: "Govern", coverage: 78, score: 2.8, status: "Good" },
      { function: "Identify", coverage: 85, score: 3.2, status: "Good" }, 
      { function: "Protect", coverage: 67, score: 2.4, status: "Needs Improvement" },
      { function: "Detect", coverage: 89, score: 3.5, status: "Excellent" },
      { function: "Respond", coverage: 72, score: 2.9, status: "Good" },
      { function: "Recover", coverage: 45, score: 1.8, status: "Needs Improvement" }
    ]
  },
  trendData: {
    complianceOverTime: [
      { month: "Sept 2024", score: 58 },
      { month: "Oct 2024", score: 62 },
      { month: "Nov 2024", score: 65 },
      { month: "Dec 2024", score: 69 },
      { month: "Jan 2025", score: 72 }
    ],
    evidenceVolume: [
      { month: "Sept 2024", count: 23 },
      { month: "Oct 2024", count: 31 },
      { month: "Nov 2024", count: 28 },
      { month: "Dec 2024", count: 45 },
      { month: "Jan 2025", count: 52 }
    ]
  },
  aiInsights: {
    documentsAnalyzed: 156,
    averageConfidence: 0.89,
    topClassifications: [
      { type: "Policy Document", count: 34, percentage: 22 },
      { type: "Procedure Document", count: 28, percentage: 18 },
      { type: "Audit Report", count: 25, percentage: 16 },
      { type: "Risk Assessment", count: 19, percentage: 12 },
      { type: "Training Material", count: 15, percentage: 10 }
    ],
    riskDistribution: {
      critical: 8,
      high: 23, 
      medium: 41,
      low: 84
    }
  }
};

export const mockTeamMembers = [
  {
    id: "user_001",
    name: "John Doe",
    email: "john.doe@techcorp.com", 
    role: "Assessment Manager",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=face",
    status: "Active",
    lastLogin: "2025-01-26T09:15:00Z",
    assessmentsAssigned: 3
  },
  {
    id: "user_002", 
    name: "Sarah Johnson",
    email: "sarah.johnson@techcorp.com",
    role: "Standard User",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=64&h=64&fit=crop&crop=face",
    status: "Active", 
    lastLogin: "2025-01-26T11:30:00Z",
    assessmentsAssigned: 2
  },
  {
    id: "user_003",
    name: "Mike Wilson", 
    email: "mike.wilson@techcorp.com",
    role: "Auditor",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=face",
    status: "Active",
    lastLogin: "2025-01-25T16:45:00Z", 
    assessmentsAssigned: 1
  },
  {
    id: "user_004",
    name: "Lisa Chen",
    email: "lisa.chen@techcorp.com",
    role: "Organization Admin",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop&crop=face",
    status: "Active",
    lastLogin: "2025-01-26T08:20:00Z",
    assessmentsAssigned: 0
  }
];

export const mockNistControls = [
  {
    id: "GV.OC-01",
    function: "GOVERN",
    title: "Organizational mission",
    description: "The organizational mission is understood and informs cybersecurity risk management",
    status: "Compliant",
    score: 3,
    evidenceCount: 2,
    lastUpdated: "2025-01-25",
    comments: "Mission statement clearly defines cybersecurity priorities",
    aiSuggestions: []
  },
  {
    id: "GV.RM-01", 
    function: "GOVERN",
    title: "Risk management strategy",
    description: "A risk management strategy is established and informs cybersecurity risk management",
    status: "In Progress",
    score: 1,
    evidenceCount: 1,
    lastUpdated: "2025-01-25",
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
    score: 4,
    evidenceCount: 3,
    lastUpdated: "2025-01-26",
    comments: "Comprehensive vulnerability management program in place",
    aiSuggestions: []
  },
  {
    id: "PR.AA-01",
    function: "PROTECT",
    title: "Identities and credentials",
    description: "Identities and credentials are issued, managed, verified, revoked, and audited",
    status: "Partially Compliant", 
    score: 2,
    evidenceCount: 2,
    lastUpdated: "2025-01-24",
    comments: "Need to update privileged account management procedures",
    aiSuggestions: [
      "Document privileged access review process",
      "Update credential lifecycle management policy"
    ]
  },
  {
    id: "DE.CM-01",
    function: "DETECT",
    title: "Network monitoring",
    description: "Networks and network communications are monitored to detect potential cybersecurity events",
    status: "Compliant",
    score: 3,
    evidenceCount: 4,
    lastUpdated: "2025-01-26",
    comments: "Comprehensive network monitoring in place",
    aiSuggestions: []
  },
  {
    id: "RS.RP-01",
    function: "RESPOND",
    title: "Response planning",
    description: "A response plan is executed during or after an incident",
    status: "Partially Compliant",
    score: 2,
    evidenceCount: 1,
    lastUpdated: "2025-01-23",
    comments: "Response plan needs updating for cloud environments",
    aiSuggestions: [
      "Update incident response procedures for cloud services",
      "Add automated response capabilities"
    ]
  }
];

export const mockAIStatus = {
  serviceStatus: "Operational",
  lastHealthCheck: "2025-01-26T12:00:00Z",
  uptime: "99.97%",
  currentModel: "gpt-4o",
  processingQueue: 3,
  avgProcessingTime: "45 seconds",
  dailyAnalyses: 127,
  monthlyUsage: {
    tokensUsed: "1.2M",
    documentsProcessed: 1247,
    averageAccuracy: "91.3%"
  },
  capabilities: [
    "Document Classification",
    "NIST Control Mapping", 
    "Risk Assessment",
    "Gap Analysis",
    "Remediation Recommendations"
  ]
};