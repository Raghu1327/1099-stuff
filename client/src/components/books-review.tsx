import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { 
  ChevronDown, 
  ChevronRight, 
  Info, 
  Building,
  AlertCircle,
  Search,
  X,
  RefreshCw,
  Upload,
  CheckCircle,
  Mail
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function BooksReview() {
  const [activeTab, setActiveTab] = useState("transaction-review");
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [showIncludeMoreRecipients, setShowIncludeMoreRecipients] = useState(false);
  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailModalData, setEmailModalData] = useState<{
    isBulk: boolean;
    vendors: Array<{ name: string; email: string }>;
  } | null>(null);
  const [showViewRequests, setShowViewRequests] = useState(false);
  const [showChatHistory, setShowChatHistory] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<string | null>(null);
  const [activeRequestTab, setActiveRequestTab] = useState<'pending' | 'completed' | 'all'>('pending');
  const [requestType, setRequestType] = useState<'vendor' | 'client'>('vendor');
  
  // Status tracking for each vendor
  const [vendorStatuses, setVendorStatuses] = useState<Record<string, string>>({
    'ABC Marketing Solutions': 'completed',
    'Johnson Web Design': 'pending-review',
    'Tech Consulting Group': 'reached-out',
    'Sarah Mitchell': 'in-progress',
    'Digital Solutions LLC': 'needs-attention',
    'Mike Rodriguez': 'pending-review',
    'Premier Accounting Services': 'waiting-on-vendor',
    'Jennifer Chen': 'reached-out',
    'Phoenix IT Solutions': 'reached-out'
  });

  // Chat history data for each vendor
  const chatHistoryData = {
    "ABC Marketing Solutions": [
      { sender: "Apex Corp", message: "Please provide your completed W-9 form for tax filing purposes. We need this by January 15th.", timestamp: "Dec 15, 2024 2:30 PM", isUser: false },
      { sender: "ABC Marketing", message: "Hi, I received your request. I'll need to check with our accounting department.", timestamp: "Dec 15, 2024 3:45 PM", isUser: true },
      { sender: "Apex Corp", message: "Thank you for the quick response. Please let us know if you need any clarification on the form.", timestamp: "Dec 15, 2024 4:00 PM", isUser: false },
      { sender: "ABC Marketing", message: "One question - do you need the 2024 version of the W-9 or is the 2023 version acceptable?", timestamp: "Dec 16, 2024 9:15 AM", isUser: true },
      { sender: "Apex Corp", message: "Please use the current 2024 version. You can download it from the IRS website.", timestamp: "Dec 16, 2024 9:30 AM", isUser: false }
    ],
    "Tech Consulting Group": [
      { sender: "Apex Corp", message: "We need your updated business address and EIN for 1099 filing. Please confirm current information.", timestamp: "Dec 10, 2024 1:15 PM", isUser: false },
      { sender: "Tech Group", message: "Our address has changed recently. Let me get you the updated information.", timestamp: "Dec 11, 2024 10:30 AM", isUser: true },
      { sender: "Apex Corp", message: "Great, please provide the new address and confirm your EIN hasn't changed.", timestamp: "Dec 11, 2024 11:00 AM", isUser: false },
      { sender: "Tech Group", message: "We'll send updated info by Friday. EIN remains the same.", timestamp: "Dec 12, 2024 2:20 PM", isUser: true }
    ],
    "Sarah Mitchell": [
      { sender: "Apex Corp", message: "Please upload a clear copy of your W-9 form. The previous file was unreadable.", timestamp: "Dec 8, 2024 11:00 AM", isUser: false },
      { sender: "Sarah Mitchell", message: "Oh no! I'm sorry about that. Let me scan it again with better quality.", timestamp: "Dec 8, 2024 11:30 AM", isUser: true },
      { sender: "Apex Corp", message: "No problem at all. Please make sure the scan is clear and all fields are visible.", timestamp: "Dec 8, 2024 11:45 AM", isUser: false },
      { sender: "Sarah Mitchell", message: "Sorry, will resend W-9 today. Had some scanner issues.", timestamp: "Dec 12, 2024 7:00 PM", isUser: true }
    ],
    "Digital Solutions LLC": [
      { sender: "Apex Corp", message: "Missing backup withholding information. Please confirm tax classification on your W-9.", timestamp: "Dec 5, 2024 3:00 PM", isUser: false },
      { sender: "Apex Corp", message: "Follow up: We still need the backup withholding information for your 1099 filing.", timestamp: "Dec 8, 2024 10:00 AM", isUser: false }
    ]
  };

  const handleChatThreadClick = (vendorName: string) => {
    setSelectedVendor(vendorName);
    setShowChatHistory(true);
  };
  
  // Sample request data - in a real app, this would come from an API
  const [requestsData, setRequestsData] = useState([
    { id: 1, vendor: 'ABC Marketing Solutions', status: 'pending', sentDate: '2 days ago', type: 'vendor' },
    { id: 2, vendor: 'John Smith', status: 'completed', sentDate: '1 week ago', type: 'vendor' },
    { id: 3, vendor: 'Tech Consulting Group', status: 'pending', sentDate: '1 month ago', type: 'vendor' },
    { id: 4, vendor: 'Sarah Mitchell', status: 'pending', sentDate: '5 days ago', type: 'vendor' },
    { id: 5, vendor: 'Digital Solutions LLC', status: 'completed', sentDate: '3 days ago', type: 'vendor' },
    { id: 6, vendor: 'Acme Corp Client', status: 'pending', sentDate: '1 day ago', type: 'client' },
    { id: 7, vendor: 'Global Industries', status: 'completed', sentDate: '4 days ago', type: 'client' },
    { id: 8, vendor: 'Beta Solutions', status: 'pending', sentDate: '6 days ago', type: 'client' },
  ]);
  
  const pendingRequestsCount = requestsData.filter(req => req.status === 'pending' && req.type === 'vendor').length;
  
  // Helper functions for request management
  const updateRequestStatus = (requestId: number, newStatus: string) => {
    setRequestsData(prev => 
      prev.map(req => 
        req.id === requestId ? { ...req, status: newStatus } : req
      )
    );
  };

  const markRequestAsCompleted = (requestId: number) => {
    updateRequestStatus(requestId, 'completed');
  };

  // Status options for the dropdown
  const statusOptions = [
    { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-800' },
    { value: 'pending-review', label: 'Pending review', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'reached-out', label: 'Reached out', color: 'bg-blue-100 text-blue-800' },
    { value: 'in-progress', label: 'In progress', color: 'bg-indigo-100 text-indigo-800' },
    { value: 'needs-attention', label: 'Needs attention', color: 'bg-red-100 text-red-800' },
    { value: 'waiting-on-vendor', label: 'Waiting on vendor', color: 'bg-orange-100 text-orange-800' },
    { value: 'not-required', label: 'Not required', color: 'bg-gray-100 text-gray-800' }
  ];

  // Handle status change for a vendor
  const handleStatusChange = (vendorName: string, newStatus: string) => {
    setVendorStatuses(prev => ({
      ...prev,
      [vendorName]: newStatus
    }));
  };

  // Get status display info
  const getStatusInfo = (status: string) => {
    const statusOption = statusOptions.find(opt => opt.value === status);
    return statusOption || { value: status, label: status, color: 'bg-gray-100 text-gray-800' };
  };

  // Filter requests based on active tab and request type
  const filteredRequests = requestsData.filter(req => {
    const matchesType = req.type === requestType;
    const matchesStatus = activeRequestTab === 'all' || req.status === activeRequestTab;
    return matchesType && matchesStatus;
  });

  // Helper functions for vendor selection
  const handleVendorSelect = (vendorId: string, checked: boolean) => {
    if (checked) {
      setSelectedVendors(prev => {
        const newSelected = [...prev, vendorId];
        console.log('Selected vendors:', newSelected);
        return newSelected;
      });
    } else {
      setSelectedVendors(prev => {
        const newSelected = prev.filter(id => id !== vendorId);
        console.log('Selected vendors:', newSelected);
        return newSelected;
      });
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // Select all vendors (using their names as IDs for this demo)
      const allVendorIds = [
        'ABC Marketing Solutions',
        'John Smith', 
        'Tech Consulting Group',
        'Sarah Mitchell',
        'Digital Solutions LLC',
        'Mike Rodriguez',
        'Premier Accounting Services',
        'Jennifer Chen',
        'Phoenix IT Solutions'
      ];
      setSelectedVendors(allVendorIds);
    } else {
      setSelectedVendors([]);
    }
  };

  // Mock vendor data for email functionality
  const vendorData = {
    'ABC Marketing Solutions': { name: 'ABC Marketing Solutions', email: 'contact@abcmarketing.com' },
    'Johnson Web Design': { name: 'Johnson Web Design', email: 'info@johnsonweb.com' },
    'Tech Consulting Group': { name: 'Tech Consulting Group', email: 'support@techconsulting.com' },
    'Sarah Mitchell': { name: 'Sarah Mitchell', email: 'sarah@freelancewriter.com' },
    'Digital Solutions LLC': { name: 'Digital Solutions LLC', email: 'hello@digitalsolutions.com' }
  };

  const handleBulkEmail = () => {
    const selectedVendorData = selectedVendors.map(vendorId => vendorData[vendorId]).filter(Boolean);
    setEmailModalData({ isBulk: true, vendors: selectedVendorData });
    setShowEmailModal(true);
  };

  const handleSingleEmail = (vendorName: string) => {
    const vendor = vendorData[vendorName];
    if (vendor) {
      setEmailModalData({ isBulk: false, vendors: [vendor] });
      setShowEmailModal(true);
    }
  };

  const handleClientRequest = (vendorName: string) => {
    // Add a new client request to the requests data
    const newRequest = {
      id: Date.now(), // Simple ID generation
      vendor: vendorName,
      status: 'pending',
      sentDate: 'Just now',
      type: 'client' as const
    };
    setRequestsData(prev => [...prev, newRequest]);
    
    // Show success message or notification
    console.log(`Client request sent for ${vendorName}`);
  };

  const handleRemoveVendors = () => {
    console.log('Removing vendors:', selectedVendors);
    // Implementation for removing vendors from list
    setSelectedVendors([]);
  };

  const handleRefresh1099Report = () => {
    console.log('Refreshing 1099 management report');
    // Clear selections and refresh data
    setSelectedVendors([]);
    // In a real app, this would trigger a data refresh
  };

  const handleUploadW9 = (vendorName: string) => {
    console.log('Uploading W-9 for vendor:', vendorName);
    // In a real app, this would open a file upload dialog
    // For now, we'll just show a placeholder action
  };

  const handleViewW9 = (vendorName: string) => {
    console.log('Viewing W-9 for vendor:', vendorName);
    // In a real app, this would open the W-9 document
  };

  const { data: transactionsNeedingAttention, isLoading } = useQuery({
    queryKey: ['/api/transactions/needs-attention'],
  });

  const { data: bankAccounts } = useQuery({
    queryKey: ['/api/bank-accounts'],
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const isExpanded = (section: string) => expandedSections.includes(section);

  const tabs = [
    { id: "transaction-review", label: "Transaction review" },
    { id: "account-reconciliation", label: "Account reconciliation" },
    { id: "final-review", label: "Final review" },
    { id: "wrap-up", label: "Wrap-up" },
  ];

  const attentionItems = [
    {
      id: "uncategorized",
      title: "Uncategorized transactions",
      description: "Transactions without categories need to be reviewed",
    },
    {
      id: "without-payees",
      title: "Transactions without payees",
      description: "Transactions missing payee information",
    },
    {
      id: "undeposited-funds",
      title: "Undeposited funds",
      description: "Funds that haven't been deposited yet",
      note: "Click to go back, hold to see history",
    },
    {
      id: "unapplied-payments",
      title: "Unapplied payments",
      description: "Payments not applied to invoices",
    },
    {
      id: "parent-accounts",
      title: "Transactions coded to parent accounts",
      description: "Transactions using parent account codes",
    },
    {
      id: "large-transactions",
      title: "Transactions greater than $2500",
      description: "Large transactions requiring review",
    },
    {
      id: "1099-management",
      title: "1099 management",
      description: "Review vendors who may need 1099 forms and manage your 1099 compliance",
      note: "9 new 1099-eligible vendors detected. Review now",
    },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Books review</h1>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-sm text-gray-600">January 2025 - June 2025</span>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                IN PROGRESS
              </Badge>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="link" className="text-qb-blue hover:underline">
              Accountant-only view
            </Button>
            <Button variant="link" className="text-qb-blue hover:underline">
              Feedback?
            </Button>
            <div className="relative">
              <Button variant="outline" className="flex items-center space-x-2">
                <span>Client requests</span>
                <ChevronDown size={16} />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "py-2 px-1 border-b-2 text-sm font-medium",
                activeTab === tab.id
                  ? "border-qb-blue text-qb-blue"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Transaction Review Content */}
      <div className="space-y-6">
        {/* Before You Start */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">
              BEFORE YOU START
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Make sure the books are up to date.
            </p>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <Building className="text-white" size={16} />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">
                      Bank transactions ({bankAccounts?.length || 0})
                    </h4>
                    <p className="text-sm text-gray-600">Review now</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">To do</span>
                  <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center">
                    <Info className="text-gray-400" size={12} />
                  </div>
                  <Button variant="ghost" size="sm">
                    <ChevronDown size={16} />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Needs Attention */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">
              NEEDS ATTENTION
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              We found a few things that need to be resolved.
            </p>
            
            <div className="space-y-3">
              {attentionItems.map((item) => (
                <div key={item.id} className="border border-gray-200 rounded-lg">
                  <button
                    onClick={() => toggleSection(item.id)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
                  >
                    <div className="flex items-center space-x-3">
                      {isExpanded(item.id) ? (
                        <ChevronDown className="text-gray-400" size={16} />
                      ) : (
                        <ChevronRight className="text-gray-400" size={16} />
                      )}
                      <span className="font-medium text-gray-900">{item.title}</span>
                    </div>
                    {item.note && (
                      <div className="text-sm text-gray-500">
                        <span>{item.note}</span>
                      </div>
                    )}
                  </button>
                  {isExpanded(item.id) && (
                    <div className="px-4 pb-4 border-t border-gray-100">
                      {item.id === "1099-management" ? (
                        <div className="mt-4">
                          {/* 1099 Management Header */}
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">Everyone you'll file for at tax time</h3>
                              <p className="text-sm text-gray-600 mt-1">
                                We made a list of the contractors and vendors who meet the IRS criteria to receive a 1099 for 2024. Double-check the list to make sure they're good to go.
                              </p>
                            </div>
                            <div className="flex items-center space-x-3">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setShowViewRequests(true)}
                                className="flex items-center space-x-2"
                              >
                                <Mail size={16} />
                                <span>View requests</span>
                                {pendingRequestsCount > 0 && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 ml-2">
                                    {pendingRequestsCount}
                                  </span>
                                )}
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-gray-600 border-gray-300 hover:bg-gray-50"
                                onClick={handleRefresh1099Report}
                              >
                                <RefreshCw size={16} />
                              </Button>
                              <Button variant="outline" size="sm" className="flex items-center space-x-2">
                                <span>Export as CSV</span>
                              </Button>
                            </div>
                          </div>

                          {/* Bulk Actions - Show when vendors are selected */}
                          {selectedVendors.length > 0 && (
                            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-700">
                                  {selectedVendors.length} vendor{selectedVendors.length !== 1 ? 's' : ''} selected
                                </span>
                                <div className="flex items-center space-x-3">
                                  {selectedVendors.length > 1 && (
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                                      onClick={handleBulkEmail}
                                    >
                                      Bulk email selected vendors
                                    </Button>
                                  )}
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="text-red-600 border-red-300 hover:bg-red-50"
                                    onClick={handleRemoveVendors}
                                  >
                                    Remove vendor from list
                                  </Button>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Controls */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-4">
                              <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                  type="text"
                                  placeholder="Search..."
                                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent w-48 text-sm"
                                />
                              </div>
                              <select className="px-3 py-2 border border-gray-300 rounded-md text-sm">
                                <option>View all</option>
                                <option>Needs attention</option>
                                <option>Complete</option>
                              </select>
                            </div>
                            <div className="flex items-center space-x-4">
                              <Button variant="link" className="text-qb-blue">
                                Open Transaction list by Vendor
                              </Button>
                              <Button variant="link" className="text-qb-blue" onClick={() => setShowIncludeMoreRecipients(true)}>
                                Include more recipients
                              </Button>
                            </div>
                          </div>

                          {/* Table */}
                          <div className="border border-gray-200 rounded-lg overflow-x-auto">
                            <table className="min-w-full">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-8">
                                    <input
                                      type="checkbox"
                                      className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                                      checked={selectedVendors.length > 0 && selectedVendors.length === 9}
                                      onChange={(e) => handleSelectAll(e.target.checked)}
                                    />
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-0">
                                    Recipient
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                                    1099 tracking <Info className="inline ml-1" size={12} />
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                                    Address
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                                    TIN/SSN
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                                    W-9
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28">
                                    Status
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                                    Ask vendor
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                                    Ask client
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {/* Sample 1099 Recipients */}
                                <tr className="hover:bg-gray-50">
                                  <td className="px-2 py-4 whitespace-nowrap">
                                    <input
                                      type="checkbox"
                                      className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                                      checked={selectedVendors.includes('ABC Marketing Solutions')}
                                      onChange={(e) => handleVendorSelect('ABC Marketing Solutions', e.target.checked)}
                                    />
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">ABC Marketing Solutions</div>
                                    <div className="text-sm text-gray-500">Contractor</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">$12,500.00</div>
                                    <div className="text-sm text-gray-500">1099-NEC</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">123 Business Ave</div>
                                    <div className="text-sm text-gray-500">New York, NY 10001</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">***-***6789</div>
                                    <div className="text-sm text-gray-500">EIN</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="flex items-center space-x-2">
                                      <CheckCircle size={16} className="text-green-500" />
                                      <Button 
                                        variant="link" 
                                        className="text-qb-blue p-0 h-auto font-normal text-sm"
                                        onClick={() => handleViewW9('ABC Marketing Solutions')}
                                      >
                                        View W-9
                                      </Button>
                                    </div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Select
                                      value={vendorStatuses['ABC Marketing Solutions']}
                                      onValueChange={(value) => handleStatusChange('ABC Marketing Solutions', value)}
                                    >
                                      <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                                        <SelectValue>
                                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusInfo(vendorStatuses['ABC Marketing Solutions']).color}`}>
                                            {getStatusInfo(vendorStatuses['ABC Marketing Solutions']).label}
                                          </span>
                                        </SelectValue>
                                      </SelectTrigger>
                                      <SelectContent>
                                        {statusOptions.map((option) => (
                                          <SelectItem key={option.value} value={option.value}>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${option.color}`}>
                                              {option.label}
                                            </span>
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                                      onClick={() => handleSingleEmail('ABC Marketing Solutions')}
                                    >
                                      Email vendor
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-purple-600 border-purple-300 hover:bg-purple-50"
                                      onClick={() => handleClientRequest('ABC Marketing Solutions')}
                                    >
                                      Ask client
                                    </Button>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <input
                                      type="checkbox"
                                      className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                                      checked={selectedVendors.includes('Johnson Web Design')}
                                      onChange={(e) => handleVendorSelect('Johnson Web Design', e.target.checked)}
                                    />
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">Johnson Web Design</div>
                                    <div className="text-sm text-gray-500">Freelancer</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">$8,750.00</div>
                                    <div className="text-sm text-gray-500">1099-NEC</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">456 Creative St</div>
                                    <div className="text-sm text-gray-500">Los Angeles, CA 90210</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">***-**-3456</div>
                                    <div className="text-sm text-gray-500">SSN</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="flex items-center space-x-2">
                                      <AlertCircle size={16} className="text-orange-500" />
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        className="text-orange-600 border-orange-300 hover:bg-orange-50 flex items-center space-x-1"
                                        onClick={() => handleUploadW9('Johnson Web Design')}
                                      >
                                        <Upload size={14} />
                                        <span>Upload W-9</span>
                                      </Button>
                                    </div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Select
                                      value={vendorStatuses['Johnson Web Design']}
                                      onValueChange={(value) => handleStatusChange('Johnson Web Design', value)}
                                    >
                                      <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                                        <SelectValue>
                                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusInfo(vendorStatuses['Johnson Web Design']).color}`}>
                                            {getStatusInfo(vendorStatuses['Johnson Web Design']).label}
                                          </span>
                                        </SelectValue>
                                      </SelectTrigger>
                                      <SelectContent>
                                        {statusOptions.map((option) => (
                                          <SelectItem key={option.value} value={option.value}>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${option.color}`}>
                                              {option.label}
                                            </span>
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                                      onClick={() => handleSingleEmail('Johnson Web Design')}
                                    >
                                      Email vendor
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-purple-600 border-purple-300 hover:bg-purple-50"
                                      onClick={() => handleClientRequest('Johnson Web Design')}
                                    >
                                      Ask client
                                    </Button>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <input
                                      type="checkbox"
                                      className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                                      checked={selectedVendors.includes('Tech Consulting Group')}
                                      onChange={(e) => handleVendorSelect('Tech Consulting Group', e.target.checked)}
                                    />
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">Tech Consulting Group</div>
                                    <div className="text-sm text-gray-500">Contractor</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">$15,200.00</div>
                                    <div className="text-sm text-gray-500">1099-NEC</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">789 Innovation Blvd</div>
                                    <div className="text-sm text-gray-500">Austin, TX 78701</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">***-***4321</div>
                                    <div className="text-sm text-gray-500">EIN</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="flex items-center space-x-2">
                                      <CheckCircle size={16} className="text-green-500" />
                                      <Button 
                                        variant="link" 
                                        className="text-qb-blue p-0 h-auto font-normal text-sm"
                                        onClick={() => handleViewW9('Tech Consulting Group')}
                                      >
                                        View W-9
                                      </Button>
                                    </div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Select
                                      value={vendorStatuses['Tech Consulting Group']}
                                      onValueChange={(value) => handleStatusChange('Tech Consulting Group', value)}
                                    >
                                      <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                                        <SelectValue>
                                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusInfo(vendorStatuses['Tech Consulting Group']).color}`}>
                                            {getStatusInfo(vendorStatuses['Tech Consulting Group']).label}
                                          </span>
                                        </SelectValue>
                                      </SelectTrigger>
                                      <SelectContent>
                                        {statusOptions.map((option) => (
                                          <SelectItem key={option.value} value={option.value}>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${option.color}`}>
                                              {option.label}
                                            </span>
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                                      onClick={() => handleSingleEmail('Tech Consulting Group')}
                                    >
                                      Email vendor
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-purple-600 border-purple-300 hover:bg-purple-50"
                                      onClick={() => handleClientRequest('Tech Consulting Group')}
                                    >
                                      Ask client
                                    </Button>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <input
                                      type="checkbox"
                                      className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                                      checked={selectedVendors.includes('Sarah Mitchell')}
                                      onChange={(e) => handleVendorSelect('Sarah Mitchell', e.target.checked)}
                                    />
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">Sarah Mitchell</div>
                                    <div className="text-sm text-gray-500">Freelance Writer</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">$6,800.00</div>
                                    <div className="text-sm text-gray-500">1099-NEC</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">321 Writer's Lane</div>
                                    <div className="text-sm text-gray-500">Chicago, IL 60601</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">***-**-6789</div>
                                    <div className="text-sm text-gray-500">SSN</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="flex items-center space-x-2">
                                      <AlertCircle size={16} className="text-orange-500" />
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        className="text-orange-600 border-orange-300 hover:bg-orange-50 flex items-center space-x-1"
                                        onClick={() => handleUploadW9('Sarah Mitchell')}
                                      >
                                        <Upload size={14} />
                                        <span>Upload W-9</span>
                                      </Button>
                                    </div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                      In progress
                                    </span>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                                      onClick={() => handleSingleEmail('Sarah Mitchell')}
                                    >
                                      Email vendor
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-purple-600 border-purple-300 hover:bg-purple-50"
                                      onClick={() => handleClientRequest('Sarah Mitchell')}
                                    >
                                      Ask client
                                    </Button>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <input
                                      type="checkbox"
                                      className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                                      checked={selectedVendors.includes('Digital Solutions LLC')}
                                      onChange={(e) => handleVendorSelect('Digital Solutions LLC', e.target.checked)}
                                    />
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">Digital Solutions LLC</div>
                                    <div className="text-sm text-gray-500">Contractor</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">$22,400.00</div>
                                    <div className="text-sm text-gray-500">1099-NEC</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">555 Tech Park Dr</div>
                                    <div className="text-sm text-gray-500">San Francisco, CA 94105</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">***-***3445</div>
                                    <div className="text-sm text-gray-500">EIN</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="flex items-center space-x-2">
                                      <CheckCircle size={16} className="text-green-500" />
                                      <Button 
                                        variant="link" 
                                        className="text-qb-blue p-0 h-auto font-normal text-sm"
                                        onClick={() => handleViewW9('Digital Solutions LLC')}
                                      >
                                        View W-9
                                      </Button>
                                    </div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                      Needs attention
                                    </span>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                                      onClick={() => handleSingleEmail('Digital Solutions LLC')}
                                    >
                                      Email vendor
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-purple-600 border-purple-300 hover:bg-purple-50"
                                      onClick={() => handleClientRequest('Digital Solutions LLC')}
                                    >
                                      Ask client
                                    </Button>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <input
                                      type="checkbox"
                                      className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                                      checked={selectedVendors.includes('Mike Rodriguez')}
                                      onChange={(e) => handleVendorSelect('Mike Rodriguez', e.target.checked)}
                                    />
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">Mike Rodriguez</div>
                                    <div className="text-sm text-gray-500">Graphic Designer</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">$9,300.00</div>
                                    <div className="text-sm text-gray-500">1099-NEC</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">888 Design Plaza</div>
                                    <div className="text-sm text-gray-500">Miami, FL 33101</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">***-**-5678</div>
                                    <div className="text-sm text-gray-500">SSN</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                                      View W-9
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                      Pending review
                                    </span>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                                      onClick={() => handleSingleEmail('Mike Rodriguez')}
                                    >
                                      Email vendor
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-purple-600 border-purple-300 hover:bg-purple-50"
                                      onClick={() => handleClientRequest('Mike Rodriguez')}
                                    >
                                      Ask client
                                    </Button>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <input
                                      type="checkbox"
                                      className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                                      checked={selectedVendors.includes('Premier Accounting Services')}
                                      onChange={(e) => handleVendorSelect('Premier Accounting Services', e.target.checked)}
                                    />
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">Premier Accounting Services</div>
                                    <div className="text-sm text-gray-500">Professional Services</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">$18,900.00</div>
                                    <div className="text-sm text-gray-500">1099-NEC</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">111 Finance Row</div>
                                    <div className="text-sm text-gray-500">Boston, MA 02101</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">***-***9001</div>
                                    <div className="text-sm text-gray-500">EIN</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                                      View W-9
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                      Ready for filing
                                    </span>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button variant="outline" size="sm" className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white">
                                      Email vendor
                                    </Button>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <input
                                      type="checkbox"
                                      className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                                    />
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">Jennifer Chen</div>
                                    <div className="text-sm text-gray-500">Marketing Consultant</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">$11,650.00</div>
                                    <div className="text-sm text-gray-500">1099-NEC</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">222 Marketing Way</div>
                                    <div className="text-sm text-gray-500">Seattle, WA 98101</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">***-**-4567</div>
                                    <div className="text-sm text-gray-500">SSN</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                                      View W-9
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                      Waiting on vendor
                                    </span>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button variant="outline" size="sm" className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white">
                                      Email vendor
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-purple-600 border-purple-300 hover:bg-purple-50"
                                      onClick={() => handleClientRequest('Premier Accounting Services')}
                                    >
                                      Ask client
                                    </Button>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <input
                                      type="checkbox"
                                      className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                                    />
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">Phoenix IT Solutions</div>
                                    <div className="text-sm text-gray-500">IT Services</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">$28,750.00</div>
                                    <div className="text-sm text-gray-500">1099-NEC</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">999 Technology Dr</div>
                                    <div className="text-sm text-gray-500">Phoenix, AZ 85001</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">***-***7889</div>
                                    <div className="text-sm text-gray-500">EIN</div>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                                      View W-9
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                      Reached out
                                    </span>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button variant="outline" size="sm" className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white">
                                      Email vendor
                                    </Button>
                                  </td>
                                  <td className="px-3 py-4 whitespace-nowrap">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="text-purple-600 border-purple-300 hover:bg-purple-50"
                                      onClick={() => handleClientRequest('Phoenix IT Solutions')}
                                    >
                                      Ask client
                                    </Button>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>

                          {/* Footer */}
                          <div className="flex justify-start items-center mt-4">
                            <Button variant="link" className="text-qb-blue">
                              Close
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <p className="text-sm text-gray-600 mt-2">
                            {item.description}
                          </p>
                          {isLoading ? (
                            <div className="mt-2 text-sm text-gray-500">Loading...</div>
                          ) : (
                            <div className="mt-2 text-sm text-gray-500">
                              {transactionsNeedingAttention?.length || 0} items need attention
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>





        {/* Email Modal */}
        {showEmailModal && emailModalData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-xl font-semibold text-gray-900">
                  {emailModalData.isBulk ? 'Email Multiple Vendors' : 'Email Vendor'}
                </h2>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowEmailModal(false)}
                  className="p-1"
                >
                  <X size={20} />
                </Button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {emailModalData.vendors.map((vendor, index) => (
                  <div key={index} className={index > 0 ? 'border-t pt-6' : ''}>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Vendor name
                        </label>
                        <div className="text-lg text-gray-900">{vendor.name}</div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Vendor email
                        </label>
                        <div className="text-lg text-gray-600">{vendor.email}</div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Subject
                        </label>
                        <input
                          type="text"
                          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          defaultValue="Apex Corporation needs your W-9"
                          placeholder="Enter email subject..."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Vendor request
                        </label>
                        <textarea
                          className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          rows={6}
                          defaultValue="Hi there,

We need your W-9 form to complete our tax filing requirements. 

Create a free account to share your details. If you already have an account, just sign in.

This will help us manage your tax forms and get your 1099s ready as soon as possible.

Thanks for your prompt attention to this matter!"
                          placeholder="Enter your message..."
                        />
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`email-vendor-${index}`}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            defaultChecked
                          />
                          <label htmlFor={`email-vendor-${index}`} className="text-sm text-gray-700">
                            Email vendor
                          </label>
                        </div>

                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`cc-client-${index}`}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            defaultChecked
                          />
                          <label htmlFor={`cc-client-${index}`} className="text-sm text-gray-700">
                            CC client
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Contacts to CC
                        </label>
                        <div className="border border-gray-300 rounded-md p-3 min-h-[100px] space-y-2">
                          <div className="inline-flex items-center bg-gray-100 rounded-full px-3 py-1 text-sm">
                            <span>Andrew Jacobs (andrew@apex.co)</span>
                            <button className="ml-2 text-gray-500 hover:text-gray-700">
                              <X size={14} />
                            </button>
                          </div>
                          <div className="inline-flex items-center bg-gray-100 rounded-full px-3 py-1 text-sm ml-2">
                            <span>Laura Greene (laura@apex.co)</span>
                            <button className="ml-2 text-gray-500 hover:text-gray-700">
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end space-x-3 p-6 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => setShowEmailModal(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => {
                    console.log('Sending email request');
                    setShowEmailModal(false);
                  }}
                >
                  Add request
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Include More Recipients Side Panel */}
        {showIncludeMoreRecipients && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[90vh] flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-xl font-semibold text-gray-900">Include more recipients</h2>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowIncludeMoreRecipients(false)}
                  className="p-1"
                >
                  <X size={20} />
                </Button>
              </div>

              {/* Content */}
              <div className="flex-1 p-6 overflow-y-auto">
                <p className="text-gray-600 mb-6">
                  This list includes only vendors paid in 2024 and excludes those paid by credit card.
                </p>

                {/* Search Bar */}
                <div className="mb-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      placeholder="Search"
                      className="w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Table Headers */}
                <div className="grid grid-cols-3 gap-4 mb-4 pb-2 border-b">
                  <div className="text-sm font-medium text-gray-700 flex items-center">
                    Contractor/vendor
                    <ChevronDown size={14} className="ml-1" />
                  </div>
                  <div className="text-sm font-medium text-gray-700 flex items-center">
                    1099 tracking
                    <Info size={14} className="ml-1 text-gray-400" />
                  </div>
                  <div className="text-sm font-medium text-gray-700">
                    Recommended for 1099
                  </div>
                </div>

                {/* Empty State */}
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 mb-4 flex items-center justify-center">
                    <Search size={48} className="text-gray-300" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
                  <p className="text-gray-500">Remove some filters or try a different search</p>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between p-6 border-t">
                <Button 
                  variant="ghost" 
                  onClick={() => setShowIncludeMoreRecipients(false)}
                  className="text-gray-600"
                >
                  Close
                </Button>
                <Button 
                  className="bg-qb-green hover:bg-qb-green/90 text-white"
                  onClick={() => setShowIncludeMoreRecipients(false)}
                >
                  Done
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* View Requests Modal */}
        {showViewRequests && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl h-[85vh] overflow-hidden flex flex-col relative">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b bg-gray-50">
                <div className="flex items-center space-x-4">
                  <h2 className="text-lg font-semibold text-gray-900">Requests for Info</h2>
                  <span className="bg-qb-green text-white text-xs px-2 py-1 rounded">
                    NEW
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm" className="text-gray-500">
                    Requests view
                    <ChevronDown size={14} className="ml-1" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setShowViewRequests(false)}
                    className="p-1"
                  >
                    <X size={20} />
                  </Button>
                </div>
              </div>

              {/* Info Banner */}
              <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start">
                    <Info className="h-5 w-5 text-blue-400 mt-0.5 mr-3" />
                    <div className="text-sm text-blue-700">
                      Use this view to request info about transactions, or to review responses. If you're replying to a request for info, switch to Register view.
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setShowViewRequests(false)}
                    className="text-blue-700 hover:text-blue-900 ml-4"
                  >
                    ← Back to Dashboard
                  </Button>
                </div>
              </div>

              {/* Request Type Toggle */}
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-700">Request Type:</span>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => setRequestType('vendor')}
                      className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        requestType === 'vendor' 
                          ? 'bg-qb-blue text-white' 
                          : 'bg-white text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Vendor Requests
                    </button>
                    <button 
                      onClick={() => setRequestType('client')}
                      className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        requestType === 'client' 
                          ? 'bg-qb-blue text-white' 
                          : 'bg-white text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Client Requests
                    </button>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200 bg-white">
                <nav className="flex space-x-8 px-6">
                  <button 
                    onClick={() => setActiveRequestTab('pending')}
                    className={`py-3 text-sm font-medium ${
                      activeRequestTab === 'pending' 
                        ? 'text-qb-blue border-b-2 border-qb-blue' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Pending ({requestsData.filter(req => req.status === 'pending' && req.type === requestType).length})
                  </button>
                  <button 
                    onClick={() => setActiveRequestTab('completed')}
                    className={`py-3 text-sm font-medium ${
                      activeRequestTab === 'completed' 
                        ? 'text-qb-blue border-b-2 border-qb-blue' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Completed ({requestsData.filter(req => req.status === 'completed' && req.type === requestType).length})
                  </button>
                  <button 
                    onClick={() => setActiveRequestTab('all')}
                    className={`py-3 text-sm font-medium ${
                      activeRequestTab === 'all' 
                        ? 'text-qb-blue border-b-2 border-qb-blue' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    All ({requestsData.filter(req => req.type === requestType).length})
                  </button>
                </nav>
              </div>

              {/* Table */}
              <div className="flex-1 overflow-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-8">
                        <input type="checkbox" className="rounded border-gray-300" />
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Account
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Question
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Chat Thread
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Priority
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">

                    {filteredRequests.map((request) => (
                      <tr key={request.id} className="hover:bg-gray-50">
                        <td className="px-3 py-4 whitespace-nowrap">
                          <input type="checkbox" className="rounded border-gray-300" />
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{request.vendor}</div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">1099 Vendor</div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{request.sentDate}</div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">$15,420.00</div>
                        </td>
                        <td className="px-3 py-4">
                          <div className="text-sm text-gray-500 max-w-xs">
                            Please provide your completed W-9 form for tax filing purposes.
                          </div>
                        </td>
                        <td className="px-3 py-4">
                          <div 
                            className="space-y-2 cursor-pointer hover:bg-blue-50 p-2 rounded-md transition-colors"
                            onClick={() => handleChatThreadClick(request.vendor)}
                          >
                            <div className="flex items-center space-x-2">
                              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                                <span className="text-xs text-white font-medium">{request.vendor.charAt(0)}</span>
                              </div>
                              <div className="text-xs text-gray-600">
                                <span className="font-medium">{request.vendor.split(' ')[0]}</span>
                                <span className="text-gray-400 ml-1">2 hours ago</span>
                              </div>
                            </div>
                            <div className="text-xs text-gray-500 max-w-xs">
                              "We'll have the W-9 ready by tomorrow"
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm" className="text-qb-blue border-qb-blue">
                              Edit
                            </Button>
                            {request.status === 'pending' && (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-green-600 border-green-300 hover:bg-green-50"
                                onClick={() => markRequestAsCompleted(request.id)}
                              >
                                Mark as completed
                              </Button>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {request.status === 'pending' ? 'Medium' : 'N/A'}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Chat History Modal */}
        {showChatHistory && selectedVendor && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl h-[80vh] overflow-hidden flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b bg-gray-50">
                <h3 className="text-lg font-semibold text-gray-900">
                  Chat History - {selectedVendor}
                </h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowChatHistory(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </Button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatHistoryData[selectedVendor as keyof typeof chatHistoryData]?.map((message, index) => (
                  <div key={index} className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.isUser 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-100 text-gray-900'
                    }`}>
                      <div className="flex items-center space-x-2 mb-1">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          message.isUser ? 'bg-blue-600' : 'bg-gray-300'
                        }`}>
                          <span className="text-xs font-medium text-white">
                            {message.sender.charAt(0)}
                          </span>
                        </div>
                        <span className={`text-xs font-medium ${
                          message.isUser ? 'text-blue-100' : 'text-gray-600'
                        }`}>
                          {message.sender}
                        </span>
                      </div>
                      <p className="text-sm">{message.message}</p>
                      <p className={`text-xs mt-1 ${
                        message.isUser ? 'text-blue-100' : 'text-gray-500'
                      }`}>
                        {message.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Message Input */}
              <div className="border-t p-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Type your message..."
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-qb-blue focus:border-transparent"
                  />
                  <Button size="sm" className="bg-qb-blue hover:bg-qb-blue/90">
                    Send
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
