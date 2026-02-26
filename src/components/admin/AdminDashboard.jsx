import React from 'react';
import { Gauge, TrendingUp, Users, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

const AdminDashboard = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Real-time Compliance Scores
              </h1>
              <p className="text-lg text-gray-600">
                Administrative overview of all compliance activities and metrics
              </p>
            </div>
            <Badge className="bg-green-100 text-green-800 border-green-200 text-sm px-3 py-1">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Live Updates</span>
              </div>
            </Badge>
          </div>
        </div>

        {/* Compliance Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Overall Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Gauge className="h-8 w-8 text-blue-600" />
                <div>
                  <div className="text-2xl font-bold text-gray-900">87%</div>
                  <p className="text-xs text-green-600">+5% from last month</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Active Frameworks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <FileText className="h-8 w-8 text-purple-600" />
                <div>
                  <div className="text-2xl font-bold text-gray-900">12</div>
                  <p className="text-xs text-blue-600">ISO 27001, NIST, SOC2</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Critical Findings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-8 w-8 text-red-600" />
                <div>
                  <div className="text-2xl font-bold text-gray-900">3</div>
                  <p className="text-xs text-red-600">Requires immediate attention</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Users Active</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Users className="h-8 w-8 text-green-600" />
                <div>
                  <div className="text-2xl font-bold text-gray-900">24</div>
                  <p className="text-xs text-green-600">Online now</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Real-time Dashboard Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <span>Compliance Trends</span>
              </CardTitle>
              <CardDescription>
                Real-time compliance score changes across all frameworks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { framework: 'ISO 27001', score: '92%', change: '+3%', status: 'improving' },
                  { framework: 'NIST CSF', score: '89%', change: '+7%', status: 'improving' },
                  { framework: 'SOC 2 Type II', score: '85%', change: '-1%', status: 'declining' },
                  { framework: 'PCI DSS', score: '81%', change: '+5%', status: 'improving' }
                ].map((item) => (
                  <div key={item.framework} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{item.framework}</p>
                      <p className="text-sm text-gray-600">{item.score}</p>
                    </div>
                    <Badge className={
                      item.status === 'improving' 
                        ? 'bg-green-100 text-green-800 border-green-200' 
                        : 'bg-red-100 text-red-800 border-red-200'
                    }>
                      {item.change}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span>Recent Admin Activities</span>
              </CardTitle>
              <CardDescription>
                Latest administrative actions and system events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { action: 'User Created', details: 'Sarah Martinez added as Auditor', time: '2 min ago', type: 'user' },
                  { action: 'Framework Updated', details: 'ISO 27001 control mapping completed', time: '15 min ago', type: 'framework' },
                  { action: 'Assessment Approved', details: 'NIST CSF Q1 assessment approved', time: '1 hour ago', type: 'assessment' },
                  { action: 'Evidence Uploaded', details: 'Network security policy documents', time: '2 hours ago', type: 'evidence' }
                ].map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{activity.action}</p>
                      <p className="text-sm text-gray-600">{activity.details}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;