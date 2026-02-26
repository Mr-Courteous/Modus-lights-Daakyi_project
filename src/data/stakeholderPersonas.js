// DAAKYI CompaaS - Stakeholder Persona Testing Data
// Priority 1: Stakeholder User Testing Setup

export const stakeholderPersonas = {
  // EXECUTIVE PERSONA - C-Suite, Board Members, Senior Leadership
  executive: {
    id: "exec_001",
    name: "Patricia Williams",
    email: "patricia.williams@techcorp.com",
    title: "Chief Risk Officer (CRO)",
    organization: "TechCorp Inc",
    role: "Executive",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=64&h=64&fit=crop&crop=face",
    permissions: [
      "view_executive_dashboard",
      "view_risk_analytics", 
      "approve_budgets",
      "view_strategic_reports",
      "access_board_reports"
    ],
    preferences: {
      defaultView: "executive_dashboard",
      preferredMetrics: ["overall_risk_score", "compliance_percentage", "business_impact", "cost_savings"],
      reportFormat: "executive_summary",
      notificationLevel: "critical_only",
      dashboardLayout: "high_level_kpis"
    },
    responsibilities: [
      "Strategic risk oversight",
      "Budget approval and allocation", 
      "Board reporting and communication",
      "Regulatory compliance oversight",
      "Executive decision making"
    ],
    keyQuestions: [
      "What is our overall compliance posture?",
      "What are the top 3 risks threatening our business?",
      "How much are we spending on compliance initiatives?",
      "What is our ROI on security investments?",
      "Are we prepared for our upcoming audit?"
    ]
  },

  // ANALYST PERSONA - Compliance Analysts, Risk Analysts, GRC Specialists
  analyst: {
    id: "analyst_001", 
    name: "David Rodriguez",
    email: "david.rodriguez@techcorp.com",
    title: "Senior Compliance Analyst",
    organization: "TechCorp Inc",
    role: "Analyst",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=face",
    permissions: [
      "create_assessments",
      "upload_evidence", 
      "view_detailed_analytics",
      "generate_reports",
      "manage_frameworks",
      "conduct_gap_analysis",
      "track_remediation"
    ],
    preferences: {
      defaultView: "analytics_dashboard",
      preferredMetrics: ["control_coverage", "gap_analysis", "evidence_quality", "remediation_progress"],
      reportFormat: "detailed_analysis",
      notificationLevel: "all_updates",
      dashboardLayout: "detailed_analytics"
    },
    responsibilities: [
      "Framework assessment and mapping",
      "Gap analysis and identification",
      "Evidence collection and review",
      "Control testing and validation", 
      "Detailed reporting and analysis"
    ],
    keyQuestions: [
      "Which controls are failing or at risk?",
      "What evidence gaps need to be addressed?",
      "How are we performing against industry benchmarks?",
      "What are the trends in our compliance metrics?",
      "Which frameworks need immediate attention?"
    ]
  },

  // AUDITOR PERSONA - Internal Auditors, External Auditors, Assessors
  auditor: {
    id: "auditor_001",
    name: "Jennifer Chen",
    email: "jennifer.chen@auditfirm.com", 
    title: "Senior IT Auditor",
    organization: "CyberAudit Partners",
    role: "Auditor",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=64&h=64&fit=crop&crop=face",
    permissions: [
      "view_audit_packages",
      "review_evidence",
      "validate_controls",
      "generate_audit_reports",
      "access_audit_trail",
      "export_findings"
    ],
    preferences: {
      defaultView: "audit_preparation",
      preferredMetrics: ["evidence_sufficiency", "control_effectiveness", "audit_readiness", "finding_severity"],
      reportFormat: "audit_findings",
      notificationLevel: "findings_only", 
      dashboardLayout: "audit_focused"
    },
    responsibilities: [
      "Independent control testing",
      "Evidence sufficiency validation",
      "Audit finding documentation",
      "Risk assessment validation",
      "Compliance verification"
    ],
    keyQuestions: [
      "Is there sufficient evidence for each control?",
      "Are the controls operating effectively?",
      "What findings need to be documented?",
      "How audit-ready is the organization?", 
      "What are the priority remediation items?"
    ]
  }
};

// Multi-Framework Testing Scenarios
export const frameworkTestScenarios = {
  iso27001: {
    frameworkId: "iso27001_2022",
    frameworkName: "ISO/IEC 27001:2022",
    totalControls: 93,
    testControls: [
      {
        id: "A.5.1.1",
        name: "Information security policies",
        status: "implemented",
        maturityLevel: 3,
        evidenceCount: 4,
        riskLevel: "low"
      },
      {
        id: "A.8.1.1", 
        name: "Inventory of assets",
        status: "partially_implemented",
        maturityLevel: 2,
        evidenceCount: 2,
        riskLevel: "medium"
      },
      {
        id: "A.12.6.1",
        name: "Management of technical vulnerabilities",
        status: "needs_improvement",
        maturityLevel: 1,
        evidenceCount: 1,
        riskLevel: "high"
      }
    ],
    compliancePercentage: 67.2,
    lastAssessment: "2025-01-15",
    nextAudit: "2025-08-15"
  },

  nistcsf: {
    frameworkId: "nist_csf_v2",
    frameworkName: "NIST CSF v2.0", 
    totalControls: 106,
    testControls: [
      {
        id: "GV.OC-01",
        name: "Organizational mission",
        status: "implemented",
        maturityLevel: 4,
        evidenceCount: 3,
        riskLevel: "low"
      },
      {
        id: "PR.AC-01",
        name: "Identity and access management",
        status: "partially_implemented", 
        maturityLevel: 2,
        evidenceCount: 2,
        riskLevel: "medium"
      },
      {
        id: "DE.CM-01",
        name: "Network monitoring",
        status: "implemented",
        maturityLevel: 3,
        evidenceCount: 5,
        riskLevel: "low"
      }
    ],
    compliancePercentage: 73.6,
    lastAssessment: "2025-01-20",
    nextAudit: "2025-06-30"
  },

  soc2: {
    frameworkId: "soc2_tsc",
    frameworkName: "SOC 2 Type II",
    totalControls: 64,
    testControls: [
      {
        id: "CC1.1",
        name: "Control environment", 
        status: "implemented",
        maturityLevel: 3,
        evidenceCount: 4,
        riskLevel: "low"
      },
      {
        id: "CC6.1",
        name: "Logical and physical access",
        status: "needs_improvement",
        maturityLevel: 1,
        evidenceCount: 1,
        riskLevel: "high"
      },
      {
        id: "A1.1",
        name: "Availability commitments",
        status: "partially_implemented",
        maturityLevel: 2,
        evidenceCount: 3,
        riskLevel: "medium"
      }
    ],
    compliancePercentage: 59.4,
    lastAssessment: "2025-01-10", 
    nextAudit: "2025-09-15"
  }
};

// Cross-Device Testing Configurations
export const deviceTestConfigurations = {
  desktop: {
    device: "Desktop",
    resolution: "1920x1080",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    features: ["full_functionality", "multi_tab_support", "detailed_analytics", "bulk_operations"],
    testScenarios: [
      "Complete assessment workflow",
      "Bulk evidence upload", 
      "Advanced analytics dashboard",
      "Multi-framework comparison",
      "Executive reporting"
    ]
  },

  tablet: {
    device: "Tablet", 
    resolution: "768x1024",
    userAgent: "Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X) AppleWebKit/605.1.15",
    features: ["responsive_layout", "touch_interface", "simplified_navigation", "core_functionality"],
    testScenarios: [
      "Mobile assessment completion",
      "Evidence review and approval",
      "Dashboard monitoring", 
      "Report viewing",
      "Quick status updates"
    ]
  },

  mobile: {
    device: "Mobile",
    resolution: "390x844", 
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15",
    features: ["mobile_optimized", "swipe_navigation", "essential_features", "quick_actions"],
    testScenarios: [
      "Status monitoring on-the-go", 
      "Critical alert notifications",
      "Quick evidence capture",
      "Executive summary viewing",
      "Emergency response actions"
    ]
  }
};

// Realistic Compliance Flow Test Scenarios  
export const complianceFlowScenarios = {
  // ASSESS Phase Testing
  assess: {
    phase: "ASSESS",
    description: "Initial compliance posture assessment",
    duration: "2-4 weeks",
    keyActivities: [
      "Framework selection and scoping",
      "Initial gap identification", 
      "Stakeholder interviews",
      "Documentation review",
      "Risk assessment"
    ],
    testScenarios: [
      {
        scenario: "New Framework Assessment",
        persona: "analyst",
        steps: [
          "Create new ISO 27001 assessment",
          "Define scope and business units",
          "Upload initial documentation",
          "Run AI-powered gap analysis", 
          "Review preliminary findings"
        ],
        expectedOutcomes: [
          "Assessment created successfully",
          "Initial gap report generated",
          "Risk areas identified",
          "Evidence requirements defined"
        ]
      }
    ]
  },

  // MAP Phase Testing
  map: {
    phase: "MAP",
    description: "Framework correlation and control inheritance",
    duration: "1-2 weeks", 
    keyActivities: [
      "Cross-framework mapping",
      "Control inheritance analysis",
      "Dependency identification",
      "Resource allocation planning"
    ],
    testScenarios: [
      {
        scenario: "Multi-Framework Correlation",
        persona: "analyst", 
        steps: [
          "Access Framework Mapper",
          "Select NIST CSF and ISO 27001",
          "Run correlation analysis",
          "Review inheritance relationships",
          "Export mapping report"
        ],
        expectedOutcomes: [
          "Framework correlation completed",
          "Control inheritance identified", 
          "Dependency mapping generated",
          "Resource optimization recommendations"
        ]
      }
    ]
  },

  // ANALYZE Phase Testing
  analyze: {
    phase: "ANALYZE", 
    description: "Advanced analytics and predictive modeling",
    duration: "1 week",
    keyActivities: [
      "Gap severity analysis",
      "Business impact assessment",
      "Predictive compliance forecasting",
      "Risk interdependency modeling"
    ],
    testScenarios: [
      {
        scenario: "Predictive Analytics Review",
        persona: "executive",
        steps: [
          "Access Gap Severity Analytics",
          "Generate compliance forecast",
          "Review business impact assessment", 
          "Analyze interdependency models",
          "Review executive summary"
        ],
        expectedOutcomes: [
          "6-month compliance forecast",
          "Business impact quantified",
          "Critical path identified",
          "Investment recommendations"
        ]
      }
    ]
  },

  // REPORT Phase Testing
  report: {
    phase: "REPORT",
    description: "Audit preparation and stakeholder reporting", 
    duration: "1-2 weeks",
    keyActivities: [
      "Audit package generation", 
      "Evidence bundling",
      "Stakeholder report creation",
      "Executive presentation preparation"
    ],
    testScenarios: [
      {
        scenario: "Executive Board Reporting",
        persona: "executive",
        steps: [
          "Access Audit Preparation",
          "Generate executive summary",
          "Create board presentation",
          "Export comprehensive package",
          "Schedule stakeholder review"
        ],
        expectedOutcomes: [
          "Executive summary created",
          "Board-ready presentation",
          "Audit package exported", 
          "Stakeholder buy-in achieved"
        ]
      }
    ]
  }
};

// Real-World Test Data Sets
export const realisticTestData = {
  // Enterprise Scenarios
  enterprise: {
    organizationSize: "5000+ employees",
    industry: "Financial Services",
    complianceFrameworks: ["SOX", "PCI DSS", "NIST CSF", "ISO 27001", "GDPR"],
    assessmentVolume: "15-20 concurrent assessments",
    evidenceVolume: "500-1000 documents per assessment",
    userCount: "50+ compliance team members",
    auditFrequency: "Quarterly external, Monthly internal"
  },

  // Mid-Market Scenarios
  midmarket: {
    organizationSize: "500-2000 employees", 
    industry: "Technology/SaaS",
    complianceFrameworks: ["SOC 2", "NIST CSF", "ISO 27001"],
    assessmentVolume: "5-8 concurrent assessments",
    evidenceVolume: "100-300 documents per assessment", 
    userCount: "10-25 compliance team members",
    auditFrequency: "Annual external, Quarterly internal"
  },

  // SMB Scenarios
  smb: {
    organizationSize: "50-500 employees",
    industry: "Healthcare/Manufacturing",
    complianceFrameworks: ["HIPAA", "NIST CSF", "ISO 27001"], 
    assessmentVolume: "2-4 concurrent assessments",
    evidenceVolume: "50-150 documents per assessment",
    userCount: "3-10 compliance team members", 
    auditFrequency: "Annual external, Semi-annual internal"
  }
};

// Performance Benchmarks for Testing
export const performanceBenchmarks = {
  pageLoadTime: {
    target: "< 2 seconds",
    acceptable: "2-4 seconds", 
    unacceptable: "> 4 seconds"
  },
  dashboardRefresh: {
    target: "< 1 second",
    acceptable: "1-3 seconds",
    unacceptable: "> 3 seconds"
  },
  analyticsGeneration: {
    target: "< 5 seconds",
    acceptable: "5-15 seconds",
    unacceptable: "> 15 seconds"
  },
  reportExport: {
    target: "< 10 seconds", 
    acceptable: "10-30 seconds",
    unacceptable: "> 30 seconds"
  }
};

// Integration Test Endpoints
export const integrationTestEndpoints = {
  // Backend API Testing
  backend: [
    "/api/audit-preparation/health",
    "/api/framework-mapper/health", 
    "/api/ai-gap-analysis/health",
    "/api/gap-severity-analytics/health",
    "/api/evidence-linkage/health",
    "/api/milestone-tracking/health"
  ],
  
  // Frontend Route Testing
  frontend: [
    "/dashboard",
    "/audit-preparation",
    "/framework-mapper", 
    "/ai-gap-analysis",
    "/visual-mapping",
    "/control-inheritance",
    "/gap-severity-analytics"
  ]
};

export default {
  stakeholderPersonas,
  frameworkTestScenarios,
  deviceTestConfigurations, 
  complianceFlowScenarios,
  realisticTestData,
  performanceBenchmarks,
  integrationTestEndpoints
};