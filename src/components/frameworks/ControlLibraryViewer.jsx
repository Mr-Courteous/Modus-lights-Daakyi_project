/**
 * DAAKYI CompaaS - Phase 1B: Control Library Viewer
 * 
 * Advanced data grid component for viewing and managing framework controls
 * Features: Apple-inspired design, real-time search, advanced filtering, column management
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { 
  Search, 
  Filter, 
  Download, 
  Settings,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  FileText,
  Grid,
  List,
  MoreHorizontal,
  CheckSquare,
  Square,
  X,
  Columns,
  SlidersHorizontal
} from 'lucide-react';

const ControlLibraryViewer = () => {
  const { frameworkId } = useParams();
  const navigate = useNavigate();
  
  // State management
  const [controls, setControls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedControls, setSelectedControls] = useState(new Set());
  
  // Pagination and filtering state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    priority: '',
    status: '',
    tags: ''
  });
  
  // Sorting state
  const [sortBy, setSortBy] = useState('control_id');
  const [sortOrder, setSortOrder] = useState('asc');
  
  // UI state
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showColumnSelector, setShowColumnSelector] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState(null);
  
  // Column configuration
  const [visibleColumns, setVisibleColumns] = useState([
    'control_id',
    'control_name',
    'category',
    'priority_level',
    'status'
  ]);
  
  const availableColumns = {
    'control_id': { label: 'Control ID', width: '120px', sortable: true },
    'control_name': { label: 'Name', width: '300px', sortable: true },
    'category': { label: 'Category', width: '180px', sortable: true },
    'priority_level': { label: 'Priority', width: '120px', sortable: true },
    'status': { label: 'Status', width: '100px', sortable: false },
    'tags': { label: 'Tags', width: '200px', sortable: false },
    'created_at': { label: 'Created', width: '140px', sortable: true }
  };

  // Filter options (will be populated from API)
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    priorities: [],
    statuses: [],
    all_tags: []
  });

  // Framework information
  const [frameworkInfo, setFrameworkInfo] = useState(null);

  // Load controls data
  const loadControls = useCallback(async () => {
    if (!frameworkId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      
      // Build query parameters
      const params = new URLSearchParams({
        page: currentPage.toString(),
        page_size: pageSize.toString(),
        sort_by: sortBy,
        sort_order: sortOrder
      });
      
      if (searchTerm) params.append('search', searchTerm);
      if (filters.category) params.append('category', filters.category);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.status) params.append('status', filters.status);
      if (filters.tags) params.append('tags', filters.tags);
      
      const response = await fetch(`${backendUrl}/api/framework-management/frameworks/${frameworkId}/controls?${params}`);
      
      if (!response.ok) {
        throw new Error(`Failed to load controls: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      setControls(data.controls || []);
      setTotalCount(data.total_count || 0);
      setTotalPages(data.total_pages || 1);
      
      // Set filter options if available
      if (data.filters_applied) {
        // In a real implementation, we'd get these from a separate endpoint
        setFilterOptions({
          categories: ['Access Control', 'Asset Management', 'Cryptography', 'Organizational security', 'Human resource security'],
          priorities: ['low', 'medium', 'high', 'critical'],
          statuses: ['active', 'draft', 'pending', 'archived'],
          all_tags: ['Policy', 'Governance', 'Access', 'Data', 'Network', 'Identity']
        });
      }
      
    } catch (err) {
      setError(err.message);
      console.error('Error loading controls:', err);
    } finally {
      setLoading(false);
    }
  }, [frameworkId, currentPage, pageSize, searchTerm, filters, sortBy, sortOrder]);

  // Load framework information
  const loadFrameworkInfo = useCallback(async () => {
    if (!frameworkId) return;
    
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      const response = await fetch(`${backendUrl}/api/framework-management/frameworks/${frameworkId}`);
      
      if (response.ok) {
        const data = await response.json();
        setFrameworkInfo(data.framework);
      }
    } catch (err) {
      console.error('Error loading framework info:', err);
    }
  }, [frameworkId]);

  // Effects
  useEffect(() => {
    loadFrameworkInfo();
  }, [loadFrameworkInfo]);

  useEffect(() => {
    loadControls();
  }, [loadControls]);

  // Event handlers
  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setCurrentPage(1); // Reset to first page when sorting
  };

  const handleSelectControl = (controlId) => {
    const newSelected = new Set(selectedControls);
    if (newSelected.has(controlId)) {
      newSelected.delete(controlId);
    } else {
      newSelected.add(controlId);
    }
    setSelectedControls(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedControls.size === controls.length) {
      setSelectedControls(new Set());
    } else {
      setSelectedControls(new Set(controls.map(c => c.id)));
    }
  };

  const handleExport = async (format = 'csv') => {
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      
      const params = new URLSearchParams({
        format,
        columns: visibleColumns.join(',')
      });
      
      if (searchTerm) params.append('search', searchTerm);
      if (filters.category) params.append('category', filters.category);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.status) params.append('status', filters.status);
      if (filters.tags) params.append('tags', filters.tags);
      
      const response = await fetch(`${backendUrl}/api/framework-management/frameworks/${frameworkId}/controls/export?${params}`);
      
      if (response.ok) {
        const data = await response.json();
        
        // Show success message
        alert(`Export prepared successfully! ${data.total_controls} controls will be exported in ${format.toUpperCase()} format.`);
      }
    } catch (err) {
      console.error('Export failed:', err);
      alert('Export failed. Please try again.');
    }
  };

  const handleViewDetail = (control) => {
    setSelectedDetail(control);
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getSortIcon = (column) => {
    if (sortBy !== column) return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
    return sortOrder === 'asc' ? 
      <ArrowUp className="w-4 h-4 text-blue-600" /> : 
      <ArrowDown className="w-4 h-4 text-blue-600" />;
  };

  const formatTags = (tags) => {
    if (!tags || tags.length === 0) return null;
    return tags.slice(0, 3).map((tag, index) => (
      <Badge key={index} variant="secondary" className="text-xs mr-1">
        {tag}
      </Badge>
    ));
  };

  if (loading && controls.length === 0) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading controls...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/frameworks')}
            className="flex items-center space-x-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Library</span>
          </Button>
          <div className="border-l border-gray-300 pl-4">
            <h1 className="text-3xl font-bold text-gray-900">Control Library</h1>
            {frameworkInfo && (
              <p className="text-gray-600 mt-1">
                {frameworkInfo.display_name || frameworkInfo.name} • {totalCount} controls
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowColumnSelector(!showColumnSelector)}
            className="flex items-center space-x-2"
          >
            <Columns className="w-4 h-4" />
            <span>Columns</span>
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExport('csv')}
            className="flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </Button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <div className="space-y-4">
            
            {/* Primary Search Row */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 sm:space-x-4">
              
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search controls by ID, name, description..."
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>

              {/* Quick Filters */}
              <div className="flex items-center space-x-3">
                <select
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option value="">All Categories</option>
                  {filterOptions.categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                
                <select
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={filters.priority}
                  onChange={(e) => handleFilterChange('priority', e.target.value)}
                >
                  <option value="">All Priorities</option>
                  {filterOptions.priorities.map(priority => (
                    <option key={priority} value={priority}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </option>
                  ))}
                </select>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="flex items-center space-x-2"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Advanced</span>
                </Button>
              </div>
            </div>

            {/* Advanced Filters */}
            {showAdvancedFilters && (
              <div className="border-t pt-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={filters.status}
                      onChange={(e) => handleFilterChange('status', e.target.value)}
                    >
                      <option value="">All Statuses</option>
                      {filterOptions.statuses.map(status => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Policy, Access, Data"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={filters.tags}
                      onChange={(e) => handleFilterChange('tags', e.target.value)}
                    />
                  </div>

                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setFilters({ category: '', priority: '', status: '', tags: '' });
                        setSearchTerm('');
                        setCurrentPage(1);
                      }}
                      className="w-full"
                    >
                      Clear All Filters
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Results Summary */}
            <div className="flex items-center justify-between text-sm text-gray-600 border-t pt-3">
              <div>
                Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalCount)} of {totalCount} controls
                {selectedControls.size > 0 && (
                  <span className="ml-2 text-blue-600">
                    • {selectedControls.size} selected
                  </span>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <span>Page size:</span>
                <select
                  className="border border-gray-300 rounded px-2 py-1 text-sm"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertDescription className="text-red-800">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Controls Data Grid */}
      <Card className="shadow-sm">
        <CardContent className="p-0">
          {controls.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No controls found</h3>
              <p className="text-gray-600">
                {searchTerm || Object.values(filters).some(f => f)
                  ? 'Try adjusting your search or filter criteria.'
                  : 'This framework does not contain any controls yet.'
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                
                {/* Table Header */}
                <thead className="bg-gray-50 border-b sticky top-0 z-10">
                  <tr>
                    <th className="w-12 p-4">
                      <button
                        onClick={handleSelectAll}
                        className="flex items-center justify-center"
                      >
                        {selectedControls.size === controls.length ? (
                          <CheckSquare className="w-4 h-4 text-blue-600" />
                        ) : (
                          <Square className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </th>
                    
                    {visibleColumns.map(columnKey => {
                      const column = availableColumns[columnKey];
                      return (
                        <th 
                          key={columnKey}
                          className="text-left p-4 font-medium text-gray-900"
                          style={{ width: column.width }}
                        >
                          {column.sortable ? (
                            <button
                              onClick={() => handleSort(columnKey)}
                              className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
                            >
                              <span>{column.label}</span>
                              {getSortIcon(columnKey)}
                            </button>
                          ) : (
                            <span>{column.label}</span>
                          )}
                        </th>
                      );
                    })}
                    
                    <th className="w-20 p-4 text-center font-medium text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody>
                  {controls.map((control, index) => (
                    <tr 
                      key={control.id || control.control_id}
                      className={`border-b hover:bg-gray-50 transition-colors ${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                      }`}
                    >
                      <td className="p-4">
                        <button
                          onClick={() => handleSelectControl(control.id || control.control_id)}
                          className="flex items-center justify-center"
                        >
                          {selectedControls.has(control.id || control.control_id) ? (
                            <CheckSquare className="w-4 h-4 text-blue-600" />
                          ) : (
                            <Square className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                      </td>
                      
                      {visibleColumns.map(columnKey => (
                        <td key={columnKey} className="p-4">
                          {columnKey === 'control_id' && (
                            <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                              {control.control_id}
                            </code>
                          )}
                          
                          {columnKey === 'control_name' && (
                            <div>
                              <div className="font-medium text-gray-900">
                                {control.control_name}
                              </div>
                              <div className="text-sm text-gray-600 truncate max-w-xs">
                                {control.control_description}
                              </div>
                            </div>
                          )}
                          
                          {columnKey === 'category' && (
                            <span className="text-sm text-gray-900">
                              {control.category}
                            </span>
                          )}
                          
                          {columnKey === 'priority_level' && (
                            <Badge className={getPriorityColor(control.priority_level)}>
                              {control.priority_level}
                            </Badge>
                          )}
                          
                          {columnKey === 'status' && (
                            <Badge className={getStatusColor(control.status || 'active')}>
                              {control.status || 'active'}
                            </Badge>
                          )}
                          
                          {columnKey === 'tags' && (
                            <div className="flex flex-wrap">
                              {formatTags(control.tags)}
                            </div>
                          )}
                          
                          {columnKey === 'created_at' && (
                            <span className="text-sm text-gray-600">
                              {control.created_at ? new Date(control.created_at).toLocaleDateString() : 'N/A'}
                            </span>
                          )}
                        </td>
                      ))}
                      
                      <td className="p-4 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetail(control)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <Card className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="h-8 px-3"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                
                {/* Page Numbers */}
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, currentPage - 2) + i;
                  if (pageNum > totalPages) return null;
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={pageNum === currentPage ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className="h-8 w-8 p-0"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="h-8 px-3"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Column Selector Modal */}
      {showColumnSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Configure Columns</h3>
              <Button
                variant="ghost"
                onClick={() => setShowColumnSelector(false)}
                className="p-2"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-3">
              {Object.entries(availableColumns).map(([key, column]) => (
                <div key={key} className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={visibleColumns.includes(key)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setVisibleColumns([...visibleColumns, key]);
                      } else {
                        setVisibleColumns(visibleColumns.filter(col => col !== key));
                      }
                    }}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label className="text-sm font-medium text-gray-900">
                    {column.label}
                  </label>
                </div>
              ))}
            </div>
            
            <div className="flex justify-end mt-6">
              <Button onClick={() => setShowColumnSelector(false)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Control Detail Modal */}
      {selectedDetail && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Control Details</h3>
              <Button
                variant="ghost"
                onClick={() => setSelectedDetail(null)}
                className="p-2"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-1">Control ID</h4>
                <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                  {selectedDetail.control_id}
                </code>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-1">Name</h4>
                <p className="text-gray-900">{selectedDetail.control_name}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-1">Description</h4>
                <p className="text-gray-700 leading-relaxed">{selectedDetail.control_description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Category</h4>
                  <p className="text-gray-900">{selectedDetail.category}</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Priority</h4>
                  <Badge className={getPriorityColor(selectedDetail.priority_level)}>
                    {selectedDetail.priority_level}
                  </Badge>
                </div>
              </div>
              
              {selectedDetail.tags && selectedDetail.tags.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedDetail.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedDetail.implementation_guidance && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Implementation Guidance</h4>
                  <p className="text-gray-700 text-sm leading-relaxed">
                    {selectedDetail.implementation_guidance}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlLibraryViewer;