import React, { useState } from 'react';
import { Download, FileText, Image, Table } from 'lucide-react';
import DaakyiButton from '../../ui/DaakyiButton';
import { Card, CardContent } from '../../ui/card';

/**
 * Export Button Component
 * Provides multiple export options for analytics data
 * 
 * Features:
 * - PDF report generation
 * - CSV data export
 * - PNG image export
 * - Excel export
 */

const ExportButton = ({
  onExportPDF = () => {},
  onExportCSV = () => {},
  onExportImage = () => {},
  onExportExcel = () => {},
  loading = false,
  className = ""
}) => {
  const [showDropdown, setShowDropdown] = useState(false);

  const exportOptions = [
    {
      id: 'pdf',
      label: 'PDF Report',
      description: 'Complete analytics report',
      icon: FileText,
      action: onExportPDF,
      color: 'var(--daakyi-error)'
    },
    {
      id: 'csv',
      label: 'CSV Data',
      description: 'Raw data in CSV format',
      icon: Table,
      action: onExportCSV,
      color: 'var(--daakyi-success)'
    },
    {
      id: 'image',
      label: 'PNG Image',
      description: 'Chart as image file',
      icon: Image,
      action: onExportImage,
      color: 'var(--daakyi-accent)'
    },
    {
      id: 'excel',
      label: 'Excel File',
      description: 'Formatted spreadsheet',
      icon: Table,
      action: onExportExcel,
      color: 'var(--daakyi-primary)'
    }
  ];

  const handleExport = (option) => {
    option.action();
    setShowDropdown(false);
  };

  return (
    <div className={`relative ${className}`}>
      <DaakyiButton
        variant="primary"
        size="sm"
        onClick={() => setShowDropdown(!showDropdown)}
        disabled={loading}
      >
        <Download className="w-4 h-4 mr-1" />
        Export
      </DaakyiButton>

      {showDropdown && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10"
            onClick={() => setShowDropdown(false)}
          />
          
          {/* Dropdown */}
          <Card 
            className="absolute right-0 mt-2 w-64 z-20 shadow-lg"
            style={{ backgroundColor: 'var(--daakyi-background-card)' }}
          >
            <CardContent className="p-2">
              {exportOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => handleExport(option)}
                  disabled={loading}
                  className="w-full p-3 text-left rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div 
                      className="p-2 rounded-lg"
                      style={{ backgroundColor: `${option.color}20` }}
                    >
                      <option.icon 
                        className="w-4 h-4"
                        style={{ color: option.color }}
                      />
                    </div>
                    <div className="flex-1">
                      <div 
                        className="font-medium text-sm"
                        style={{ color: 'var(--daakyi-text)' }}
                      >
                        {option.label}
                      </div>
                      <div 
                        className="text-xs"
                        style={{ color: 'var(--daakyi-text-muted)' }}
                      >
                        {option.description}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default ExportButton;