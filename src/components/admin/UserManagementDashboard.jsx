import React, { useState, useEffect } from 'react';
import { 
  User, 
  Plus,
  Search,
  Filter,
  UserPlus,
  Key,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Shield,
  AlertTriangle,
  EyeOff,
  Save,
  X,
  Check,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Calendar,
  Info,
  Upload
} from 'lucide-react';
import BulkUserImport from './BulkUserImport';
import { useAuth } from '../../context/AuthContext';

const UserManagementDashboard = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filters, setFilters] = useState({
    role: '',
    status: '',
    department: '',
    job_title: ''
  });
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordResetModal, setShowPasswordResetModal] = useState(false);
  const [showUserDetails, setShowUserDetails] = useState(null);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [currentEditUser, setCurrentEditUser] = useState(null);
  const [currentPasswordResetUser, setCurrentPasswordResetUser] = useState(null);
  const [pagination, setPagination] = useState({
    limit: 20,
    offset: 0,
    total: 0
  });
  
  // Sorting state
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: 'asc'
  });

  // Form states
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'analyst',
    status: 'active',
    department: '',
    job_title: '',
    send_onboarding_email: false
  });

  const [editForm, setEditForm] = useState({
    name: '',
    role: '',
    status: '',
    department: '',
    job_title: ''
  });

  const [passwordResetForm, setPasswordResetForm] = useState({
    password: '',
    confirmPassword: '',
    sendEmail: false
  });

  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  // Get backend URL from environment
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://nkumin.com';

  // Role-based access control
  const isAdmin = () => {
    // Check if current user has admin role for MVP1 system
    // This handles both the mock user and real MVP1 user data
    return currentUser?.role === 'admin' || currentUser?.role === 'Admin' || currentUser?.role === 'ADMIN';
  };

  const canCreateUsers = isAdmin();
  const canManageUsers = isAdmin();
  const canBulkImport = isAdmin();

  // Show toast notification
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  // Get token from localStorage
  const getToken = () => {
    return localStorage.getItem('daakyi_session_id') || localStorage.getItem('mvp1_token');
  };

  // Password strength validation
  const validatePasswordStrength = (password) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const strength = {
      score: 0,
      requirements: []
    };

    if (password.length >= minLength) {
      strength.score += 1;
    } else {
      strength.requirements.push(`At least ${minLength} characters`);
    }

    if (hasUpperCase) {
      strength.score += 1;
    } else {
      strength.requirements.push('One uppercase letter');
    }

    if (hasLowerCase) {
      strength.score += 1;
    } else {
      strength.requirements.push('One lowercase letter');
    }

    if (hasNumbers) {
      strength.score += 1;
    } else {
      strength.requirements.push('One number');
    }

    if (hasSpecialChar) {
      strength.score += 1;
    } else {
      strength.requirements.push('One special character');
    }

    return strength;
  };

  // Email validation
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Form validation
  const validateCreateForm = () => {
    const errors = {};

    if (!createForm.name.trim()) {
      errors.name = 'Full name is required';
    }

    if (!createForm.email.trim()) {
      errors.email = 'Email is required';
    } else if (!validateEmail(createForm.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!createForm.password) {
      errors.password = 'Password is required';
    } else {
      const passwordStrength = validatePasswordStrength(createForm.password);
      if (passwordStrength.score < 4) {
        errors.password = `Password must meet requirements: ${passwordStrength.requirements.join(', ')}`;
      }
    }

    if (!createForm.role) {
      errors.role = 'Role is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateEditForm = () => {
    const errors = {};

    if (!editForm.name.trim()) {
      errors.name = 'Full name is required';
    }

    if (!editForm.role) {
      errors.role = 'Role is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePasswordResetForm = () => {
    const errors = {};

    if (!passwordResetForm.password) {
      errors.password = 'New password is required';
    } else {
      const passwordStrength = validatePasswordStrength(passwordResetForm.password);
      if (passwordStrength.score < 4) {
        errors.password = `Password must meet requirements: ${passwordStrength.requirements.join(', ')}`;
      }
    }

    if (!passwordResetForm.confirmPassword) {
      errors.confirmPassword = 'Please confirm the password';
    } else if (passwordResetForm.password !== passwordResetForm.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Fetch user management stats
  const fetchStats = async () => {
    try {
      const token = getToken();
      const response = await fetch(`${backendUrl}/api/mvp1/admin/user-management/dashboard-stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Fetch users with filters and pagination
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = getToken();
      
      // Build query parameters
      const params = new URLSearchParams({
        limit: pagination.limit.toString(),
        offset: pagination.offset.toString()
      });
      
      if (searchTerm) params.append('search', searchTerm);
      if (filters.role) params.append('role', filters.role);
      if (filters.status) params.append('status', filters.status);
      if (filters.department) params.append('department', filters.department);
      if (filters.job_title) params.append('job_title', filters.job_title);
      
      const response = await fetch(`${backendUrl}/api/mvp1/admin/user-management/users?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
        setPagination(prev => ({ ...prev, total: data.total_count }));
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount and when filters change
  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [searchTerm, filters, pagination.offset, pagination.limit, sortConfig]);

  // Handle user selection for bulk actions
  const handleUserSelection = (userId, checked) => {
    if (checked) {
      setSelectedUsers([...selectedUsers, userId]);
    } else {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    }
  };

  // Handle sorting
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Get sorted users
  const getSortedUsers = (usersList) => {
    if (!sortConfig.key) return usersList;

    return [...usersList].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      // Handle date sorting
      if (sortConfig.key === 'last_login' || sortConfig.key === 'created_at') {
        aValue = aValue ? new Date(aValue) : new Date(0);
        bValue = bValue ? new Date(bValue) : new Date(0);
      }
      // Handle string sorting
      else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue?.toLowerCase() || '';
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  };

  // Format date with tooltip
  const formatDateWithTooltip = (dateString, fallback = 'Never') => {
    if (!dateString) return { display: fallback, tooltip: null };
    
    const date = new Date(dateString);
    const displayDate = date.toLocaleDateString();
    const tooltipDate = date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    });
    
    return { display: displayDate, tooltip: tooltipDate };
  };

  // Get sort icon
  const getSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) {
      return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="w-4 h-4 text-blue-600" />
      : <ArrowDown className="w-4 h-4 text-blue-600" />;
  };

  // Enhanced search with suggestions
  const generateSearchSuggestions = (term) => {
    if (!term || term.length < 2) return [];
    
    const suggestions = new Set();
    const searchLower = term.toLowerCase();
    
    users.forEach(user => {
      // Add name suggestions
      if (user.name.toLowerCase().includes(searchLower)) {
        suggestions.add(user.name);
      }
      // Add email suggestions
      if (user.email.toLowerCase().includes(searchLower)) {
        suggestions.add(user.email);
      }
      // Add role suggestions
      if (user.role.toLowerCase().includes(searchLower)) {
        suggestions.add(user.role);
      }
      // Add department suggestions
      if (user.department && user.department.toLowerCase().includes(searchLower)) {
        suggestions.add(user.department);
      }
      // Add job title suggestions
      if (user.job_title && user.job_title.toLowerCase().includes(searchLower)) {
        suggestions.add(user.job_title);
      }
    });
    
    return Array.from(suggestions).slice(0, 5); // Limit to 5 suggestions
  };

  // Handle search input change
  const handleSearchChange = (value) => {
    setSearchTerm(value);
    const suggestions = generateSearchSuggestions(value);
    setSearchSuggestions(suggestions);
    setShowSuggestions(suggestions.length > 0 && value.length > 1);
  };

  // Highlight matching text in search results
  const highlightText = (text, searchTerm) => {
    if (!searchTerm || !text) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 font-medium rounded px-1">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  // Get unique values for filter options
  const getUniqueFilterValues = (field) => {
    const values = users.map(user => user[field]).filter(Boolean);
    return [...new Set(values)].sort();
  };

  // Handle bulk import completion
  const handleBulkImportComplete = (results) => {
    if (results.success && results.successful_imports > 0) {
      showToast(
        `Successfully imported ${results.successful_imports} users${
          results.failed_imports > 0 ? ` (${results.failed_imports} failed)` : ''
        }`, 
        'success'
      );
      // Refresh user list
      fetchUsers();
    } else if (results.failed_imports > 0) {
      showToast(`Import completed with ${results.failed_imports} failures`, 'warning');
    }
  };

  // Create user function
  const handleCreateUser = async () => {
    if (!validateCreateForm()) return;

    setIsSubmitting(true);
    try {
      const token = getToken();
      const response = await fetch(`${backendUrl}/api/mvp1/admin/user-management/users`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: createForm.name,
          email: createForm.email,
          role: createForm.role,
          department: createForm.department,
          job_title: createForm.job_title,
          status: createForm.status,
          send_onboarding_email: createForm.send_onboarding_email
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Show success message with email notification status
        if (createForm.send_onboarding_email && data.email_notification && data.email_notification.success) {
          showToast('User created successfully! Onboarding email sent.', 'success');
        } else if (createForm.send_onboarding_email && data.email_notification && !data.email_notification.success) {
          showToast('User created successfully! However, email notification failed to send.', 'warning');
        } else {
          showToast('User created successfully!', 'success');
        }
        
        setShowCreateModal(false);
        setCreateForm({
          name: '',
          email: '',
          password: '',
          role: 'analyst',
          status: 'active',
          department: '',
          job_title: '',
          send_onboarding_email: false
        });
        setFormErrors({});
        fetchUsers();
        fetchStats();
      } else {
        const error = await response.json();
        if (error.detail && error.detail.includes('already exists')) {
          setFormErrors({ email: 'A user with this email already exists' });
        } else {
          showToast(`Error: ${error.detail || 'Failed to create user'}`, 'error');
        }
      }
    } catch (error) {
      console.error('Error creating user:', error);
      showToast('Failed to create user. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit user function
  const handleEditUser = async () => {
    if (!validateEditForm()) return;

    setIsSubmitting(true);
    try {
      const token = getToken();
      const response = await fetch(`${backendUrl}/api/mvp1/admin/user-management/users/${currentEditUser.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: editForm.name,
          role: editForm.role,
          status: editForm.status,
          department: editForm.department,
          job_title: editForm.job_title
        })
      });
      
      if (response.ok) {
        showToast('User updated successfully!', 'success');
        setShowEditModal(false);
        setCurrentEditUser(null);
        setFormErrors({});
        fetchUsers();
        fetchStats();
      } else {
        const error = await response.json();
        showToast(`Error: ${error.detail || 'Failed to update user'}`, 'error');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      showToast('Failed to update user. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enhanced password reset function
  const handlePasswordResetEnhanced = async () => {
    if (!validatePasswordResetForm()) return;

    setIsSubmitting(true);
    try {
      const token = getToken();
      const response = await fetch(`${backendUrl}/api/mvp1/admin/user-management/users/${currentPasswordResetUser.id}/reset-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: currentPasswordResetUser.id,
          send_email: passwordResetForm.sendEmail,
          new_password: passwordResetForm.password
        })
      });
      
      if (response.ok) {
        showToast('Password reset successfully!', 'success');
        setShowPasswordResetModal(false);
        setCurrentPasswordResetUser(null);
        setPasswordResetForm({
          password: '',
          confirmPassword: '',
          sendEmail: false
        });
        setFormErrors({});
        fetchUsers();
      } else {
        const error = await response.json();
        showToast(`Error: ${error.detail || 'Failed to reset password'}`, 'error');
      }
    } catch (error) {
      console.error('Error resetting password:', error);
      showToast('Failed to reset password. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open edit modal
  const openEditModal = (user) => {
    setCurrentEditUser(user);
    setEditForm({
      name: user.name,
      role: user.role,
      status: user.status,
      department: user.department || '',
      job_title: user.job_title || ''
    });
    setFormErrors({});
    setShowEditModal(true);
  };

  // Open password reset modal
  const openPasswordResetModal = (user) => {
    setCurrentPasswordResetUser(user);
    setPasswordResetForm({
      password: '',
      confirmPassword: '',
      sendEmail: false
    });
    setFormErrors({});
    setShowPasswordResetModal(true);
  };

  // Handle bulk actions
  const handleBulkAction = async (action) => {
    if (selectedUsers.length === 0) return;
    
    if (!window.confirm(`Are you sure you want to ${action} ${selectedUsers.length} user(s)?`)) {
      return;
    }
    
    try {
      const token = getToken();
      const response = await fetch(`${backendUrl}/api/mvp1/admin/user-management/users/bulk-action`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_ids: selectedUsers,
          action: action
        })
      });
      
      if (response.ok) {
        alert(`Bulk ${action} completed successfully`);
        setSelectedUsers([]);
        fetchUsers();
        fetchStats();
      } else {
        const error = await response.json();
        alert(`Error: ${error.detail}`);
      }
    } catch (error) {
      console.error('Error performing bulk action:', error);
      alert('Failed to perform bulk action');
    }
  };

  // Handle password reset (opens modal)
  const handlePasswordReset = async (userId) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      openPasswordResetModal(user);
    }
  };

  // Get status badge color
  const getStatusBadge = (status) => {
    const statusConfig = {
      'active': { color: 'bg-green-100 text-green-800', icon: CheckCircle, text: 'Active' },
      'inactive': { color: 'bg-red-100 text-red-800', icon: XCircle, text: 'Inactive' },
      'pending': { color: 'bg-yellow-100 text-yellow-800', icon: Clock, text: 'Pending' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    const IconComponent = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <IconComponent className="w-3 h-3 mr-1" />
        {config.text}
      </span>
    );
  };

  // Get role badge color
  const getRoleBadge = (role) => {
    const roleConfig = {
      'admin': { color: 'bg-purple-100 text-purple-800', icon: Shield },
      'analyst': { color: 'bg-blue-100 text-blue-800', icon: User },
      'auditor': { color: 'bg-indigo-100 text-indigo-800', icon: Eye },
      'leadership': { color: 'bg-amber-100 text-amber-800', icon: User }
    };
    
    const config = roleConfig[role] || roleConfig.analyst;
    const IconComponent = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <IconComponent className="w-3 h-3 mr-1" />
        {role}
      </span>
    );
  };

  if (loading && !users.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white p-6 rounded-xl shadow-sm">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
            <p className="text-gray-600 mt-1">Manage users, roles, and permissions</p>
          </div>
          <div className="flex items-center space-x-4">
            {canCreateUsers && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <UserPlus className="w-5 h-5" />
                <span>Create User</span>
              </button>
            )}
            {canBulkImport && (
              <button
                onClick={() => setShowBulkImport(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <Upload className="w-5 h-5" />
                <span>Bulk Import</span>
              </button>
            )}
          </div>
        </div>

        {/* Role-based Access Information */}
        {!isAdmin() && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center">
              <Shield className="w-5 h-5 text-blue-600 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-blue-800">Read-Only Access</h4>
                <p className="text-sm text-blue-600 mt-1">
                  You have read-only access to user information. User management features are restricted to administrators.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_users}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold text-green-600">{stats.active_users}</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Users</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.pending_users}</p>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Recent Registrations</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.recent_registrations}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <UserPlus className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        {/* Enhanced Search and Filtering */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
          <div className="flex flex-col space-y-4">
            {/* Search Bar with Suggestions */}
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, role, department, or job title..."
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={() => setShowSuggestions(searchSuggestions.length > 0 && searchTerm.length > 1)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
                {searchTerm && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSearchSuggestions([]);
                      setShowSuggestions(false);
                    }}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              {/* Search Suggestions Dropdown */}
              {showSuggestions && searchSuggestions.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {searchSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSearchTerm(suggestion);
                        setShowSuggestions(false);
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <Search className="w-4 h-4 text-gray-400" />
                        <span>{highlightText(suggestion, searchTerm)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Enhanced Filters */}
            <div className="flex flex-wrap gap-4">
              {/* Role Filter */}
              <div className="flex flex-col">
                <label className="text-xs font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={filters.role}
                  onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[120px]"
                >
                  <option value="">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="analyst">Analyst</option>
                  <option value="auditor">Auditor</option>
                  <option value="leadership">Leadership</option>
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex flex-col">
                <label className="text-xs font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[120px]"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending">Pending</option>
                </select>
              </div>

              {/* Department Filter */}
              <div className="flex flex-col">
                <label className="text-xs font-medium text-gray-700 mb-1">Department</label>
                <select
                  value={filters.department}
                  onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[140px]"
                >
                  <option value="">All Departments</option>
                  {getUniqueFilterValues('department').map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              {/* Job Title Filter */}
              <div className="flex flex-col">
                <label className="text-xs font-medium text-gray-700 mb-1">Job Title</label>
                <select
                  value={filters.job_title}
                  onChange={(e) => setFilters({ ...filters, job_title: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[140px]"
                >
                  <option value="">All Job Titles</option>
                  {getUniqueFilterValues('job_title').map(title => (
                    <option key={title} value={title}>{title}</option>
                  ))}
                </select>
              </div>

              {/* Clear Filters Button */}
              {(filters.role || filters.status || filters.department || filters.job_title || searchTerm) && (
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setFilters({ role: '', status: '', department: '', job_title: '' });
                      setSearchTerm('');
                      setSearchSuggestions([]);
                      setShowSuggestions(false);
                    }}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
                  >
                    <X className="w-4 h-4" />
                    <span>Clear All</span>
                  </button>
                </div>
              )}
            </div>

            {/* Active Filters Display */}
            {(filters.role || filters.status || filters.department || filters.job_title || searchTerm) && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-200">
                <span className="text-xs font-medium text-gray-500">Active filters:</span>
                {searchTerm && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                    Search: "{searchTerm}"
                    <button
                      onClick={() => setSearchTerm('')}
                      className="ml-1 text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.role && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
                    Role: {filters.role}
                    <button
                      onClick={() => setFilters({ ...filters, role: '' })}
                      className="ml-1 text-purple-600 hover:text-purple-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.status && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                    Status: {filters.status}
                    <button
                      onClick={() => setFilters({ ...filters, status: '' })}
                      className="ml-1 text-green-600 hover:text-green-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.department && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-800">
                    Department: {filters.department}
                    <button
                      onClick={() => setFilters({ ...filters, department: '' })}
                      className="ml-1 text-amber-600 hover:text-amber-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.job_title && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-indigo-100 text-indigo-800">
                    Job Title: {filters.job_title}
                    <button
                      onClick={() => setFilters({ ...filters, job_title: '' })}
                      className="ml-1 text-indigo-600 hover:text-indigo-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Bulk Actions */}
          {canManageUsers && selectedUsers.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-blue-800">
                  {selectedUsers.length} user(s) selected
                </span>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleBulkAction('activate')}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    Activate
                  </button>
                  <button
                    onClick={() => handleBulkAction('deactivate')}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    Deactivate
                  </button>
                  <button
                    onClick={() => handleBulkAction('delete')}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Users Table */}
        <div 
          className="rounded-xl shadow-sm border overflow-hidden"
          style={{
            backgroundColor: 'var(--daakyi-background-card)',
            borderColor: 'var(--daakyi-border)'
          }}
        >
          <div className="overflow-x-auto">
            <table 
              className="min-w-full divide-y"
              style={{ borderColor: 'var(--daakyi-border)' }}
            >
              <thead 
                style={{ 
                  backgroundColor: 'var(--daakyi-background-alt)' 
                }}
              >
                <tr>
                  <th className="px-6 py-3 text-left">
                    {canManageUsers && (
                      <input
                        type="checkbox"
                        checked={selectedUsers.length === users.length && users.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedUsers(users.map(u => u.id));
                          } else {
                            setSelectedUsers([]);
                          }
                        }}
                        className="rounded focus:ring-2 transition-all duration-200"
                        style={{
                          borderColor: 'var(--daakyi-border)',
                          color: 'var(--daakyi-primary)'
                        }}
                        onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px rgba(37, 99, 235, 0.2)'}
                        onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
                      />
                    )}
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--daakyi-text-muted)' }}
                  >
                    User
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--daakyi-text-muted)' }}
                  >
                    Role
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--daakyi-text-muted)' }}
                  >
                    Status
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--daakyi-text-muted)' }}
                  >
                    Department
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--daakyi-text-muted)' }}
                  >
                    Job Title
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer transition-colors duration-200"
                    style={{ color: 'var(--daakyi-text-muted)' }}
                    onClick={() => handleSort('created_at')}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--daakyi-background)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Created Date</span>
                      {getSortIcon('created_at')}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer transition-colors duration-200"
                    style={{ color: 'var(--daakyi-text-muted)' }}
                    onClick={() => handleSort('last_login')}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--daakyi-background)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Last Login</span>
                      {getSortIcon('last_login')}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--daakyi-text-muted)' }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {getSortedUsers(users).map((user) => {
                  const createdDate = formatDateWithTooltip(user.created_at);
                  const lastLoginDate = formatDateWithTooltip(user.last_login);
                  
                  return (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      {canManageUsers && (
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={(e) => handleUserSelection(user.id, e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {highlightText(user.name, searchTerm)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {highlightText(user.email, searchTerm)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(user.status)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {highlightText(user.department || 'N/A', searchTerm)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="text-sm text-gray-900 mb-1">
                        {highlightText(user.job_title || 'N/A', searchTerm)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span 
                          title={createdDate.tooltip}
                          className="cursor-help border-b border-dotted border-gray-300 hover:border-gray-500 transition-colors"
                        >
                          {createdDate.display}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span 
                          title={lastLoginDate.tooltip}
                          className={`cursor-help border-b border-dotted transition-colors ${
                            lastLoginDate.display === 'Never' 
                              ? 'text-gray-400 border-gray-300' 
                              : 'border-gray-300 hover:border-gray-500'
                          }`}
                        >
                          {lastLoginDate.display}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => setShowUserDetails(user)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canManageUsers && (
                          <>
                            <button
                              onClick={() => handlePasswordReset(user.id)}
                              className="text-yellow-600 hover:text-yellow-900 p-1"
                              title="Reset Password"
                            >
                              <Key className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openEditModal(user)}
                              className="text-gray-600 hover:text-gray-900 p-1"
                              title="Edit User"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.total > pagination.limit && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setPagination(prev => ({ ...prev, offset: Math.max(0, prev.offset - prev.limit) }))}
                  disabled={pagination.offset === 0}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPagination(prev => ({ ...prev, offset: prev.offset + prev.limit }))}
                  disabled={pagination.offset + pagination.limit >= pagination.total}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">{pagination.offset + 1}</span> to{' '}
                    <span className="font-medium">
                      {Math.min(pagination.offset + pagination.limit, pagination.total)}
                    </span>{' '}
                    of <span className="font-medium">{pagination.total}</span> results
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, offset: Math.max(0, prev.offset - prev.limit) }))}
                      disabled={pagination.offset === 0}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, offset: prev.offset + prev.limit }))}
                      disabled={pagination.offset + pagination.limit >= pagination.total}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Security Notice */}
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-amber-800">Security Notice</h3>
              <div className="mt-2 text-sm text-amber-700">
                <p>
                  Users must be explicitly created by administrators. Auto-creation has been disabled for security. 
                  All password resets generate temporary passwords that require immediate change upon first login.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div 
            className="relative top-10 mx-auto p-6 border w-full max-w-md shadow-2xl rounded-lg"
            style={{
              backgroundColor: 'var(--daakyi-background-card)',
              borderColor: 'var(--daakyi-border)',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 
                className="text-xl font-semibold"
                style={{ color: 'var(--daakyi-text)' }}
              >
                Create New User
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="transition-colors duration-200 p-2 rounded-md hover:bg-gray-100"
                style={{ color: 'var(--daakyi-text-muted)' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--daakyi-background-alt)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleCreateUser(); }}>
              <div className="space-y-4">
                {/* Full Name */}
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: 'var(--daakyi-text-secondary)' }}
                  >
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-all duration-200 ${
                      formErrors.name ? 'border-red-500' : ''
                    }`}
                    style={{
                      borderColor: formErrors.name ? '#ef4444' : 'var(--daakyi-border)',
                      backgroundColor: formErrors.name ? '#fef2f2' : 'var(--daakyi-background)',
                      color: 'var(--daakyi-text)'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = 'var(--daakyi-primary)';
                      e.target.style.boxShadow = '0 0 0 2px rgba(37, 99, 235, 0.2)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = formErrors.name ? '#ef4444' : 'var(--daakyi-border)';
                      e.target.style.boxShadow = 'none';
                    }}
                    placeholder="Enter full name"
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: 'var(--daakyi-text-secondary)' }}
                  >
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-all duration-200 ${
                      formErrors.email ? 'border-red-500' : ''
                    }`}
                    style={{
                      borderColor: formErrors.email ? '#ef4444' : 'var(--daakyi-border)',
                      backgroundColor: formErrors.email ? '#fef2f2' : 'var(--daakyi-background)',
                      color: 'var(--daakyi-text)'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = 'var(--daakyi-primary)';
                      e.target.style.boxShadow = '0 0 0 2px rgba(37, 99, 235, 0.2)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = formErrors.email ? '#ef4444' : 'var(--daakyi-border)';
                      e.target.style.boxShadow = 'none';
                    }}
                    placeholder="Enter email address"
                  />
                  {formErrors.email && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: 'var(--daakyi-text-secondary)' }}
                  >
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={createForm.password}
                      onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                      className={`w-full px-3 py-2 pr-10 border rounded-md focus:outline-none focus:ring-2 transition-all duration-200 ${
                        formErrors.password ? 'border-red-500' : ''
                      }`}
                      style={{
                        borderColor: formErrors.password ? '#ef4444' : 'var(--daakyi-border)',
                        backgroundColor: formErrors.password ? '#fef2f2' : 'var(--daakyi-background)',
                        color: 'var(--daakyi-text)'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = 'var(--daakyi-primary)';
                        e.target.style.boxShadow = '0 0 0 2px rgba(37, 99, 235, 0.2)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = formErrors.password ? '#ef4444' : 'var(--daakyi-border)';
                        e.target.style.boxShadow = 'none';
                      }}
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center transition-colors duration-200"
                      style={{ color: 'var(--daakyi-text-muted)' }}
                      onMouseEnter={(e) => e.currentTarget.style.color = 'var(--daakyi-text-secondary)'}
                      onMouseLeave={(e) => e.currentTarget.style.color = 'var(--daakyi-text-muted)'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {formErrors.password && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.password}</p>
                  )}
                  {createForm.password && (
                    <div className="mt-2">
                      <div 
                        className="text-xs"
                        style={{ color: 'var(--daakyi-text-secondary)' }}
                      >
                        Password strength:
                      </div>
                      <div className="flex space-x-1 mt-1">
                        {Array.from({ length: 5 }).map((_, i) => {
                          const strength = validatePasswordStrength(createForm.password);
                          return (
                            <div
                              key={i}
                              className="h-1 flex-1 rounded transition-colors duration-200"
                              style={{
                                backgroundColor: i < strength.score 
                                  ? 'var(--daakyi-success)' 
                                  : 'var(--daakyi-background-alt)'
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role *
                  </label>
                  <select
                    value={createForm.role}
                    onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.role ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="analyst">Analyst</option>
                    <option value="auditor">Auditor</option>
                    <option value="leadership">Leadership</option>
                    <option value="admin">Admin</option>
                  </select>
                  {formErrors.role && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.role}</p>
                  )}
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="status"
                        value="active"
                        checked={createForm.status === 'active'}
                        onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}
                        className="mr-2"
                      />
                      Active
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="status"
                        value="inactive"
                        checked={createForm.status === 'inactive'}
                        onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}
                        className="mr-2"
                      />
                      Inactive
                    </label>
                  </div>
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={createForm.department}
                    onChange={(e) => setCreateForm({ ...createForm, department: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter department (optional)"
                  />
                </div>

                {/* Job Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={createForm.job_title}
                    onChange={(e) => setCreateForm({ ...createForm, job_title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter job title (optional)"
                  />
                </div>

                {/* Send Onboarding Email */}
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={createForm.send_onboarding_email}
                      onChange={(e) => setCreateForm({ ...createForm, send_onboarding_email: e.target.checked })}
                      className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Send onboarding email</span>
                  </label>
                  <p className="mt-1 text-xs text-gray-500">
                    Send a welcome email with login instructions and password reset link
                  </p>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  style={{
                    color: 'var(--daakyi-text-secondary)',
                    backgroundColor: 'var(--daakyi-background-alt)',
                    borderColor: 'var(--daakyi-border)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--daakyi-background)';
                    e.currentTarget.style.color = 'var(--daakyi-text)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--daakyi-background-alt)';
                    e.currentTarget.style.color = 'var(--daakyi-text-secondary)';
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-white rounded-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center shadow-sm hover:shadow-md"
                  style={{
                    backgroundColor: 'var(--daakyi-primary)',
                    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubmitting) {
                      e.currentTarget.style.backgroundColor = 'var(--daakyi-primary-hover)';
                      e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--daakyi-primary)';
                    e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1)';
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Create User
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && currentEditUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-6 border w-full max-w-md shadow-lg rounded-lg bg-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Edit User</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleEditUser(); }}>
              <div className="space-y-4">
                {/* Email (Read-only) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={currentEditUser.email}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500 cursor-not-allowed"
                  />
                  <p className="mt-1 text-xs text-gray-500">Email cannot be changed after creation</p>
                </div>

                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter full name"
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>
                  )}
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role *
                  </label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.role ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="analyst">Analyst</option>
                    <option value="auditor">Auditor</option>
                    <option value="leadership">Leadership</option>
                    <option value="admin">Admin</option>
                  </select>
                  {formErrors.role && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.role}</p>
                  )}
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="editStatus"
                        value="active"
                        checked={editForm.status === 'active'}
                        onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                        className="mr-2"
                      />
                      Active
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="editStatus"
                        value="inactive"
                        checked={editForm.status === 'inactive'}
                        onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                        className="mr-2"
                      />
                      Inactive
                    </label>
                  </div>
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter department (optional)"
                  />
                </div>

                {/* Job Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={editForm.job_title}
                    onChange={(e) => setEditForm({ ...editForm, job_title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter job title (optional)"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Update User
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {showPasswordResetModal && currentPasswordResetUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-6 border w-full max-w-md shadow-lg rounded-lg bg-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Reset Password</h3>
              <button
                onClick={() => setShowPasswordResetModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm text-blue-800">
                <strong>User:</strong> {currentPasswordResetUser.name} ({currentPasswordResetUser.email})
              </p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handlePasswordResetEnhanced(); }}>
              <div className="space-y-4">
                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    New Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordResetForm.password}
                      onChange={(e) => setPasswordResetForm({ ...passwordResetForm, password: e.target.value })}
                      className={`w-full px-3 py-2 pr-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        formErrors.password ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4 text-gray-400" />
                      ) : (
                        <Eye className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {formErrors.password && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.password}</p>
                  )}
                  {passwordResetForm.password && (
                    <div className="mt-2">
                      <div className="text-xs text-gray-600">Password strength:</div>
                      <div className="flex space-x-1 mt-1">
                        {Array.from({ length: 5 }).map((_, i) => {
                          const strength = validatePasswordStrength(passwordResetForm.password);
                          return (
                            <div
                              key={i}
                              className={`h-1 flex-1 rounded ${
                                i < strength.score ? 'bg-green-500' : 'bg-gray-200'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={passwordResetForm.confirmPassword}
                      onChange={(e) => setPasswordResetForm({ ...passwordResetForm, confirmPassword: e.target.value })}
                      className={`w-full px-3 py-2 pr-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        formErrors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4 text-gray-400" />
                      ) : (
                        <Eye className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {formErrors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.confirmPassword}</p>
                  )}
                  {passwordResetForm.password && passwordResetForm.confirmPassword && (
                    <div className="mt-1 flex items-center">
                      {passwordResetForm.password === passwordResetForm.confirmPassword ? (
                        <div className="flex items-center text-green-600">
                          <Check className="w-4 h-4 mr-1" />
                          <span className="text-xs">Passwords match</span>
                        </div>
                      ) : (
                        <div className="flex items-center text-red-600">
                          <X className="w-4 h-4 mr-1" />
                          <span className="text-xs">Passwords do not match</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Send Email Notification */}
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={passwordResetForm.sendEmail}
                      onChange={(e) => setPasswordResetForm({ ...passwordResetForm, sendEmail: e.target.checked })}
                      className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Send password reset notification email</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowPasswordResetModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Resetting...
                    </>
                  ) : (
                    <>
                      <Key className="w-4 h-4 mr-2" />
                      Reset Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Modal - Placeholder */}
      {showUserDetails && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">User Details</h3>
              <div className="space-y-2">
                <p><strong>Name:</strong> {showUserDetails.name}</p>
                <p><strong>Email:</strong> {showUserDetails.email}</p>
                <p><strong>Role:</strong> {showUserDetails.role}</p>
                <p><strong>Status:</strong> {showUserDetails.status}</p>
                <p><strong>Department:</strong> {showUserDetails.department}</p>
                <p><strong>Job Title:</strong> {showUserDetails.job_title}</p>
              </div>
              <div className="flex justify-end mt-4">
                <button
                  onClick={() => setShowUserDetails(null)}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50">
          <div className={`p-4 rounded-lg shadow-lg flex items-center space-x-2 ${
            toast.type === 'success' 
              ? 'bg-green-100 border border-green-400 text-green-700' 
              : toast.type === 'warning'
              ? 'bg-yellow-100 border border-yellow-400 text-yellow-700'
              : 'bg-red-100 border border-red-400 text-red-700'
          }`}>
            {toast.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : toast.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
            <span className="font-medium">{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="ml-2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Bulk User Import Modal */}
      {showBulkImport && (
        <BulkUserImport
          onClose={() => setShowBulkImport(false)}
          onImportComplete={handleBulkImportComplete}
        />
      )}
    </div>
  );
};

export default UserManagementDashboard;