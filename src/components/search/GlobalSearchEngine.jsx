import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { 
  Search, 
  Command,
  Filter,
  FileText,
  Users,
  CheckSquare,
  MessageCircle,
  BarChart3,
  Book,
  Clock,
  ArrowRight,
  X
} from 'lucide-react';

const GlobalSearchEngine = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);

  // Search entity types
  const entityTypes = [
    { 
      id: 'all', 
      label: 'All', 
      icon: Search, 
      color: 'text-gray-600',
      description: 'Search across all content' 
    },
    { 
      id: 'assessments', 
      label: 'Assessments', 
      icon: FileText, 
      color: 'text-blue-600',
      description: 'Compliance assessments and forms' 
    },
    { 
      id: 'frameworks', 
      label: 'Frameworks', 
      icon: Book, 
      color: 'text-purple-600',
      description: 'Compliance frameworks and standards' 
    },
    { 
      id: 'users', 
      label: 'Users', 
      icon: Users, 
      color: 'text-green-600',
      description: 'Team members and collaborators' 
    },
    { 
      id: 'tasks', 
      label: 'Tasks', 
      icon: CheckSquare, 
      color: 'text-orange-600',
      description: 'Assignments and to-do items' 
    },
    { 
      id: 'discussions', 
      label: 'Discussions', 
      icon: MessageCircle, 
      color: 'text-cyan-600',
      description: 'Team discussions and comments' 
    },
    { 
      id: 'audit_logs', 
      label: 'Audit Logs', 
      icon: BarChart3, 
      color: 'text-red-600',
      description: 'System activities and changes' 
    }
  ];

  // Mock search results (in production, this would be API calls)
  const mockSearchResults = {
    assessments: [
      {
        id: 1,
        title: 'ISO 27001 Security Assessment',
        type: 'assessment',
        description: 'Comprehensive security assessment covering information security controls.',
        lastModified: '2 hours ago',
        status: 'In Progress',
        relevance: 95
      },
      {
        id: 2,
        title: 'NIST CSF Current State Analysis',
        type: 'assessment',
        description: 'Current state evaluation for NIST Cybersecurity Framework implementation.',
        lastModified: '1 day ago',
        status: 'Completed',
        relevance: 88
      }
    ],
    frameworks: [
      {
        id: 1,
        title: 'ISO 27001:2022',
        type: 'framework',
        description: 'International standard for information security management systems.',
        category: 'Information Security',
        controls: 114,
        relevance: 92
      },
      {
        id: 2,
        title: 'NIST Cybersecurity Framework',
        type: 'framework',
        description: 'NIST framework for improving critical infrastructure cybersecurity.',
        category: 'Cybersecurity',
        controls: 108,
        relevance: 89
      }
    ],
    users: [
      {
        id: 1,
        name: 'Sarah Martinez',
        type: 'user',
        role: 'Senior Auditor',
        department: 'Compliance',
        email: 'sarah.martinez@company.com',
        relevance: 90
      },
      {
        id: 2,
        name: 'Michael Roberts',
        type: 'user',
        role: 'Security Analyst',
        department: 'Information Security',
        email: 'michael.roberts@company.com',
        relevance: 85
      }
    ],
    tasks: [
      {
        id: 1,
        title: 'Complete access control documentation',
        type: 'task',
        description: 'Document current access control procedures for ISO 27001 audit.',
        assignee: 'John Smith',
        dueDate: 'Tomorrow',
        priority: 'High',
        relevance: 87
      }
    ],
    discussions: [
      {
        id: 1,
        title: 'Q1 Audit Preparation',
        type: 'discussion',
        description: 'Planning discussion for upcoming quarterly audit activities.',
        participants: 5,
        lastActivity: '30 min ago',
        messages: 12,
        relevance: 93
      }
    ],
    audit_logs: [
      {
        id: 1,
        action: 'Evidence uploaded',
        type: 'audit_log',
        description: 'Access control policy document uploaded for ISO 27001 assessment.',
        user: 'Emma Thompson',
        timestamp: '1 hour ago',
        relevance: 86
      }
    ]
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
      
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setSearchQuery('');
        setSearchResults([]);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Simulate search with debouncing
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(() => {
      performSearch(searchQuery);
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedFilter]);

  const performSearch = (query) => {
    const results = [];
    const lowerQuery = query.toLowerCase();

    Object.entries(mockSearchResults).forEach(([entityType, items]) => {
      if (selectedFilter === 'all' || selectedFilter === entityType) {
        const filteredItems = items.filter(item => 
          item.title?.toLowerCase().includes(lowerQuery) ||
          item.description?.toLowerCase().includes(lowerQuery) ||
          item.name?.toLowerCase().includes(lowerQuery)
        );
        
        results.push(...filteredItems.map(item => ({
          ...item,
          entityType
        })));
      }
    });

    // Sort by relevance
    results.sort((a, b) => b.relevance - a.relevance);
    setSearchResults(results.slice(0, 10)); // Limit to top 10 results
  };

  const getEntityIcon = (entityType) => {
    const entity = entityTypes.find(e => e.id === entityType);
    return entity ? entity.icon : Search;
  };

  const getEntityColor = (entityType) => {
    const entity = entityTypes.find(e => e.id === entityType);
    return entity ? entity.color : 'text-gray-600';
  };

  const getEntityLabel = (entityType) => {
    const entity = entityTypes.find(e => e.id === entityType);
    return entity ? entity.label : entityType;
  };

  return (
    <div className="relative">
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="w-64 justify-start text-gray-500 hover:text-gray-700 hover:bg-gray-100/80 border border-gray-200 rounded-lg transition-all duration-150"
            aria-label="Global search"
            onClick={() => setIsOpen(true)}
          >
            <Search className="mr-2 h-3 w-3" />
            <span className="text-xs">Search... (⌘K)</span>
            <Command className="ml-auto h-3 w-3" />
          </Button>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent 
          className="w-[32rem] bg-white/95 backdrop-blur-sm border border-gray-200/50 shadow-lg rounded-xl max-h-[36rem] overflow-hidden p-0" 
          align="center"
          forceMount
        >
          {/* Search Input Header */}
          <div className="p-4 border-b border-gray-200/50">
            <div className="flex items-center space-x-2 mb-3">
              <Search className="h-4 w-4 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search across assessments, frameworks, users, tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 text-sm bg-transparent border-none outline-none text-gray-900 placeholder-gray-400"
                autoFocus
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0 hover:bg-gray-200 rounded-full text-gray-400"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
            
            {/* Filter Tabs */}
            <div className="flex items-center space-x-1 overflow-x-auto">
              {entityTypes.map((entityType) => {
                const IconComponent = entityType.icon;
                const isSelected = selectedFilter === entityType.id;
                
                return (
                  <Button
                    key={entityType.id}
                    variant="ghost"
                    size="sm"
                    className={`h-7 px-3 rounded-full text-xs whitespace-nowrap transition-all duration-150 ${
                      isSelected
                        ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    onClick={() => setSelectedFilter(entityType.id)}
                  >
                    <IconComponent className={`mr-1 h-3 w-3 ${isSelected ? 'text-purple-600' : entityType.color}`} />
                    {entityType.label}
                  </Button>
                );
              })}
            </div>
          </div>
          
          {/* Search Results */}
          <div className="max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">Searching...</p>
              </div>
            ) : searchQuery.trim() === '' ? (
              <div className="p-6 text-center">
                <Search className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500 mb-1">Start typing to search</p>
                <p className="text-xs text-gray-400">
                  Search across {entityTypes.slice(1).map(e => e.label.toLowerCase()).join(', ')}
                </p>
              </div>
            ) : searchResults.length === 0 ? (
              <div className="p-6 text-center">
                <Search className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500 mb-1">No results found</p>
                <p className="text-xs text-gray-400">
                  Try a different search term or filter
                </p>
              </div>
            ) : (
              <div className="p-2">
                <div className="text-xs text-gray-500 px-2 py-1 mb-2">
                  {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
                </div>
                
                <div className="space-y-1">
                  {searchResults.map((result) => {
                    const IconComponent = getEntityIcon(result.entityType);
                    const entityColor = getEntityColor(result.entityType);
                    const entityLabel = getEntityLabel(result.entityType);
                    
                    return (
                      <DropdownMenuItem
                        key={`${result.entityType}-${result.id}`}
                        className="p-3 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors duration-150"
                        onClick={() => {
                          // Handle result selection here
                          console.log('Selected:', result);
                          setIsOpen(false);
                        }}
                      >
                        <div className="flex items-start space-x-3 w-full">
                          <div className="flex-shrink-0">
                            <div className={`w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center`}>
                              <IconComponent className={`h-4 w-4 ${entityColor}`} />
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {result.title || result.name}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                                  {result.description}
                                </p>
                              </div>
                              
                              <div className="ml-2 flex-shrink-0 flex items-center space-x-2">
                                <Badge className={`text-xs px-1.5 py-0.5 ${entityColor} bg-gray-50`}>
                                  {entityLabel}
                                </Badge>
                                <div className="text-xs text-gray-400">
                                  {result.relevance}%
                                </div>
                              </div>
                            </div>
                            
                            {/* Additional metadata based on entity type */}
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center space-x-3 text-xs text-gray-400">
                                {result.lastModified && (
                                  <div className="flex items-center space-x-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{result.lastModified}</span>
                                  </div>
                                )}
                                {result.assignee && <span>Assigned to {result.assignee}</span>}
                                {result.participants && <span>{result.participants} participants</span>}
                                {result.controls && <span>{result.controls} controls</span>}
                              </div>
                              
                              <ArrowRight className="h-3 w-3 text-gray-400" />
                            </div>
                          </div>
                        </div>
                      </DropdownMenuItem>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          
          {/* Footer with keyboard shortcuts */}
          <div className="border-t border-gray-200/50 px-4 py-2 bg-gray-50/50">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs">↑↓</kbd>
                  <span>Navigate</span>
                </div>
                <div className="flex items-center space-x-1">
                  <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs">↵</kbd>
                  <span>Select</span>
                </div>
                <div className="flex items-center space-x-1">
                  <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs">esc</kbd>
                  <span>Close</span>
                </div>
              </div>
              <div className="text-purple-600">⌘K to search</div>
            </div>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default GlobalSearchEngine;