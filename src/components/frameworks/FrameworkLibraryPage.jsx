/**
 * DAAKYI CompaaS - Phase 1A: Framework Library Page
 * 
 * Main page for Assessment Framework Setup & Library module
 * Provides framework management, upload capabilities, and library viewing
 */

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import FrameworkUploadModal from './FrameworkUploadModal';
import FrameworkControlPanel from './FrameworkControlPanel';
import { 
  Upload, 
  FileText, 
  Shield, 
  CheckCircle, 
  AlertCircle,
  Plus,
  Search,
  Filter,
  Grid,
  List,
  Download,
  Settings
} from 'lucide-react';

const FrameworkLibraryPage = () => {
  const [frameworks, setFrameworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showControlPanel, setShowControlPanel] = useState(false);
  const [selectedFrameworkForControls, setSelectedFrameworkForControls] = useState(null);

  // Sample framework data (will be replaced with API calls)
  const sampleFrameworks = [
    {
      id: 'iso-27001-2022',
      name: 'ISO/IEC 27001:2022',
      display_name: 'ISO 27001:2022',
      version: '2022',
      category: 'Information Security',
      total_controls: 93,
      mapped_controls: 67,
      upload_date: '2024-01-15T10:30:00Z',
      status: 'active',
      file_format: 'xlsx',
      description: 'International standard for information security management systems'
    },
    {
      id: 'nist-csf-v2',
      name: 'NIST Cybersecurity Framework v2.0',
      display_name: 'NIST CSF v2.0',
      version: '2.0',
      category: 'Cybersecurity',
      total_controls: 106,
      mapped_controls: 89,
      upload_date: '2024-01-10T14:20:00Z',
      status: 'active',
      file_format: 'xlsx',
      description: 'NIST framework for improving critical infrastructure cybersecurity'
    },
    {
      id: 'soc2-tsc',
      name: 'SOC 2 Trust Services Criteria',
      display_name: 'SOC 2',
      version: '2017',
      category: 'Trust Services',
      total_controls: 64,
      mapped_controls: 45,
      upload_date: '2024-01-08T09:15:00Z',
      status: 'active',
      file_format: 'csv',
      description: 'Trust service principles for service organizations'
    }
  ];

  useEffect(() => {
    // Simulate API call to load frameworks
    const loadFrameworks = async () => {
      setLoading(true);
      // In real implementation, this would be an API call
      setTimeout(() => {
        setFrameworks(sampleFrameworks);
        setLoading(false);
      }, 1000);
    };

    loadFrameworks();
  }, []);

  // Filter frameworks based on search and category
  const filteredFrameworks = frameworks.filter(framework => {
    const matchesSearch = framework.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         framework.display_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || framework.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories for filter dropdown
  const categories = [...new Set(frameworks.map(f => f.category))];

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getCoverageColor = (mapped, total) => {
    const percentage = (mapped / total) * 100;
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getCoverageIcon = (mapped, total) => {
    const percentage = (mapped / total) * 100;
    if (percentage >= 90) return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (percentage >= 70) return <AlertCircle className="w-4 h-4 text-yellow-600" />;
    return <AlertCircle className="w-4 h-4 text-red-600" />;
  };

  const handleViewControls = (framework) => {
    setSelectedFrameworkForControls(framework);
    setShowControlPanel(true);
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Framework Library</h1>
          <p className="text-gray-600 mt-1">
            Manage compliance frameworks and control libraries for assessments
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="flex items-center space-x-2"
          >
            {viewMode === 'grid' ? (
              <>
                <List className="w-4 h-4" />
                <span>List View</span>
              </>
            ) : (
              <>
                <Grid className="w-4 h-4" />
                <span>Grid View</span>
              </>
            )}
          </Button>
          
          <Button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>Add Framework</span>
          </Button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 sm:space-x-4">
            
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search frameworks..."
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center space-x-3">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            {/* Results Count */}
            <div className="text-sm text-gray-600">
              {filteredFrameworks.length} of {frameworks.length} frameworks
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Framework Library Content */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading frameworks...</p>
          </div>
        </div>
      ) : filteredFrameworks.length === 0 ? (
        <Card className="shadow-sm">
          <CardContent className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No frameworks found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || categoryFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by uploading your first compliance framework.'
              }
            </p>
            {!searchTerm && categoryFilter === 'all' && (
              <Button onClick={() => setShowUploadModal(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Upload Framework
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Grid View */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFrameworks.map((framework) => (
                <Card key={framework.id} className="shadow-sm hover:shadow-md transition-shadow duration-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
                          {framework.display_name}
                        </CardTitle>
                        <p className="text-sm text-gray-600">{framework.description}</p>
                      </div>
                      <Badge 
                        className={`ml-2 ${getStatusColor(framework.status)}`}
                        variant="secondary"
                      >
                        {framework.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <div className="space-y-4">
                      
                      {/* Framework Info */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Version:</span>
                          <span className="ml-2 font-medium">{framework.version}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Category:</span>
                          <span className="ml-2 font-medium">{framework.category}</span>
                        </div>
                      </div>

                      {/* Control Statistics */}
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-gray-600">Control Coverage</span>
                          {getCoverageIcon(framework.mapped_controls, framework.total_controls)}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            {framework.mapped_controls} of {framework.total_controls} controls mapped
                          </span>
                          <span className={`text-xs font-medium ${getCoverageColor(framework.mapped_controls, framework.total_controls)}`}>
                            {Math.round((framework.mapped_controls / framework.total_controls) * 100)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ 
                              width: `${(framework.mapped_controls / framework.total_controls) * 100}%` 
                            }}
                          ></div>
                        </div>
                      </div>

                      {/* Metadata */}
                      <div className="text-xs text-gray-500 space-y-1">
                        <div>Uploaded: {formatDate(framework.upload_date)}</div>
                        <div>Format: {framework.file_format.toUpperCase()}</div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2 pt-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleViewControls(framework)}
                        >
                          <FileText className="w-3 h-3 mr-1" />
                          View Controls
                        </Button>
                        <Button variant="outline" size="sm">
                          <Settings className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* List View */}
          {viewMode === 'list' && (
            <Card className="shadow-sm">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="text-left p-4 font-medium text-gray-900">Framework</th>
                        <th className="text-left p-4 font-medium text-gray-900">Version</th>
                        <th className="text-left p-4 font-medium text-gray-900">Category</th>
                        <th className="text-left p-4 font-medium text-gray-900">Controls</th>
                        <th className="text-left p-4 font-medium text-gray-900">Coverage</th>
                        <th className="text-left p-4 font-medium text-gray-900">Status</th>
                        <th className="text-left p-4 font-medium text-gray-900">Uploaded</th>
                        <th className="text-right p-4 font-medium text-gray-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFrameworks.map((framework, index) => (
                        <tr key={framework.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="p-4">
                            <div>
                              <div className="font-medium text-gray-900">{framework.display_name}</div>
                              <div className="text-sm text-gray-600">{framework.name}</div>
                            </div>
                          </td>
                          <td className="p-4 text-sm text-gray-900">{framework.version}</td>
                          <td className="p-4 text-sm text-gray-900">{framework.category}</td>
                          <td className="p-4 text-sm text-gray-900">{framework.total_controls}</td>
                          <td className="p-4">
                            <div className="flex items-center space-x-2">
                              {getCoverageIcon(framework.mapped_controls, framework.total_controls)}
                              <span className={`text-sm font-medium ${getCoverageColor(framework.mapped_controls, framework.total_controls)}`}>
                                {Math.round((framework.mapped_controls / framework.total_controls) * 100)}%
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge 
                              className={getStatusColor(framework.status)}
                              variant="secondary"
                            >
                              {framework.status}
                            </Badge>
                          </td>
                          <td className="p-4 text-sm text-gray-600">
                            {formatDate(framework.upload_date)}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-end space-x-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleViewControls(framework)}
                              >
                                <FileText className="w-3 h-3 mr-1" />
                                Controls
                              </Button>
                              <Button variant="outline" size="sm">
                                <Settings className="w-3 h-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Framework Upload Modal */}
      <FrameworkUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSuccess={(result) => {
          console.log('Framework imported successfully:', result);
          // Refresh frameworks list
          // In real implementation, this would reload from API
          setFrameworks([...frameworks, {
            id: result.framework_id,
            name: result.framework_name,
            display_name: result.framework_name,
            version: '1.0',
            category: 'Information Security',
            total_controls: result.total_controls_imported || 0,
            mapped_controls: 0,
            upload_date: new Date().toISOString(),
            status: 'active',
            file_format: 'xlsx',
            description: 'Recently imported framework'
          }]);
        }}
      />

      {/* Framework Control Panel */}
      <FrameworkControlPanel
        framework={selectedFrameworkForControls}
        isOpen={showControlPanel}
        onClose={() => {
          setShowControlPanel(false);
          setSelectedFrameworkForControls(null);
        }}
      />
    </div>
  );
};

export default FrameworkLibraryPage;