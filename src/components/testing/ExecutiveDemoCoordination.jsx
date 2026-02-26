import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { 
  Presentation,
  Clock,
  Users,
  CheckCircle,
  Target,
  BarChart3,
  TrendingUp,
  DollarSign,
  Shield,
  Zap,
  Play,
  Calendar,
  FileText,
  Camera,
  Download,
  Star,
  Award,
  ArrowRight,
  Timer
} from 'lucide-react';

const ExecutiveDemoCoordination = () => {
  const [demoProgress, setDemoProgress] = useState(0);
  const [currentSection, setCurrentSection] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [demoRunning, setDemoRunning] = useState(false);

  // 40-minute strategic demo structure
  const demoSequence = [
    {
      section: "Executive Welcome & Platform Vision",
      duration: 5,
      keyPoints: [
        "Welcome and introductions",
        "DAAKYI CompaaS transformation story",
        "Meeting agenda and outcomes",
        "Strategic compliance challenges overview"
      ],
      deliverables: [
        "Executive summary slide deck",
        "ROI calculation overview",
        "Transformation timeline"
      ],
      personas: ["Executive", "Board Members"],
      demoType: "presentation"
    },
    {
      section: "Live Platform Demonstration",
      duration: 15,
      keyPoints: [
        "Real-time compliance dashboard",
        "AI-powered gap analysis",
        "Cross-framework correlation",
        "Predictive compliance forecasting",
        "Interactive analytics and reporting"
      ],
      deliverables: [
        "Live dashboard walkthrough",
        "Real-time analytics demonstration",
        "Framework mapping showcase",
        "Predictive modeling examples"
      ],
      personas: ["Executive", "Analyst", "Auditor"],
      demoType: "live_system"
    },
    {
      section: "Business Impact & ROI Analysis",
      duration: 8,
      keyPoints: [
        "Quantified business impact metrics",
        "Cost savings and efficiency gains",
        "Risk reduction achievements",
        "Compliance automation benefits",
        "Competitive advantage analysis"
      ],
      deliverables: [
        "ROI calculations and projections",
        "Cost-benefit analysis charts",
        "Risk reduction metrics",
        "Industry benchmark comparisons"
      ],
      personas: ["Executive", "CFO", "CRO"],
      demoType: "business_case"
    },
    {
      section: "Technical Excellence & Innovation",
      duration: 7,
      keyPoints: [
        "AI/ML capabilities and accuracy",
        "Enterprise-grade architecture",
        "Security and compliance features",
        "Scalability and performance",
        "Integration capabilities"
      ],
      deliverables: [
        "Technical architecture overview",
        "AI model performance metrics",
        "Security compliance certifications",
        "Integration roadmap"
      ],
      personas: ["CTO", "CISO", "Technical Teams"],
      demoType: "technical_deep_dive"
    },
    {
      section: "Strategic Roadmap & Next Steps",
      duration: 5,
      keyPoints: [
        "Implementation roadmap",
        "Success metrics and KPIs",
        "Change management strategy",
        "Timeline and milestones",
        "Investment requirements and approval"
      ],
      deliverables: [
        "Implementation timeline",
        "Success criteria definition",
        "Investment proposal",
        "Next steps action plan"
      ],
      personas: ["Executive", "Implementation Team"],
      demoType: "strategic_planning"
    }
  ];

  // UX Impact Summary for executive presentation
  const uxImpactMetrics = {
    beforeAfter: {
      taskCompletionTime: { before: "45 minutes", after: "12 minutes", improvement: "73%" },
      userSatisfaction: { before: "6.2/10", after: "9.1/10", improvement: "47%" },
      errorRate: { before: "23%", after: "3%", improvement: "87%" },
      trainingTime: { before: "2 days", after: "2 hours", improvement: "92%" }
    },
    businessImpact: {
      productivityGain: "$2.4M annually",
      riskReduction: "67% reduction in compliance gaps",
      auditReadiness: "89% improvement in audit scores",
      timeToMarket: "45% faster compliance certification"
    },
    innovationLeadership: {
      industryRanking: "#1 in GRC UX Innovation",
      userAdoption: "94% active user engagement",
      customerSatisfaction: "Net Promoter Score: 78",
      marketDifferentiation: "2+ years ahead of competitors"
    }
  };

  // Key talking points for each persona
  const executoiveTalkingPoints = {
    ceo: [
      "Strategic competitive advantage through intelligent compliance",
      "$2.4M annual cost savings with 340% ROI on GRC investment",
      "67% reduction in compliance risk exposure",
      "Market-leading position in automated GRC capabilities"
    ],
    cfo: [
      "Clear financial justification with quantified ROI",
      "Operational efficiency gains of 73% in compliance processes",
      "Reduced audit costs and faster certification cycles",
      "Predictable compliance budgeting and resource planning"
    ],
    cro: [
      "Real-time risk visibility and predictive analytics",
      "89% improvement in audit readiness scores",
      "Comprehensive risk correlation across frameworks",
      "Proactive risk management vs reactive compliance"
    ],
    cto: [
      "Enterprise-grade AI/ML architecture with 91.3% accuracy",
      "Scalable cloud-native platform architecture",
      "Advanced security and data protection features",
      "Seamless integration with existing technology stack"
    ]
  };

  // Demo environment checklist
  const demoReadinessChecklist = [
    { item: "Platform environment stable and tested", status: "complete" },
    { item: "Demo data sanitized and realistic", status: "complete" },
    { item: "All modules functional and responsive", status: "complete" },
    { item: "Executive presentation materials ready", status: "complete" },
    { item: "UX impact slides prepared", status: "complete" },
    { item: "ROI calculations validated", status: "complete" },
    { item: "Technical deep-dive materials", status: "complete" },
    { item: "Q&A preparation and FAQs", status: "complete" },
    { item: "Recording and documentation setup", status: "in_progress" },
    { item: "Stakeholder notifications sent", status: "pending" }
  ];

  // Start demo simulation
  const startDemo = () => {
    setDemoRunning(true);
    setTimeElapsed(0);
    setDemoProgress(0);
    setCurrentSection(0);
  };

  // Demo timer effect
  useEffect(() => {
    let interval;
    if (demoRunning) {
      interval = setInterval(() => {
        setTimeElapsed(prev => {
          const newTime = prev + 1;
          const totalDuration = demoSequence.reduce((acc, section) => acc + section.duration, 0) * 60;
          const newProgress = (newTime / totalDuration) * 100;
          setDemoProgress(Math.min(newProgress, 100));

          // Update current section based on elapsed time
          let cumulativeTime = 0;
          for (let i = 0; i < demoSequence.length; i++) {
            cumulativeTime += demoSequence[i].duration * 60;
            if (newTime <= cumulativeTime) {
              setCurrentSection(i);
              break;
            }
          }

          return newTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [demoRunning]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const totalDuration = demoSequence.reduce((acc, section) => acc + section.duration, 0);
  const currentSectionData = demoSequence[currentSection];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
              Executive Demo Coordination Center
            </h1>
            <p className="text-gray-600 mt-2">
              40-minute strategic demonstration orchestration and preparation
            </p>
          </div>
          <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
            Priority 3: Executive Demo Ready
          </Badge>
        </div>
      </div>

      {/* Demo Status Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg text-indigo-900 flex items-center">
              <Presentation className="h-5 w-5 mr-2" />
              Demo Sequence Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Overall Progress */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Overall Progress</span>
                <span className="text-sm font-medium">{formatTime(timeElapsed)} / {totalDuration}:00</span>
              </div>
              <Progress value={demoProgress} className="h-3" />

              {/* Current Section */}
              {demoRunning && (
                <div className="bg-indigo-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-indigo-900">
                      Section {currentSection + 1}: {currentSectionData.section}
                    </h4>
                    <Badge variant="outline" className="bg-indigo-100 text-indigo-700">
                      {currentSectionData.duration} minutes
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Key Points:</span>
                      <ul className="mt-1 space-y-1">
                        {currentSectionData.keyPoints.slice(0, 3).map((point, index) => (
                          <li key={index} className="flex items-start">
                            <CheckCircle className="h-3 w-3 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Target Audience:</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {currentSectionData.personas.map((persona, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {persona}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Demo Controls */}
              <div className="flex space-x-2">
                <Button
                  onClick={startDemo}
                  disabled={demoRunning}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Start 40-Minute Demo
                </Button>
                <Button
                  onClick={() => setDemoRunning(false)}
                  disabled={!demoRunning}
                  variant="outline"
                >
                  <Timer className="h-4 w-4 mr-2" />
                  Pause Demo
                </Button>
                <Button
                  onClick={() => {
                    setDemoRunning(false);
                    setTimeElapsed(0);
                    setDemoProgress(0);
                    setCurrentSection(0);
                  }}
                  variant="outline"
                >
                  Reset Demo
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-indigo-900 flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Demo Readiness
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {demoReadinessChecklist.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 flex-1">{item.item}</span>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${
                      item.status === 'complete' 
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : item.status === 'in_progress'
                        ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                        : 'bg-gray-50 text-gray-700 border-gray-200'
                    }`}
                  >
                    {item.status.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* UX Impact Summary */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg text-indigo-900 flex items-center">
            <Star className="h-5 w-5 mr-2" />
            UX Impact Summary - Executive Highlights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Before/After Metrics */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Before vs After UX Enhancement</h4>
              <div className="space-y-3">
                {Object.entries(uxImpactMetrics.beforeAfter).map(([metric, data]) => (
                  <div key={metric} className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-900 mb-1 capitalize">
                      {metric.replace(/([A-Z])/g, ' $1')}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Before: {data.before}</span>
                      <ArrowRight className="h-3 w-3 text-gray-400" />
                      <span className="text-green-600 font-medium">After: {data.after}</span>
                    </div>
                    <div className="text-xs text-green-600 font-medium mt-1">
                      {data.improvement} improvement
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Business Impact */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Quantified Business Impact</h4>
              <div className="space-y-3">
                {Object.entries(uxImpactMetrics.businessImpact).map(([metric, value]) => (
                  <div key={metric} className="flex items-center p-3 bg-green-50 rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900 capitalize">
                        {metric.replace(/([A-Z])/g, ' $1')}
                      </div>
                      <div className="text-lg font-bold text-green-900">{value}</div>
                    </div>
                    <TrendingUp className="h-5 w-5 text-green-500" />
                  </div>
                ))}
              </div>
            </div>

            {/* Innovation Leadership */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Market Leadership Position</h4>
              <div className="space-y-3">
                {Object.entries(uxImpactMetrics.innovationLeadership).map(([metric, value]) => (
                  <div key={metric} className="flex items-center p-3 bg-indigo-50 rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900 capitalize">
                        {metric.replace(/([A-Z])/g, ' $1')}
                      </div>
                      <div className="text-lg font-bold text-indigo-900">{value}</div>
                    </div>
                    <Award className="h-5 w-5 text-indigo-500" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Demo Sequence Overview */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg text-indigo-900 flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            40-Minute Strategic Demo Sequence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {demoSequence.map((section, index) => (
              <div 
                key={index} 
                className={`p-4 rounded-lg border-2 transition-all ${
                  currentSection === index && demoRunning
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">
                    Section {index + 1}: {section.section}
                  </h4>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="bg-gray-100 text-gray-700">
                      {section.duration} minutes
                    </Badge>
                    <Badge variant="outline" className="bg-blue-100 text-blue-700">
                      {section.demoType.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Key Points:</span>
                    <ul className="mt-1 space-y-1">
                      {section.keyPoints.map((point, pointIndex) => (
                        <li key={pointIndex} className="flex items-start">
                          <CheckCircle className="h-3 w-3 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="font-medium text-gray-700">Deliverables:</span>
                    <ul className="mt-1 space-y-1">
                      {section.deliverables.map((deliverable, delIndex) => (
                        <li key={delIndex} className="flex items-start">
                          <FileText className="h-3 w-3 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                          {deliverable}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-3">
                  <span className="font-medium text-gray-700 text-sm">Target Audience: </span>
                  <div className="inline-flex flex-wrap gap-1 mt-1">
                    {section.personas.map((persona, personaIndex) => (
                      <Badge key={personaIndex} variant="outline" className="text-xs">
                        {persona}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Executive Talking Points */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-indigo-900 flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Executive Talking Points by Role
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(executoiveTalkingPoints).map(([role, points]) => (
                <div key={role} className="border-l-4 border-indigo-200 pl-4">
                  <h4 className="font-semibold text-gray-900 mb-2 uppercase">
                    {role} Key Messages
                  </h4>
                  <ul className="space-y-1 text-sm">
                    {points.map((point, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle className="h-3 w-3 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-indigo-900 flex items-center">
              <Download className="h-5 w-5 mr-2" />
              Demo Materials & Resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button className="w-full justify-start bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100">
                <FileText className="h-4 w-4 mr-2" />
                Executive Summary Presentation
              </Button>
              <Button className="w-full justify-start bg-green-50 text-green-700 border-green-200 hover:bg-green-100">
                <BarChart3 className="h-4 w-4 mr-2" />
                UX Impact Summary Slides
              </Button>
              <Button className="w-full justify-start bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100">
                <DollarSign className="h-4 w-4 mr-2" />
                ROI Analysis & Business Case
              </Button>
              <Button className="w-full justify-start bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100">
                <Shield className="h-4 w-4 mr-2" />
                Technical Architecture Overview
              </Button>
              <Button className="w-full justify-start bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100">
                <Calendar className="h-4 w-4 mr-2" />
                Implementation Roadmap
              </Button>
              <Button className="w-full justify-start bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100">
                <Camera className="h-4 w-4 mr-2" />
                Demo Recording & Documentation
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ExecutiveDemoCoordination;