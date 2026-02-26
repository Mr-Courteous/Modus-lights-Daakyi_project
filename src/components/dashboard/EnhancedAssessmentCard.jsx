import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Users, 
  Shield, 
  Upload, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  Eye,
  Edit,
  Download
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import DaakyiTooltip from '../ui/DaakyiTooltip';
import DaakyiButton from '../ui/DaakyiButton';
import { DaakyiProgressBar } from '../ui/DaakyiLoader';
import { cn } from '../../lib/utils';

/**
 * Enhanced Assessment Card Component
 * 
 * Features Phase 4.3 enhancements:
 * - Interactive hover tooltips with detailed information
 * - Progress visualizations with trend indicators
 * - Action buttons for quick access
 * - Mobile-optimized touch interactions
 * - Accessible keyboard navigation
 * - Real-time status updates
 */
const EnhancedAssessmentCard = ({ 
  assessment,
  className,
  showActions = true,
  onStatusUpdate,
  ...props 
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Calculate progress metrics
  const progressPercentage = Math.round((assessment.completedControls / assessment.totalControls) * 100);
  const daysRemaining = Math.ceil((new Date(assessment.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
  const isOverdue = daysRemaining < 0;
  const isUrgent = daysRemaining <= 7 && daysRemaining > 0;

  // Status configuration
  const statusConfig = {
    'Completed': {
      color: 'var(--daakyi-success)',
      bg: 'var(--daakyi-success-light)',
      icon: CheckCircle,
      variant: 'success'
    },
    'In Progress': {
      color: 'var(--daakyi-accent)',
      bg: 'var(--daakyi-accent-light)',
      icon: Clock,
      variant: 'primary'
    },
    'Overdue': {
      color: 'var(--daakyi-error)',
      bg: 'rgba(239, 68, 68, 0.1)',
      icon: AlertTriangle,
      variant: 'error'
    },
    'Draft': {
      color: 'var(--daakyi-text-muted)',
      bg: 'var(--daakyi-background-alt)',
      icon: Edit,
      variant: 'secondary'
    }
  };

  const currentStatus = isOverdue ? 'Overdue' : assessment.status;
  const config = statusConfig[currentStatus] || statusConfig['Draft'];
  const StatusIcon = config.icon;

  // Tooltip content for progress
  const progressTooltip = (
    <div className="space-y-2">
      <div className="font-medium">Assessment Progress</div>
      <div className="text-xs space-y-1">
        <div>Completed: {assessment.completedControls} of {assessment.totalControls} controls</div>
        <div>Progress: {progressPercentage}%</div>
        <div>Last Updated: {new Date(assessment.lastUpdated).toLocaleDateString()}</div>
        {assessment.trend && (
          <div className="flex items-center space-x-1">
            <TrendingUp className="w-3 h-3" />
            <span>{assessment.trend > 0 ? '+' : ''}{assessment.trend}% this week</span>
          </div>
        )}
      </div>
    </div>
  );

  // Tooltip content for team information
  const teamTooltip = (
    <div className="space-y-2">
      <div className="font-medium">Team Members</div>
      <div className="text-xs space-y-1">
        {assessment.assignedTeam.slice(0, 5).map((member, index) => (
          <div key={index} className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">
              {member.name?.charAt(0) || 'U'}
            </div>
            <span>{member.name} ({member.role})</span>
          </div>
        ))}
        {assessment.assignedTeam.length > 5 && (
          <div className="text-xs text-gray-500">
            +{assessment.assignedTeam.length - 5} more members
          </div>
        )}
      </div>
    </div>
  );

  // Tooltip content for due date
  const dueDateTooltip = (
    <div className="space-y-1">
      <div className="font-medium">
        {isOverdue ? 'Overdue' : isUrgent ? 'Due Soon' : 'Due Date'}
      </div>
      <div className="text-xs">
        <div>Due: {new Date(assessment.dueDate).toLocaleDateString()}</div>
        <div>
          {isOverdue 
            ? `${Math.abs(daysRemaining)} days overdue` 
            : `${daysRemaining} days remaining`
          }
        </div>
        {assessment.estimatedCompletion && (
          <div>Estimated completion: {new Date(assessment.estimatedCompletion).toLocaleDateString()}</div>
        )}
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        'daakyi-card interactive transition-all duration-200 hover:shadow-lg group',
        'border-l-4',
        className
      )}
      style={{ 
        borderLeftColor: config.color,
        '--hover-shadow': '0 8px 25px rgba(37, 99, 235, 0.15)'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...props}
    >
      <div className="p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <div className="flex items-center space-x-3">
              <Link 
                to={`/assessments/${assessment.id}`}
                className="text-lg font-semibold hover:underline transition-colors duration-200"
                style={{ color: 'var(--daakyi-text)' }}
              >
                {assessment.title}
              </Link>
              <Badge 
                className="text-xs transition-all duration-200"
                style={{
                  backgroundColor: config.bg,
                  color: config.color,
                  border: `1px solid ${config.color}20`
                }}
              >
                <StatusIcon className="w-3 h-3 mr-1" />
                {currentStatus}
              </Badge>
            </div>
            
            <p 
              className="text-sm line-clamp-2"
              style={{ color: 'var(--daakyi-text-secondary)' }}
            >
              {assessment.description}
            </p>
          </div>
          
          <div className="text-right">
            <DaakyiTooltip content={progressTooltip} position="left">
              <div 
                className="text-2xl font-bold transition-colors duration-200"
                style={{ color: config.color }}
              >
                {progressPercentage}%
              </div>
            </DaakyiTooltip>
            <div 
              className="text-xs"
              style={{ color: 'var(--daakyi-text-muted)' }}
            >
              Complete
            </div>
          </div>
        </div>

        {/* Progress Bar with Animation */}
        <div className="space-y-2">
          <DaakyiProgressBar
            progress={progressPercentage}
            variant={config.variant}
            className="h-2"
          />
          
          {/* Progress Trend Indicator */}
          {assessment.trend && (
            <div className="flex items-center justify-between text-xs">
              <div 
                className="flex items-center space-x-1"
                style={{ color: 'var(--daakyi-text-muted)' }}
              >
                <span>Progress this week:</span>
                <span 
                  className={cn(
                    'font-medium flex items-center',
                    assessment.trend > 0 ? 'text-green-600' : 'text-red-600'
                  )}
                >
                  <TrendingUp className={cn(
                    'w-3 h-3 mr-1',
                    assessment.trend < 0 && 'rotate-180'
                  )} />
                  {assessment.trend > 0 ? '+' : ''}{assessment.trend}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Metadata with Enhanced Tooltips */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <DaakyiTooltip content={dueDateTooltip} position="top">
              <div 
                className={cn(
                  'flex items-center space-x-1 transition-colors duration-200',
                  isOverdue ? 'text-red-600' : isUrgent ? 'text-yellow-600' : ''
                )}
                style={{ color: isOverdue || isUrgent ? undefined : 'var(--daakyi-text-muted)' }}
              >
                <Calendar className="h-4 w-4" />
                <span>Due {assessment.dueDate}</span>
                {(isOverdue || isUrgent) && (
                  <AlertTriangle className="h-3 w-3" />
                )}
              </div>
            </DaakyiTooltip>

            <DaakyiTooltip content={teamTooltip} position="top">
              <div 
                className="flex items-center space-x-1 hover:text-blue-600 transition-colors duration-200 cursor-help"
                style={{ color: 'var(--daakyi-text-muted)' }}
              >
                <Users className="h-4 w-4" />
                <span>{assessment.assignedTeam.length} team members</span>
              </div>
            </DaakyiTooltip>

            <DaakyiTooltip 
              content={
                <div>
                  <div className="font-medium">Controls Status</div>
                  <div className="text-xs mt-1">
                    {assessment.completedControls} completed, {assessment.totalControls - assessment.completedControls} remaining
                  </div>
                </div>
              }
              position="top"
            >
              <div 
                className="flex items-center space-x-1"
                style={{ color: 'var(--daakyi-text-muted)' }}
              >
                <Shield className="h-4 w-4" />
                <span>{assessment.completedControls}/{assessment.totalControls} controls</span>
              </div>
            </DaakyiTooltip>
          </div>
        </div>

        {/* Action Buttons - Enhanced with better mobile support */}
        {showActions && (
          <div className="flex space-x-2 pt-2">
            <Link to={`/assessments/${assessment.id}`}>
              <DaakyiButton
                variant="secondary"
                size="sm"
                className="flex-1 sm:flex-none"
                tooltip={assessment.status === 'Completed' ? 'View report' : 'Continue assessment'}
              >
                <Eye className="w-4 h-4 mr-1" />
                {assessment.status === 'Completed' ? 'View Report' : 'Continue'}
              </DaakyiButton>
            </Link>

            {assessment.status !== 'Completed' && (
              <Link to={`/assessments/${assessment.id}/evidence`}>
                <DaakyiButton
                  variant="primary"
                  size="sm"
                  className="flex-1 sm:flex-none"
                  tooltip="Upload evidence"
                >
                  <Upload className="w-4 h-4 mr-1" />
                  Upload Evidence
                </DaakyiButton>
              </Link>
            )}

            {assessment.status === 'Completed' && (
              <DaakyiButton
                variant="ghost"
                size="sm"
                tooltip="Download report"
                onClick={() => {
                  // Handle download logic
                  console.log('Download report for', assessment.id);
                }}
              >
                <Download className="w-4 h-4" />
              </DaakyiButton>
            )}
          </div>
        )}
      </div>

      {/* Hover Overlay Effect */}
      <div className={cn(
        'absolute inset-0 rounded-lg transition-opacity duration-200 pointer-events-none',
        isHovered ? 'opacity-5' : 'opacity-0'
      )} style={{ backgroundColor: config.color }} />
    </div>
  );
};

export default EnhancedAssessmentCard;