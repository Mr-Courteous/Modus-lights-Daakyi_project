/**
 * DAAKYI CompaaS - Phase 1B: Framework Control Detail Panel
 * 
 * Slide-out panel component for viewing framework controls within the Framework Library
 * Integrated approach for quick access without full page navigation
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { 
  X, 
  Eye, 
  Search, 
  Filter,
  FileText,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Download
} from 'lucide-react';

const FrameworkControlPanel = ({ framework, isOpen, onClose }) => {
  const [controls, setControls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('control_id');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedControl, setSelectedControl] = useState(null);

  // Load controls when panel opens
  const loadControls = useCallback(async () => {
    if (!framework?.id || !isOpen) return;

    setLoading(true);
    setError(null);

    try {
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';
      
      const params = new URLSearchParams({
        page: '1',
        page_size: '100', // Load more for quick panel view
        sort_by: sortBy,
        sort_order: sortOrder
      });
      
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory) params.append('category', selectedCategory);
      
      const response = await fetch(`${backendUrl}/api/framework-management/frameworks/${framework.id}/controls?${params}`);
      
      if (!response.ok) {
        throw new Error(`Failed to load controls: ${response.statusText}`);
      }
      
      const data = await response.json();
      setControls(data.controls || []);
      
    } catch (err) {
      setError(err.message);
      console.error('Error loading controls:', err);
    } finally {
      setLoading(false);
    }
  }, [framework?.id, isOpen, searchTerm, selectedCategory, sortBy, sortOrder]);

  useEffect(() => {
    loadControls();
  }, [loadControls]);

  // Reset state when panel closes/opens
  useEffect(() => {
    if (!isOpen) {
      setSelectedControl(null);
      setSearchTerm('');
      setSelectedCategory('');
    }
  }, [isOpen]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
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

  const getSortIcon = (column) => {
    if (sortBy !== column) return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    return sortOrder === 'asc' ? 
      <ArrowUp className="w-3 h-3 text-blue-600" /> : 
      <ArrowDown className="w-3 h-3 text-blue-600" />;
  };

  const filteredControls = controls.filter(control => {
    const matchesSearch = !searchTerm || 
      control.control_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      control.control_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = !selectedCategory || control.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const categories = [...new Set(controls.map(c => c.category))];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-1/2 bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200">
      
      {/* Panel Header */}
      <div className="flex items-center justify-between p-6 border-b bg-gray-50">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Framework Controls</h2>
          {framework && (
            <p className="text-gray-600 text-sm mt-1">
              {framework.display_name || framework.name} • {controls.length} controls
            </p>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(`/frameworks/${framework?.id}/controls`, '_blank')}
            className="flex items-center space-x-2"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Full View</span>
          </Button>
          
          <Button
            variant="ghost"
            onClick={onClose}
            className="p-2"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="p-4 border-b bg-gray-25">
        <div className="space-y-3">
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search controls..."
              className="pl-10 pr-4 py-2 w-full text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center space-x-3">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Results Count */}
          <div className="text-xs text-gray-600">
            {filteredControls.length} of {controls.length} controls
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden flex">
        
        {/* Controls List */}
        <div className="w-1/2 border-r overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p className="text-sm text-gray-600">Loading...</p>
              </div>
            </div>
          ) : error ? (
            <div className="p-4">
              <div className="text-center text-red-600 text-sm">
                {error}
              </div>
            </div>
          ) : filteredControls.length === 0 ? (
            <div className="p-8 text-center">
              <FileText className="w-8 h-8 text-gray-400 mx-auto mb-3" />
              <p className="text-sm text-gray-600">No controls found</p>
            </div>
          ) : (
            <div className="space-y-1">
              
              {/* Table Header */}
              <div className="bg-gray-50 px-4 py-2 border-b text-xs font-medium text-gray-700 sticky top-0">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => handleSort('control_id')}
                    className="flex items-center space-x-1 hover:text-blue-600"
                  >
                    <span>Control ID</span>
                    {getSortIcon('control_id')}
                  </button>
                  <button
                    onClick={() => handleSort('priority_level')}
                    className="flex items-center space-x-1 hover:text-blue-600"
                  >
                    <span>Priority</span>
                    {getSortIcon('priority_level')}
                  </button>
                </div>
              </div>

              {/* Controls List */}
              {filteredControls.map((control) => (
                <div
                  key={control.id || control.control_id}
                  className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedControl?.control_id === control.control_id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => setSelectedControl(control)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <code className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">
                      {control.control_id}
                    </code>
                    <Badge className={`text-xs ${getPriorityColor(control.priority_level)}`}>
                      {control.priority_level}
                    </Badge>
                  </div>
                  
                  <div className="text-sm font-medium text-gray-900 mb-1 leading-tight">
                    {control.control_name}
                  </div>
                  
                  <div className="text-xs text-gray-600 mb-2">
                    {control.category}
                  </div>
                  
                  {control.tags && control.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {control.tags.slice(0, 2).map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {control.tags.length > 2 && (
                        <span className="text-xs text-gray-500">
                          +{control.tags.length - 2} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Control Detail View */}
        <div className="w-1/2 overflow-y-auto bg-gray-25">
          {selectedControl ? (
            <div className="p-6 space-y-6">
              
              {/* Control Header */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <code className="bg-gray-100 px-3 py-2 rounded text-sm font-mono">
                    {selectedControl.control_id}
                  </code>
                  <Badge className={getPriorityColor(selectedControl.priority_level)}>
                    {selectedControl.priority_level}
                  </Badge>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {selectedControl.control_name}
                </h3>
                
                <p className="text-sm text-gray-600">
                  {selectedControl.category}
                </p>
              </div>

              <Separator />

              {/* Control Description */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Description</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {selectedControl.control_description}
                </p>
              </div>

              {/* Tags */}
              {selectedControl.tags && selectedControl.tags.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedControl.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Implementation Guidance */}
              {selectedControl.implementation_guidance && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Implementation Guidance</h4>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      {selectedControl.implementation_guidance}
                    </p>
                  </div>
                </div>
              )}

              {/* Evidence Requirements */}
              {selectedControl.evidence_requirements && selectedControl.evidence_requirements.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Evidence Requirements</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {selectedControl.evidence_requirements.map((req, index) => (
                      <li key={index} className="flex items-start">
                        <span className="w-1 h-1 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 border-t">
                <div className="flex items-center space-x-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`/frameworks/${framework?.id}/controls/${selectedControl.control_id}`, '_blank')}
                    className="flex items-center space-x-2"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View Details</span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export</span>
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Eye className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-600">Select a control to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FrameworkControlPanel;