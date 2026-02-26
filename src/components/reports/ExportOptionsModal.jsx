import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  X,
  Download,
  FileText,
  FileSpreadsheet,
  Presentation,
  Image,
  Mail,
  Calendar,
  Clock,
  Settings,
  Zap,
  Shield,
  Users,
  Eye,
  CheckCircle
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Checkbox } from '../ui/checkbox';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Alert, AlertDescription } from '../ui/alert';
import { useToast } from '../../hooks/use-toast';

const ExportOptionsModal = ({ 
  report,
  onClose = () => {}, 
  onExport = () => {} 
}) => {
  const { toast } = useToast();
  const [exportOptions, setExportOptions] = useState({
    format: 'PDF',
    quality: 'high',
    includeAttachments: true,
    passwordProtect: false,
    password: '',
    watermark: report?.customizations?.watermark || 'CONFIDENTIAL',
    emailDelivery: false,
    recipients: report?.recipients || [],
    deliveryNote: '',
    compression: 'standard',
    pageOrientation: 'portrait',
    includeAuditTrail: true,
    digitalSignature: report?.customizations?.includeSignature || false
  });
  
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('format');

  const formatOptions = [
    { 
      value: 'PDF', 
      label: 'PDF Document', 
      icon: <FileText className="h-5 w-5" />, 
      description: 'Professional document format with preserved formatting',
      features: ['Print-ready', 'Universal compatibility', 'Digital signatures']
    },
    { 
      value: 'DOCX', 
      label: 'Word Document', 
      icon: <FileText className="h-5 w-5 text-blue-600" />, 
      description: 'Editable document format for collaboration',
      features: ['Editable text', 'Comments support', 'Track changes']
    },
    { 
      value: 'XLSX', 
      label: 'Excel Spreadsheet', 
      icon: <FileSpreadsheet className="h-5 w-5 text-green-600" />, 
      description: 'Data-focused format with interactive charts',
      features: ['Data analysis', 'Interactive charts', 'Formulas support']
    },
    { 
      value: 'PowerPoint', 
      label: 'PowerPoint Presentation', 
      icon: <Presentation className="h-5 w-5 text-orange-600" />, 
      description: 'Presentation format for executive briefings',
      features: ['Slide format', 'Visual focus', 'Presentation ready']
    }
  ];

  const selectedFormat = formatOptions.find(f => f.value === exportOptions.format);

  const handleExport = async () => {
    if (exportOptions.passwordProtect && !exportOptions.password.trim()) {
      toast({
        title: "Password Required",
        description: "Please enter a password to protect the document",
        variant: "destructive"
      });
      return;
    }

    if (exportOptions.emailDelivery && exportOptions.recipients.length === 0) {
      toast({
        title: "Recipients Required",
        description: "Please add recipients for email delivery",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    
    try {
      await onExport(exportOptions);
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Please try again later",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRecipientAdd = () => {
    const email = document.getElementById('export-recipient-email').value.trim();
    if (email && email.includes('@') && !exportOptions.recipients.includes(email)) {
      setExportOptions(prev => ({
        ...prev,
        recipients: [...prev.recipients, email]
      }));
      document.getElementById('export-recipient-email').value = '';
    }
  };

  const handleRecipientRemove = (email) => {
    setExportOptions(prev => ({
      ...prev,
      recipients: prev.recipients.filter(r => r !== email)
    }));
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Download className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-slate-900">Export Report</DialogTitle>
                <p className="text-sm text-gray-600">{report?.name}</p>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* AI Enhancement Alert */}
          <Alert className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
            <Zap className="h-4 w-4 text-purple-600" />
            <AlertDescription className="text-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900">AI-Enhanced Export</div>
                  <div className="mt-1 text-sm">
                    Your report will include the latest AI insights and automated analysis.
                  </div>
                </div>
                <Badge className="bg-purple-600 text-white">
                  <Zap className="h-3 w-3 mr-1" />
                  ACTIVE
                </Badge>
              </div>
            </AlertDescription>
          </Alert>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="format">Format & Quality</TabsTrigger>
              <TabsTrigger value="security">Security & Access</TabsTrigger>
              <TabsTrigger value="delivery">Delivery Options</TabsTrigger>
            </TabsList>

            {/* Format & Quality Tab */}
            <TabsContent value="format" className="space-y-4">
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-900">Export Format</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {formatOptions.map((format) => (
                      <div
                        key={format.value}
                        className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
                          exportOptions.format === format.value
                            ? 'border-purple-300 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setExportOptions(prev => ({ ...prev, format: format.value }))}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="p-2 bg-gray-100 rounded">
                            {format.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <h4 className="text-sm font-medium text-slate-900">{format.label}</h4>
                              {exportOptions.format === format.value && (
                                <CheckCircle className="h-4 w-4 text-purple-600" />
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mt-1">{format.description}</p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {format.features.map((feature, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {feature}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-200">
                    <div className="space-y-2">
                      <Label htmlFor="quality" className="text-sm font-medium text-gray-700">
                        Export Quality
                      </Label>
                      <Select 
                        value={exportOptions.quality} 
                        onValueChange={(value) => setExportOptions(prev => ({ ...prev, quality: value }))}
                      >
                        <SelectTrigger id="quality">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">High (Recommended)</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low (Smaller file)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="compression" className="text-sm font-medium text-gray-700">
                        File Compression
                      </Label>
                      <Select 
                        value={exportOptions.compression} 
                        onValueChange={(value) => setExportOptions(prev => ({ ...prev, compression: value }))}
                      >
                        <SelectTrigger id="compression">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No Compression</SelectItem>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="high">High Compression</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {exportOptions.format === 'PDF' && (
                      <div className="space-y-2">
                        <Label htmlFor="orientation" className="text-sm font-medium text-gray-700">
                          Page Orientation
                        </Label>
                        <Select 
                          value={exportOptions.pageOrientation} 
                          onValueChange={(value) => setExportOptions(prev => ({ ...prev, pageOrientation: value }))}
                        >
                          <SelectTrigger id="orientation">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="portrait">Portrait</SelectItem>
                            <SelectItem value="landscape">Landscape</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Include Attachments</Label>
                        <p className="text-xs text-gray-600">Evidence files and supporting documents</p>
                      </div>
                      <Switch
                        checked={exportOptions.includeAttachments}
                        onCheckedChange={(checked) => 
                          setExportOptions(prev => ({ ...prev, includeAttachments: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Include Audit Trail</Label>
                        <p className="text-xs text-gray-600">Complete activity log and changes</p>
                      </div>
                      <Switch
                        checked={exportOptions.includeAuditTrail}
                        onCheckedChange={(checked) => 
                          setExportOptions(prev => ({ ...prev, includeAuditTrail: checked }))
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security & Access Tab */}
            <TabsContent value="security" className="space-y-4">
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-900 flex items-center space-x-2">
                    <Shield className="h-5 w-5 text-purple-600" />
                    <span>Security Settings</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Password Protection</Label>
                        <p className="text-xs text-gray-600">Encrypt document with password</p>
                      </div>
                      <Switch
                        checked={exportOptions.passwordProtect}
                        onCheckedChange={(checked) => 
                          setExportOptions(prev => ({ ...prev, passwordProtect: checked, password: checked ? prev.password : '' }))
                        }
                      />
                    </div>

                    {exportOptions.passwordProtect && (
                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                          Document Password *
                        </Label>
                        <Input
                          id="password"
                          type="password"
                          value={exportOptions.password}
                          onChange={(e) => setExportOptions(prev => ({ ...prev, password: e.target.value }))}
                          placeholder="Enter secure password..."
                          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        />
                        <p className="text-xs text-gray-600">
                          Use a strong password with at least 8 characters, including letters, numbers, and symbols.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 pt-4 border-t border-gray-200">
                    <div className="space-y-2">
                      <Label htmlFor="watermark-security" className="text-sm font-medium text-gray-700">
                        Document Watermark
                      </Label>
                      <Select 
                        value={exportOptions.watermark} 
                        onValueChange={(value) => setExportOptions(prev => ({ ...prev, watermark: value }))}
                      >
                        <SelectTrigger id="watermark-security">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CONFIDENTIAL">CONFIDENTIAL</SelectItem>
                          <SelectItem value="RESTRICTED">RESTRICTED</SelectItem>
                          <SelectItem value="INTERNAL USE">INTERNAL USE</SelectItem>
                          <SelectItem value="DRAFT">DRAFT</SelectItem>
                          <SelectItem value="none">No Watermark</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Digital Signature</Label>
                        <p className="text-xs text-gray-600">Add DAAKYI CompaaS digital signature</p>
                      </div>
                      <Switch
                        checked={exportOptions.digitalSignature}
                        onCheckedChange={(checked) => 
                          setExportOptions(prev => ({ ...prev, digitalSignature: checked }))
                        }
                      />
                    </div>
                  </div>

                  <Alert className="bg-blue-50 border-blue-200">
                    <Shield className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-800">
                      <div className="font-semibold mb-1">Security Notice</div>
                      All exports include DAAKYI CompaaS security metadata and generation timestamps 
                      for document authenticity verification.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Delivery Options Tab */}
            <TabsContent value="delivery" className="space-y-4">
              <Card className="bg-white border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-900 flex items-center space-x-2">
                    <Mail className="h-5 w-5 text-purple-600" />
                    <span>Delivery Options</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Email Delivery</Label>
                        <p className="text-xs text-gray-600">Send report directly to recipients</p>
                      </div>
                      <Switch
                        checked={exportOptions.emailDelivery}
                        onCheckedChange={(checked) => 
                          setExportOptions(prev => ({ ...prev, emailDelivery: checked }))
                        }
                      />
                    </div>

                    {exportOptions.emailDelivery && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="export-recipient-email" className="text-sm font-medium text-gray-700">
                            Email Recipients
                          </Label>
                          <div className="flex space-x-2">
                            <Input
                              id="export-recipient-email"
                              type="email"
                              placeholder="Enter email address..."
                              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                              onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleRecipientAdd();
                                }
                              }}
                            />
                            <Button 
                              onClick={handleRecipientAdd}
                              type="button"
                              variant="outline"
                              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                              Add
                            </Button>
                          </div>
                        </div>

                        {exportOptions.recipients.length > 0 && (
                          <div className="space-y-2">
                            <Label className="text-sm font-medium text-gray-700">Current Recipients:</Label>
                            <div className="flex flex-wrap gap-2">
                              {exportOptions.recipients.map((email) => (
                                <Badge 
                                  key={email} 
                                  variant="secondary" 
                                  className="flex items-center space-x-1"
                                >
                                  <span>{email}</span>
                                  <button
                                    onClick={() => handleRecipientRemove(email)}
                                    className="ml-1 hover:text-red-600"
                                    aria-label={`Remove ${email}`}
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          <Label htmlFor="delivery-note" className="text-sm font-medium text-gray-700">
                            Delivery Note (Optional)
                          </Label>
                          <Textarea
                            id="delivery-note"
                            value={exportOptions.deliveryNote}
                            onChange={(e) => setExportOptions(prev => ({ ...prev, deliveryNote: e.target.value }))}
                            placeholder="Add a personal message to recipients..."
                            rows={3}
                            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <Alert className="bg-green-50 border-green-200">
                    <Mail className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      <div className="font-semibold mb-1">Secure Delivery</div>
                      All email deliveries use encrypted connections and include secure download links 
                      with access logging for compliance tracking.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Export Summary */}
          <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Eye className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="font-semibold text-slate-900">Export Summary</div>
                    <div className="text-sm text-gray-700">
                      {selectedFormat?.label} • {exportOptions.quality} quality
                      {exportOptions.passwordProtect && ' • Password protected'}
                      {exportOptions.emailDelivery && ` • ${exportOptions.recipients.length} recipients`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={onClose}
                    variant="outline"
                    className="focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-500"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleExport}
                    disabled={loading}
                    className="bg-purple-600 hover:bg-purple-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {loading ? 'Exporting...' : 'Export Report'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExportOptionsModal;