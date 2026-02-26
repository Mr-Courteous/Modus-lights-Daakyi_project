import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Shield, AlertTriangle, CheckCircle, Clock, Users,
  TrendingUp, TrendingDown, RefreshCw, Eye, Bell, Settings,
  Zap, Target, BarChart3, AlertCircle, XCircle, Minus,
  ChevronRight, Filter, Search, Download, Share2
} from 'lucide-react';

const ControlHealthMonitor = () => {
  const [systemMetrics, setSystemMetrics] = useState(null);
  const [selectedFramework, setSelectedFramework] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [activeAlerts, setActiveAlerts] = useState([]);
  const wsRef = useRef(null);
  const refreshIntervalRef = useRef(null);

  // Framework display configuration
  const frameworkConfig = {
    nist_csf_v2: { name: 'NIST CSF v2.0', color: 'blue', icon: Shield },
    iso_27001_2022: { name: 'ISO 27001:2022', color: 'green', icon: Target },
    soc2_tsc: { name: 'SOC 2 TSC', color: 'purple', icon: BarChart3 },
    gdpr: { name: 'GDPR', color: 'orange', icon: Users }
  };

  // Status configuration
  const statusConfig = {
    completed: { name: 'Completed', color: 'green', icon: CheckCircle },
    in_progress: { name: 'In Progress', color: 'blue', icon: Activity },
    under_review: { name: 'Under Review', color: 'yellow', icon: Eye },
    not_started: { name: 'Not Started', color: 'gray', icon: Minus },
    requires_attention: { name: 'Needs Attention', color: 'orange', icon: AlertTriangle },
    overdue: { name: 'Overdue', color: 'red', icon: Clock },
    failed: { name: 'Failed', color: 'red', icon: XCircle }
  };

  // Health level configuration
  const healthConfig = {
    excellent: { name: 'Excellent', color: 'green', range: '91-100%' },
    good: { name: 'Good', color: 'blue', range: '76-90%' },
    fair: { name: 'Fair', color: 'yellow', range: '51-75%' },
    poor: { name: 'Poor', color: 'orange', range: '26-50%' },
    critical: { name: 'Critical', color: 'red', range: '0-25%' }
  };

  // Initialize WebSocket connection
  useEffect(() => {
    connectWebSocket();
    fetchInitialData();
    
    // Set up periodic refresh fallback
    refreshIntervalRef.current = setInterval(() => {
      if (!isConnected) {
        fetchInitialData();
      }
    }, 30000); // 30 seconds

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, []);

  const connectWebSocket = () => {
    try {
      // Create WebSocket connection
      const wsUrl = `${process.env.REACT_APP_BACKEND_URL?.replace('http', 'ws')}/api/control-status/realtime`;
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        setIsConnected(true);
        console.log('✅ WebSocket connected to Control Status Engine');
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          handleWebSocketMessage(message);
        } catch (error) {
          console.error('WebSocket message parsing error:', error);
        }
      };

      wsRef.current.onclose = () => {
        setIsConnected(false);
        console.log('WebSocket disconnected, attempting to reconnect...');
        
        // Attempt to reconnect after 3 seconds
        setTimeout(() => {
          if (wsRef.current?.readyState === WebSocket.CLOSED) {
            connectWebSocket();
          }
        }, 3000);
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };

    } catch (error) {
      console.error('WebSocket connection error:', error);
      setIsConnected(false);
    }
  };

  const handleWebSocketMessage = (message) => {
    switch (message.type) {
      case 'initial_data':
      case 'data_update':
      case 'dashboard_overview_update':
        if (message.data) {
          setSystemMetrics(message.data);
          setLastUpdate(new Date(message.timestamp));
          setIsLoading(false);
        }
        break;
      case 'control_status_change':
        // Refresh data when control status changes
        requestDataUpdate();
        break;
      case 'heartbeat_response':
        // Keep connection alive
        break;
      default:
        console.log('Unknown WebSocket message type:', message.type);
    }
  };

  const fetchInitialData = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/control-status/dashboard/overview`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSystemMetrics(data.control_status_overview);
        setLastUpdate(new Date());
        setIsLoading(false);
      } else {
        console.error('Failed to fetch control status data:', response.status);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error fetching control status data:', error);
      setIsLoading(false);
    }
  };

  const requestDataUpdate = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'request_update',
        timestamp: new Date().toISOString()
      }));
    } else {
      fetchInitialData();
    }
  };

  const getHealthColorClass = (level) => {
    const colors = {
      excellent: 'text-green-600 bg-green-100',
      good: 'text-blue-600 bg-blue-100', 
      fair: 'text-yellow-600 bg-yellow-100',
      poor: 'text-orange-600 bg-orange-100',
      critical: 'text-red-600 bg-red-100'
    };
    return colors[level] || 'text-gray-600 bg-gray-100';
  };

  const getStatusColorClass = (status) => {
    const colors = {
      completed: 'text-green-600 bg-green-100',
      in_progress: 'text-blue-600 bg-blue-100',
      under_review: 'text-yellow-600 bg-yellow-100',
      not_started: 'text-gray-600 bg-gray-100',
      requires_attention: 'text-orange-600 bg-orange-100',
      overdue: 'text-red-600 bg-red-100',
      failed: 'text-red-600 bg-red-100'
    };
    return colors[status] || 'text-gray-600 bg-gray-100';
  };

  const getFrameworkColorClass = (framework) => {
    const colors = {
      nist_csf_v2: 'text-blue-600 bg-blue-100',
      iso_27001_2022: 'text-green-600 bg-green-100',
      soc2_tsc: 'text-purple-600 bg-purple-100',
      gdpr: 'text-orange-600 bg-orange-100'
    };
    return colors[framework] || 'text-gray-600 bg-gray-100';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto mb-4 text-purple-600" size={48} />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Loading Control Health Monitor</h2>
          <p className="text-slate-600">Establishing real-time connection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl">
              <Activity className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                Control Health Monitor
              </h1>
              <div className="flex items-center space-x-2 mt-1">
                <p className="text-slate-600">Real-time control status across all frameworks</p>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className={`text-xs font-medium ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                    {isConnected ? 'Live' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {lastUpdate && (
              <div className="text-right">
                <p className="text-xs text-slate-500">Last Updated</p>
                <p className="text-sm font-medium text-slate-700">
                  {lastUpdate.toLocaleTimeString()}
                </p>
              </div>
            )}
            <button
              onClick={requestDataUpdate}
              className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              <RefreshCw size={18} className="text-slate-600" />
            </button>
          </div>
        </div>
      </motion.div>

      {systemMetrics && (
        <>
          {/* System Overview Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Shield className="text-blue-600" size={24} />
                </div>
                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                  Total Controls
                </span>
              </div>
              <div className="text-3xl font-bold text-slate-800 mb-1">
                {systemMetrics.system_overview?.total_controls || 0}
              </div>
              <div className="flex items-center space-x-2">
                <TrendingUp className="text-green-500" size={16} />
                <span className="text-sm text-green-600 font-medium">
                  {systemMetrics.system_overview?.completion_trend || '+0%'}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="text-green-600" size={24} />
                </div>
                <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  Completed
                </span>
              </div>
              <div className="text-3xl font-bold text-slate-800 mb-1">
                {systemMetrics.system_overview?.total_completed || 0}
              </div>
              <div className="text-sm text-slate-600">
                {systemMetrics.system_overview?.overall_completion_rate || 0}% Complete
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="text-red-600" size={24} />
                </div>
                <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
                  Attention Required
                </span>
              </div>
              <div className="text-3xl font-bold text-slate-800 mb-1">
                {systemMetrics.system_overview?.total_attention_required || 0}
              </div>
              <div className="text-sm text-slate-600">
                {systemMetrics.system_overview?.total_overdue || 0} Overdue
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <BarChart3 className="text-purple-600" size={24} />
                </div>
                <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                  Health Score
                </span>
              </div>
              <div className="text-3xl font-bold text-slate-800 mb-1">
                {systemMetrics.system_overview?.overall_health_score || 0}%
              </div>
              <div className="flex items-center space-x-2">
                <TrendingUp className="text-green-500" size={16} />
                <span className="text-sm text-green-600 font-medium">
                  {systemMetrics.system_overview?.health_trend || '+0%'}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Framework Status Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8"
          >
            {systemMetrics.framework_summaries && Object.entries(systemMetrics.framework_summaries).map(([frameworkId, summary]) => (
              <div key={frameworkId} className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${getFrameworkColorClass(frameworkId)}`}>
                      {React.createElement(frameworkConfig[frameworkId]?.icon || Shield, { size: 24 })}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        {frameworkConfig[frameworkId]?.name || frameworkId}
                      </h3>
                      <p className="text-sm text-slate-600">
                        {summary.total_controls} Controls
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-slate-800">
                      {summary.overall_health_score}%
                    </div>
                    <div className="text-sm text-slate-600">
                      {summary.completion_rate}% Complete
                    </div>
                  </div>
                </div>

                {/* Status Breakdown */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-lg font-bold text-green-600">
                      {summary.status_breakdown?.completed || 0}
                    </div>
                    <div className="text-xs text-slate-600">Completed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-blue-600">
                      {summary.status_breakdown?.in_progress || 0}
                    </div>
                    <div className="text-xs text-slate-600">In Progress</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-red-600">
                      {summary.requires_attention_count || 0}
                    </div>
                    <div className="text-xs text-slate-600">Need Attention</div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-200 rounded-full h-2 mb-4">
                  <div 
                    className={`h-2 rounded-full bg-gradient-to-r ${
                      summary.completion_rate >= 80 ? 'from-green-500 to-green-600' :
                      summary.completion_rate >= 60 ? 'from-blue-500 to-blue-600' :
                      summary.completion_rate >= 40 ? 'from-yellow-500 to-yellow-600' :
                      'from-red-500 to-red-600'
                    }`}
                    style={{ width: `${summary.completion_rate}%` }}
                  ></div>
                </div>

                {/* Action Button */}
                <button className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors text-slate-700 font-medium">
                  <Eye size={16} />
                  <span>View Details</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            ))}
          </motion.div>

          {/* Critical Alerts */}
          {systemMetrics.critical_alerts && systemMetrics.critical_alerts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50 mb-8"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <AlertTriangle className="text-red-600" size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Critical Alerts</h3>
                    <p className="text-sm text-slate-600">
                      {systemMetrics.critical_alerts.length} alerts requiring attention
                    </p>
                  </div>
                </div>
                <button className="text-sm text-purple-600 hover:text-purple-700 font-medium">
                  View All
                </button>
              </div>

              <div className="space-y-4">
                {systemMetrics.critical_alerts.slice(0, 4).map((alert) => (
                  <div key={alert.id} className="flex items-start space-x-4 p-4 bg-slate-50 rounded-lg">
                    <div className={`p-2 rounded-lg ${
                      alert.severity === 'critical' ? 'bg-red-100' :
                      alert.severity === 'high' ? 'bg-orange-100' :
                      'bg-yellow-100'
                    }`}>
                      {alert.type === 'failed_control' ? (
                        <XCircle className={
                          alert.severity === 'critical' ? 'text-red-600' :
                          alert.severity === 'high' ? 'text-orange-600' :
                          'text-yellow-600'
                        } size={20} />
                      ) : (
                        <AlertTriangle className={
                          alert.severity === 'critical' ? 'text-red-600' :
                          alert.severity === 'high' ? 'text-orange-600' :  
                          'text-yellow-600'
                        } size={20} />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold text-slate-800">{alert.title}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          alert.severity === 'critical' ? 'bg-red-100 text-red-800' :
                          alert.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {alert.severity.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mb-2">{alert.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-slate-500">
                        <span>{frameworkConfig[alert.framework]?.name || alert.framework}</span>
                        <span>•</span>
                        <span>{alert.control_id}</span>
                        <span>•</span>
                        <span>Owner: {alert.owner}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Performance Metrics */}
          {systemMetrics.performance_metrics && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200/50"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <BarChart3 className="text-blue-600" size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Performance Metrics</h3>
                    <p className="text-sm text-slate-600">System performance and efficiency indicators</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {systemMetrics.performance_metrics.controls_updated_today}
                  </div>
                  <div className="text-sm text-slate-600">Controls Updated Today</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {systemMetrics.performance_metrics.average_resolution_time}
                  </div>
                  <div className="text-sm text-slate-600">Avg Resolution Time</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {systemMetrics.performance_metrics.sla_compliance_rate}%
                  </div>
                  <div className="text-sm text-slate-600">SLA Compliance</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600 mb-1">
                    {systemMetrics.performance_metrics.automation_rate}%
                  </div>
                  <div className="text-sm text-slate-600">Automation Rate</div>
                </div>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
};

export default ControlHealthMonitor;