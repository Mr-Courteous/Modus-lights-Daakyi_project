import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  CheckCircle, AlertCircle, Info, XCircle, X, Bell, 
  Clock, User, FileText, Mail, Phone 
} from 'lucide-react';

// Notification Context
const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

// Notification Types
const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// Notification Categories for Evidence Workflow
const NOTIFICATION_CATEGORIES = {
  EVIDENCE_UPLOADED: 'evidence_uploaded',
  EVIDENCE_APPROVED: 'evidence_approved',
  EVIDENCE_REJECTED: 'evidence_rejected',
  EVIDENCE_REVISION_REQUIRED: 'evidence_revision_required',
  REVIEW_ASSIGNED: 'review_assigned',
  REVIEW_OVERDUE: 'review_overdue',
  BULK_OPERATION_COMPLETED: 'bulk_operation_completed',
  ASSESSMENT_STATUS_CHANGE: 'assessment_status_change'
};

// Toast Notification Component
const ToastNotification = ({ notification, onClose }) => {
  const getIcon = () => {
    switch (notification.type) {
      case NOTIFICATION_TYPES.SUCCESS:
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case NOTIFICATION_TYPES.ERROR:
        return <XCircle className="w-5 h-5 text-red-600" />;
      case NOTIFICATION_TYPES.WARNING:
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case NOTIFICATION_TYPES.INFO:
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getBackgroundColor = () => {
    switch (notification.type) {
      case NOTIFICATION_TYPES.SUCCESS:
        return 'bg-green-50 border-green-200';
      case NOTIFICATION_TYPES.ERROR:
        return 'bg-red-50 border-red-200';
      case NOTIFICATION_TYPES.WARNING:
        return 'bg-yellow-50 border-yellow-200';
      case NOTIFICATION_TYPES.INFO:
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const getTextColor = () => {
    switch (notification.type) {
      case NOTIFICATION_TYPES.SUCCESS:
        return 'text-green-800';
      case NOTIFICATION_TYPES.ERROR:
        return 'text-red-800';
      case NOTIFICATION_TYPES.WARNING:
        return 'text-yellow-800';
      case NOTIFICATION_TYPES.INFO:
      default:
        return 'text-blue-800';
    }
  };

  useEffect(() => {
    if (notification.autoClose !== false) {
      const timer = setTimeout(() => {
        onClose(notification.id);
      }, notification.duration || 5000);

      return () => clearTimeout(timer);
    }
  }, [notification.id, notification.autoClose, notification.duration, onClose]);

  return (
    <div className={`flex items-start p-4 mb-3 border rounded-lg shadow-sm transition-all duration-300 animate-slide-in ${getBackgroundColor()}`}>
      <div className="flex-shrink-0 mr-3">
        {getIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-medium ${getTextColor()}`}>
          {notification.title}
        </div>
        {notification.message && (
          <div className={`text-sm mt-1 ${getTextColor()} opacity-90`}>
            {notification.message}
          </div>
        )}
        {notification.actions && (
          <div className="mt-2 flex space-x-2">
            {notification.actions.map((action, index) => (
              <button
                key={index}
                onClick={action.onClick}
                className={`text-xs font-medium px-2 py-1 rounded transition-colors duration-150 ${
                  action.primary 
                    ? 'bg-purple-600 text-white hover:bg-purple-700'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        onClick={() => onClose(notification.id)}
        className="flex-shrink-0 ml-2 p-1 rounded-full hover:bg-black hover:bg-opacity-10 transition-colors duration-150"
      >
        <X className="w-4 h-4 text-slate-500" />
      </button>
    </div>
  );
};

// In-App Notification Bell Component
const NotificationBell = ({ notifications, onMarkAsRead, onMarkAllAsRead }) => {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      onMarkAsRead(notification.id);
    }
    if (notification.onClick) {
      notification.onClick();
    }
    setIsOpen(false);
  };

  const getNotificationIcon = (category) => {
    switch (category) {
      case NOTIFICATION_CATEGORIES.EVIDENCE_UPLOADED:
      case NOTIFICATION_CATEGORIES.EVIDENCE_APPROVED:
      case NOTIFICATION_CATEGORIES.EVIDENCE_REJECTED:
        return <FileText className="w-4 h-4" />;
      case NOTIFICATION_CATEGORIES.REVIEW_ASSIGNED:
      case NOTIFICATION_CATEGORIES.REVIEW_OVERDUE:
        return <User className="w-4 h-4" />;
      case NOTIFICATION_CATEGORIES.BULK_OPERATION_COMPLETED:
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const notificationTime = new Date(timestamp);
    const diffMs = now - notificationTime;
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays}d ago`;
    if (diffHours > 0) return `${diffHours}h ago`;
    if (diffMinutes > 0) return `${diffMinutes}m ago`;
    return 'Just now';
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-600 hover:text-slate-900 transition-colors duration-150"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          ></div>
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-slate-200 z-50 max-h-96 overflow-hidden">
            <div className="p-4 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Notifications</h3>
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllAsRead}
                    className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
            </div>
            
            <div className="max-h-64 overflow-y-auto">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors duration-150 ${
                      !notification.read ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                        !notification.read ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {getNotificationIcon(notification.category)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm font-medium ${
                          !notification.read ? 'text-slate-900' : 'text-slate-700'
                        }`}>
                          {notification.title}
                        </div>
                        <div className="text-sm text-slate-600 mt-1">
                          {notification.message}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {formatTimeAgo(notification.timestamp)}
                        </div>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-purple-500 rounded-full flex-shrink-0 mt-2"></div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center">
                  <Bell className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-slate-500">No notifications</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Main Notification Provider Component
export const NotificationProvider = ({ children }) => {
  const [toastNotifications, setToastNotifications] = useState([]);
  const [inAppNotifications, setInAppNotifications] = useState([]);
  const [notificationSettings, setNotificationSettings] = useState({
    emailAlerts: true,
    inAppNotifications: true,
    escalationRules: {
      reviewOverdueHours: 72,
      escalateToManager: true,
      secondEscalationHours: 120
    }
  });

  // Add toast notification
  const addToast = (notification) => {
    const id = Date.now() + Math.random();
    const newNotification = {
      id,
      type: NOTIFICATION_TYPES.INFO,
      autoClose: true,
      duration: 5000,
      ...notification
    };
    
    setToastNotifications(prev => [...prev, newNotification]);
    return id;
  };

  // Remove toast notification
  const removeToast = (id) => {
    setToastNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Add in-app notification
  const addInAppNotification = (notification) => {
    const id = Date.now() + Math.random();
    const newNotification = {
      id,
      timestamp: new Date().toISOString(),
      read: false,
      ...notification
    };
    
    setInAppNotifications(prev => [newNotification, ...prev]);
    return id;
  };

  // Mark notification as read
  const markAsRead = (id) => {
    setInAppNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    setInAppNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    );
  };

  // Evidence workflow notification helpers
  const notifyEvidenceUploaded = (evidenceName, uploaderName) => {
    addToast({
      type: NOTIFICATION_TYPES.SUCCESS,
      title: 'Evidence Uploaded',
      message: `${evidenceName} has been uploaded by ${uploaderName}`,
      category: NOTIFICATION_CATEGORIES.EVIDENCE_UPLOADED
    });

    addInAppNotification({
      title: 'Evidence Uploaded',
      message: `${evidenceName} has been uploaded and is pending review`,
      category: NOTIFICATION_CATEGORIES.EVIDENCE_UPLOADED,
      onClick: () => window.location.href = '/evidence/review'
    });
  };

  const notifyEvidenceApproved = (evidenceName, reviewerName) => {
    addToast({
      type: NOTIFICATION_TYPES.SUCCESS,
      title: 'Evidence Approved',
      message: `${evidenceName} has been approved by ${reviewerName}`,
      category: NOTIFICATION_CATEGORIES.EVIDENCE_APPROVED
    });

    addInAppNotification({
      title: 'Evidence Approved',
      message: `Your evidence "${evidenceName}" has been approved`,
      category: NOTIFICATION_CATEGORIES.EVIDENCE_APPROVED
    });
  };

  const notifyEvidenceRejected = (evidenceName, reviewerName, reason) => {
    addToast({
      type: NOTIFICATION_TYPES.ERROR,
      title: 'Evidence Rejected',
      message: `${evidenceName} was rejected by ${reviewerName}`,
      category: NOTIFICATION_CATEGORIES.EVIDENCE_REJECTED,
      autoClose: false,
      actions: [
        {
          label: 'View Details',
          primary: true,
          onClick: () => window.location.href = '/evidence/review'
        }
      ]
    });

    addInAppNotification({
      title: 'Evidence Rejected',
      message: `Your evidence "${evidenceName}" requires revision: ${reason}`,
      category: NOTIFICATION_CATEGORIES.EVIDENCE_REJECTED,
      onClick: () => window.location.href = '/evidence/review'
    });
  };

  const notifyRevisionRequired = (evidenceName, reviewerName, requirements) => {
    addToast({
      type: NOTIFICATION_TYPES.WARNING,
      title: 'Revision Required',
      message: `${evidenceName} needs revision`,
      category: NOTIFICATION_CATEGORIES.EVIDENCE_REVISION_REQUIRED,
      autoClose: false,
      actions: [
        {
          label: 'View Requirements',
          primary: true,
          onClick: () => window.location.href = '/evidence/review'
        }
      ]
    });

    addInAppNotification({
      title: 'Evidence Revision Required',
      message: `${evidenceName} needs revision. ${requirements.length} item(s) to address.`,
      category: NOTIFICATION_CATEGORIES.EVIDENCE_REVISION_REQUIRED,
      onClick: () => window.location.href = '/evidence/review'
    });
  };

  const notifyReviewAssigned = (evidenceName, assigneeName) => {
    addToast({
      type: NOTIFICATION_TYPES.INFO,
      title: 'Review Assigned',
      message: `You have been assigned to review ${evidenceName}`,
      category: NOTIFICATION_CATEGORIES.REVIEW_ASSIGNED
    });

    addInAppNotification({
      title: 'Review Assigned',
      message: `You have been assigned to review "${evidenceName}"`,
      category: NOTIFICATION_CATEGORIES.REVIEW_ASSIGNED,
      onClick: () => window.location.href = '/evidence/review'
    });
  };

  const notifyReviewOverdue = (evidenceName, daysPastDue) => {
    addToast({
      type: NOTIFICATION_TYPES.WARNING,
      title: 'Review Overdue',
      message: `${evidenceName} review is ${daysPastDue} days overdue`,
      category: NOTIFICATION_CATEGORIES.REVIEW_OVERDUE,
      autoClose: false,
      actions: [
        {
          label: 'Review Now',
          primary: true,
          onClick: () => window.location.href = '/evidence/review'
        }
      ]
    });

    addInAppNotification({
      title: 'Review Overdue',
      message: `Evidence review for "${evidenceName}" is ${daysPastDue} days overdue`,
      category: NOTIFICATION_CATEGORIES.REVIEW_OVERDUE,
      onClick: () => window.location.href = '/evidence/review'
    });
  };

  const notifyBulkOperationCompleted = (operationType, successCount, failedCount) => {
    const isSuccess = failedCount === 0;
    addToast({
      type: isSuccess ? NOTIFICATION_TYPES.SUCCESS : NOTIFICATION_TYPES.WARNING,
      title: 'Bulk Operation Completed',
      message: `${operationType}: ${successCount} successful${failedCount > 0 ? `, ${failedCount} failed` : ''}`,
      category: NOTIFICATION_CATEGORIES.BULK_OPERATION_COMPLETED,
      duration: 8000
    });

    addInAppNotification({
      title: 'Bulk Operation Completed',
      message: `${operationType} completed: ${successCount} items processed successfully${failedCount > 0 ? `, ${failedCount} failed` : ''}`,
      category: NOTIFICATION_CATEGORIES.BULK_OPERATION_COMPLETED
    });
  };

  // Escalation logic
  const checkAndEscalateOverdueReviews = async () => {
    try {
      const token = localStorage.getItem('daakyi_session_id');
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL || ''}/api/evidence-lifecycle/evidence/dashboard/pending-reviews?priority=urgent`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const overdueReviews = await response.json();
        overdueReviews.forEach(review => {
          const hoursOverdue = Math.floor(
            (new Date() - new Date(review.submitted_at)) / (1000 * 60 * 60)
          );
          
          if (hoursOverdue >= notificationSettings.escalationRules.reviewOverdueHours) {
            notifyReviewOverdue(review.evidence_name, Math.floor(hoursOverdue / 24));
          }
        });
      }
    } catch (error) {
      console.error('Error checking overdue reviews:', error);
    }
  };

  // Check for overdue reviews periodically
  useEffect(() => {
    const interval = setInterval(checkAndEscalateOverdueReviews, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [notificationSettings.escalationRules]);

  const contextValue = {
    // Toast notifications
    addToast,
    removeToast,
    toastNotifications,
    
    // In-app notifications
    addInAppNotification,
    markAsRead,
    markAllAsRead,
    inAppNotifications,
    
    // Settings
    notificationSettings,
    setNotificationSettings,
    
    // Evidence workflow helpers
    notifyEvidenceUploaded,
    notifyEvidenceApproved,
    notifyEvidenceRejected,
    notifyRevisionRequired,
    notifyReviewAssigned,
    notifyReviewOverdue,
    notifyBulkOperationCompleted,
    
    // Types and categories
    NOTIFICATION_TYPES,
    NOTIFICATION_CATEGORIES
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-50 w-80">
        {toastNotifications.map(notification => (
          <ToastNotification
            key={notification.id}
            notification={notification}
            onClose={removeToast}
          />
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

// Export individual components for use in other parts of the app
export { ToastNotification, NotificationBell, NOTIFICATION_TYPES, NOTIFICATION_CATEGORIES };

// Custom CSS for animations (to be added to index.css)
export const notificationStyles = `
@keyframes slide-in {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.animate-slide-in {
  animation: slide-in 0.3s ease-out;
}
`;