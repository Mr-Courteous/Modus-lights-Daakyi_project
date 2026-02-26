import React from 'react';
import { FileText, TrendingUp, AlertTriangle, CheckCircle, Download, Calendar } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

const ExecutiveSummary = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Executive Summary Reports
              </h1>
              <p className="text-lg text-gray-600">
                High-level compliance reports for executive leadership
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Badge className="bg-purple-100 text-purple-800 border-purple-200 text-sm px-3 py-1">
                Admin Only
              </Badge>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Download className="h-4 w-4 mr-2" />
                Export All
              </Button>
            </div>
          </div>
        </div>

        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Generated Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">156</div>
              <p className="text-xs text-green-600">+12 this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Executive Views</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">89</div>
              <p className="text-xs text-blue-600">Leadership access</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Critical Issues</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">7</div>
              <p className="text-xs text-red-600">Escalated to C-Suite</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Compliance Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">87%</div>
              <p className="text-xs text-green-600">Above industry avg</p>
            </CardContent>
          </Card>
        </div>

        {/* Executive Reports List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <span>Latest Executive Reports</span>
              </CardTitle>
              <CardDescription>
                Recently generated reports for leadership review
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    title: 'Q1 2025 Compliance Overview',
                    framework: 'Multi-Framework',
                    generated: '2 days ago',
                    status: 'Ready for Review',
                    priority: 'high'
                  },
                  {
                    title: 'ISO 27001 Annual Assessment',
                    framework: 'ISO 27001',
                    generated: '1 week ago',
                    status: 'Executive Approved',
                    priority: 'medium'
                  },
                  {
                    title: 'SOC 2 Type II Readiness',
                    framework: 'SOC 2',
                    generated: '2 weeks ago',
                    status: 'Under Review',
                    priority: 'high'
                  },
                  {
                    title: 'NIST CSF Implementation Status',
                    framework: 'NIST',
                    generated: '3 weeks ago',
                    status: 'Final Report',
                    priority: 'low'
                  }
                ].map((report, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{report.title}</h3>
                      <p className="text-sm text-gray-600">{report.framework}</p>
                      <p className="text-xs text-gray-500 mt-1">Generated {report.generated}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge className={
                        report.priority === 'high' 
                          ? 'bg-red-100 text-red-800 border-red-200'
                          : report.priority === 'medium'
                          ? 'bg-orange-100 text-orange-800 border-orange-200'
                          : 'bg-green-100 text-green-800 border-green-200'
                      }>
                        {report.status}
                      </Badge>
                      <Button variant="outline" size="sm">
                        <Download className="h-3 w-3 mr-1" />
                        PDF
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-purple-600" />
                <span>Scheduled Reports</span>
              </CardTitle>
              <CardDescription>
                Upcoming automated executive report generation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    title: 'Monthly Compliance Dashboard',
                    schedule: 'Every 1st Monday',
                    next: 'Feb 3, 2025',
                    recipients: 5,
                    frameworks: ['ISO 27001', 'SOC 2', 'NIST']
                  },
                  {
                    title: 'Quarterly Risk Assessment',
                    schedule: 'Every Quarter',
                    next: 'Mar 15, 2025',
                    recipients: 8,
                    frameworks: ['Multi-Framework']
                  },
                  {
                    title: 'Annual Compliance Review',
                    schedule: 'Yearly',
                    next: 'Dec 31, 2025',
                    recipients: 12,
                    frameworks: ['All Frameworks']
                  }
                ].map((schedule, index) => (
                  <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{schedule.title}</h3>
                      <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                        {schedule.recipients} Recipients
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{schedule.schedule}</p>
                    <p className="text-xs text-gray-500">Next: {schedule.next}</p>
                    <p className="text-xs text-blue-600 mt-1">
                      Frameworks: {schedule.frameworks.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Generate and manage executive reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button className="h-16 bg-blue-600 hover:bg-blue-700 text-white">
                <div className="text-center">
                  <FileText className="h-6 w-6 mx-auto mb-1" />
                  <div className="text-sm">Generate Custom Report</div>
                </div>
              </Button>
              <Button className="h-16 bg-green-600 hover:bg-green-700 text-white">
                <div className="text-center">
                  <TrendingUp className="h-6 w-6 mx-auto mb-1" />
                  <div className="text-sm">Quarterly Summary</div>
                </div>
              </Button>
              <Button className="h-16 bg-purple-600 hover:bg-purple-700 text-white">
                <div className="text-center">
                  <Calendar className="h-6 w-6 mx-auto mb-1" />
                  <div className="text-sm">Schedule New Report</div>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ExecutiveSummary;