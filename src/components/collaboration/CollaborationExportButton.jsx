import React, { useState } from 'react';
import { Button } from '../ui/button';
import { 
  Download,
  Users,
  FileText,
  Share2
} from 'lucide-react';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';
import CollaborationExportSummary from './CollaborationExportSummary';

const CollaborationExportButton = ({ 
  entityType = 'assessment', // 'assessment', 'remediation', 'evidence'
  entityId,
  entityTitle,
  variant = 'default',
  size = 'sm',
  showIcon = true,
  showText = true,
  className = ''
}) => {
  const [showExportModal, setShowExportModal] = useState(false);

  const handleExportClick = () => {
    setShowExportModal(true);
  };

  const getButtonContent = () => {
    if (showIcon && showText) {
      return (
        <>
          <Share2 className="h-4 w-4 mr-2" />
          Export Summary
        </>
      );
    } else if (showIcon) {
      return <Share2 className="h-4 w-4" />;
    } else {
      return 'Export Summary';
    }
  };

  const getTooltipText = () => {
    return `Export collaboration summary for ${entityType}`;
  };

  if (!showText && showIcon) {
    // Icon-only button with tooltip
    return (
      <>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={variant}
                size={size}
                onClick={handleExportClick}
                className={`focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${className}`}
                aria-label="Export collaboration summary"
              >
                {getButtonContent()}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{getTooltipText()}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {showExportModal && (
          <CollaborationExportSummary
            entityType={entityType}
            entityId={entityId}
            entityTitle={entityTitle}
            onClose={() => setShowExportModal(false)}
          />
        )}
      </>
    );
  }

  // Regular button with or without icon
  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={handleExportClick}
        className={`focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${className}`}
        aria-label="Export collaboration summary"
      >
        {getButtonContent()}
      </Button>

      {showExportModal && (
        <CollaborationExportSummary
          entityType={entityType}
          entityId={entityId}
          entityTitle={entityTitle}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </>
  );
};

export default CollaborationExportButton;