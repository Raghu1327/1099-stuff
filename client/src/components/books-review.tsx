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
  Check,
  CheckCircle,
  MessageCircle,
  X,
  RefreshCw,
  Upload,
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
    type: 'vendor' | 'client';
  } | null>(null);
  const [showViewRequests, setShowViewRequests] = useState(false);
  const [showChatHistory, setShowChatHistory] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Sample conversation data for requests
  const requestsData = [
    {
      vendor: 'ABC Marketing Solutions',
      status: 'pending',
      conversation: [
        { sender: 'You', message: 'Hi there, We need your W-9 form to complete our tax filing requirements. Please upload or create your W-9 at this secure link below.', timestamp: '2 hours ago' },
        { sender: 'ABC Marketing Solutions', message: 'Thank you for reaching out. I\'ll get that to you by end of day.', timestamp: '1 hour ago' }
      ]
    },
    {
      vendor: 'Johnson Web Design',
      status: 'completed',
      conversation: [
        { sender: 'You', message: 'Please provide your W-9 form for tax filing purposes. Please upload or create your W-9 at this secure link below.', timestamp: '1 day ago' },
        { sender: 'Johnson Web Design', message: 'W-9 form has been uploaded to your secure portal. Thank you for the secure link!', timestamp: '23 hours ago' }
      ]
    },
    {
      vendor: 'Tech Consulting Group',
      status: 'pending',
      conversation: [
        { sender: 'You', message: 'We need your completed W-9 form for our records. Please upload or create your W-9 at this secure link below.', timestamp: '3 hours ago' }
      ]
    },
    {
      vendor: 'Sarah Mitchell',
      status: 'pending',
      conversation: [
        { sender: 'You', message: 'Hi Sarah, We need your W-9 form to complete our tax filing requirements. Please upload or create your W-9 at this secure link below.', timestamp: '5 hours ago' },
        { sender: 'Sarah Mitchell', message: 'I\'ll work on this today and get it back to you.', timestamp: '4 hours ago' }
      ]
    },
    {
      vendor: 'Digital Solutions LLC',
      status: 'completed',
      conversation: [
        { sender: 'You', message: 'Please provide your completed W-9 form for tax compliance. Please upload or create your W-9 at this secure link below.', timestamp: '2 days ago' },
        { sender: 'Digital Solutions LLC', message: 'Completed W-9 form has been submitted through your secure portal. Please confirm receipt.', timestamp: '1 day ago' }
      ]
    },
    {
      vendor: 'Mike Rodriguez',
      status: 'pending',
      conversation: [
        { sender: 'You', message: 'Hi Mike, We need your W-9 form for tax filing purposes. Please upload or create your W-9 at this secure link below.', timestamp: '6 hours ago' }
      ]
    },
    {
      vendor: 'Premier Accounting Services',
      status: 'completed',
      conversation: [
        { sender: 'You', message: 'Please provide your W-9 form for our tax records. Please upload or create your W-9 at this secure link below.', timestamp: '3 days ago' },
        { sender: 'Premier Accounting Services', message: 'W-9 form completed and uploaded. Thank you for the secure process.', timestamp: '2 days ago' }
      ]
    },
    {
      vendor: 'Jennifer Chen',
      status: 'pending',
      conversation: [
        { sender: 'You', message: 'Hi Jennifer, We need your completed W-9 form for tax filing. Please upload or create your W-9 at this secure link below.', timestamp: '4 hours ago' },
        { sender: 'Jennifer Chen', message: 'Working on it now, should have it to you shortly.', timestamp: '3 hours ago' }
      ]
    },
    {
      vendor: 'Phoenix IT Solutions',
      status: 'pending',
      conversation: [
        { sender: 'You', message: 'Please provide your W-9 form for tax compliance purposes. Please upload or create your W-9 at this secure link below.', timestamp: '7 hours ago' }
      ]
    }
  ];
  const [activeRequestTab, setActiveRequestTab] = useState<'pending' | 'completed' | 'all'>('pending');
  const [requestType, setRequestType] = useState<'vendor' | 'client'>('vendor');
  
  // Define vendor data structure
  const vendorData = [
    {
      name: 'ABC Marketing Solutions',
      type: 'Contractor',
      amount: '$12,500.00',
      formType: '1099-NEC',
      address: '123 Business Ave',
      city: 'New York, NY 10001',
      tin: '***-***3456',
      tinType: 'EIN',
      w9Status: 'view'
    },
    {
      name: 'Johnson Web Design',
      type: 'Freelancer',
      amount: '$8,750.00',
      formType: '1099-NEC',
      address: '456 Design St',
      city: 'Los Angeles, CA 90210',
      tin: '***-**-6789',
      tinType: 'SSN',
      w9Status: 'none'
    },
    {
      name: 'Tech Consulting Group',
      type: 'Corporation',
      amount: '$15,200.00',
      formType: '1099-NEC',
      address: '555 Tech Park Dr',
      city: 'San Francisco, CA 94105',
      tin: '***-***3445',
      tinType: 'EIN',
      w9Status: 'view'
    },
    {
      name: 'Sarah Mitchell',
      type: 'Individual',
      amount: '$5,850.00',
      formType: '1099-NEC',
      address: '789 Maple Ave',
      city: 'Chicago, IL 60601',
      tin: '***-**-5432',
      tinType: 'SSN',
      w9Status: 'none'
    },
    {
      name: 'Digital Solutions LLC',
      type: 'LLC',
      amount: '$22,800.00',
      formType: '1099-NEC',
      address: '321 Innovation Way',
      city: 'Austin, TX 78701',
      tin: '***-***7890',
      tinType: 'EIN',
      w9Status: 'none'
    },
    {
      name: 'Mike Rodriguez',
      type: 'Individual',
      amount: '$4,200.00',
      formType: '1099-NEC',
      address: '654 Oak Street',
      city: 'Miami, FL 33101',
      tin: '***-**-9876',
      tinType: 'SSN',
      w9Status: 'view'
    },
    {
      name: 'Premier Accounting Services',
      type: 'Corporation',
      amount: '$18,500.00',
      formType: '1099-NEC',
      address: '987 Financial Blvd',
      city: 'Boston, MA 02101',
      tin: '***-***1234',
      tinType: 'EIN',
      w9Status: 'pending'
    },
    {
      name: 'Jennifer Chen',
      type: 'Individual',
      amount: '$7,300.00',
      formType: '1099-NEC',
      address: '147 Pine Street',
      city: 'Seattle, WA 98101',
      tin: '***-**-4567',
      tinType: 'SSN',
      w9Status: 'view'
    },
    {
      name: 'Phoenix IT Solutions',
      type: 'Corporation',
      amount: '$11,200.00',
      formType: '1099-NEC',
      address: '852 Desert View',
      city: 'Phoenix, AZ 85001',
      tin: '***-***5678',
      tinType: 'EIN',
      w9Status: 'view'
    }
  ];

  const newVendors = vendorData.map(vendor => vendor.name);

  // Initialize vendor statuses based on vendor data
  const initializeVendorStatuses = () => {
    const statuses: Record<string, string> = {};
    vendorData.forEach(vendor => {
      // Set default status based on W-9 availability
      if (vendor.w9Status === 'view') {
        statuses[vendor.name] = 'ready-to-file';
      } else if (vendor.w9Status === 'pending') {
        statuses[vendor.name] = 'pending-review';
      } else {
        statuses[vendor.name] = 'waiting-on-w9';
      }
    });
    return statuses;
  };

  // Status tracking for each vendor
  const [vendorStatuses, setVendorStatuses] = useState<Record<string, string>>(initializeVendorStatuses());

  // Track emailed vendors and clients - starts empty
  const [emailedVendors, setEmailedVendors] = useState<Array<{
    id: number;
    name: string;
    email: string;
    type: 'vendor' | 'client';
    emailedAt: Date;
    status: 'pending' | 'completed';
  }>>([]);

  // Track newly detected 1099-eligible vendors
  const [bannerDismissed, setBannerDismissed] = useState(false);
  
  // Track overlay chat visibility
  const [showOverlayChat, setShowOverlayChat] = useState(false);

  // Filter vendors based on selected status
  const filteredVendors = statusFilter === 'all' 
    ? vendorData 
    : vendorData.filter(vendor => vendorStatuses[vendor.name] === statusFilter);

  const newVendorsCount = newVendors.length;
  const showBanner = newVendorsCount > 0 && !bannerDismissed;

  // Function to get status badge based on current status
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ready-to-file':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Ready to file
          </span>
        );
      case 'waiting-on-w9':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            Waiting on W-9
          </span>
        );
      case '1099-sent':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            1099 sent
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Completed
          </span>
        );
      case 'pending-review':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            Pending Review
          </span>
        );
      case 'needs-attention':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            Needs Attention
          </span>
        );
      case 'waiting-on-vendor':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Waiting on Vendor
          </span>
        );
      case 'received':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            Received
          </span>
        );
      case 'reached-out':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            Reached Out
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Unknown
          </span>
        );
    }
  };
  
  const pendingRequestsCount = emailedVendors.filter(vendor => vendor.status === 'pending').length;

  const tabs = [
    { id: "transaction-review", label: "Transaction review" },
    { id: "account-reconciliation", label: "Account reconciliation" },
    { id: "1099-management", label: "1099 management" },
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
  ];

  const { data: transactionsNeedingAttention, isLoading } = useQuery({
    queryKey: ["/api/transactions/needs-attention"],
  });

  const { data: bankAccounts } = useQuery({
    queryKey: ["/api/bank-accounts"],
  });

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const isExpanded = (section: string) => expandedSections.includes(section);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Books review</h2>
          <p className="text-sm text-gray-600 mt-1">Review all closing procedures for the period</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* Removed upload button and moved refresh/period to 1099 management section */}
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

      {/* Tab Content */}
      {activeTab === "transaction-review" && (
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
                      <div className="px-4 pb-4 border-t">
                        <div className="pt-4">
                          <p className="text-sm text-gray-600">{item.description}</p>
                          {isLoading ? (
                            <div className="mt-2 text-sm text-gray-500">Loading...</div>
                          ) : (
                            <div className="mt-2 text-sm text-gray-500">
                              {transactionsNeedingAttention?.length || 0} items need attention
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "account-reconciliation" && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Account reconciliation</h3>
          <p className="text-gray-600">Account reconciliation content will be displayed here.</p>
        </div>
      )}

      {activeTab === "1099-management" && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900">1099 management</h3>
                <p className="text-sm text-gray-500 mt-1">Review vendors who may need 1099 forms and manage your 1099 compliance</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Period:</span>
                  <Button variant="outline" size="sm" className="flex items-center space-x-2">
                    <span>All of 2024</span>
                    <ChevronDown size={16} />
                  </Button>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex items-center space-x-2"
                  onClick={() => {
                    // Handle refresh logic here
                    console.log('Refreshing 1099 data...');
                  }}
                >
                  <RefreshCw size={16} />
                  <span>Refresh</span>
                </Button>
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
                  onClick={() => setShowIncludeMoreRecipients(true)}
                  className="flex items-center space-x-2"
                >
                  <Building size={16} />
                  <span>Include more recipients</span>
                </Button>
              </div>
            </div>

            {/* New Vendors Detection Banner */}
            {showBanner && (
              <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        We detected {newVendorsCount} new 1099-eligible vendors. Please review them now.
                      </h3>
                      <p className="text-xs text-gray-600 mt-1">
                        Review vendor information and W-9 status below
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-gray-400 hover:text-gray-600"
                      onClick={() => setBannerDismissed(true)}
                      title="Dismiss notification"
                    >
                      <X size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            )}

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
                        onClick={() => {
                          const vendorEmails = selectedVendors.map(name => ({
                            name,
                            email: `${name.toLowerCase().replace(/\s+/g, '.')}@email.com`
                          }));
                          setEmailModalData({ isBulk: true, vendors: vendorEmails, type: 'vendor' });
                          setShowEmailModal(true);
                        }}
                      >
                        Bulk email selected vendors
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-red-600 border-red-300 hover:bg-red-50"
                      onClick={() => setSelectedVendors([])}
                    >
                      Remove selected
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Filter Controls */}
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium text-gray-700">Filter by status:</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All vendors</SelectItem>
                      <SelectItem value="ready-to-file">Ready to file</SelectItem>
                      <SelectItem value="waiting-on-w9">Waiting on W-9</SelectItem>
                      <SelectItem value="1099-sent">1099 sent</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="pending-review">Pending Review</SelectItem>
                      <SelectItem value="needs-attention">Needs Attention</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* 1099 Recipients Table */}
            <div className="border border-gray-200 rounded-lg overflow-x-auto" data-testid="vendor-table">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-8">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.length > 0 && selectedVendors.length === filteredVendors.length}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(filteredVendors.map(vendor => vendor.name));
                          } else {
                            setSelectedVendors([]);
                          }
                        }}
                      />
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-0">
                      Recipient
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                      YTD Spend ($) <Info className="inline ml-1" size={12} />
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
                  {filteredVendors.map((vendor) => {
                    const w9StatusIcon = () => {
                      if (vendor.w9Status === 'view') {
                        return <CheckCircle size={16} className="text-green-500" />;
                      } else if (vendor.w9Status === 'pending') {
                        return <AlertCircle size={16} className="text-yellow-500" />;
                      } else {
                        return <AlertCircle size={16} className="text-red-500" />;
                      }
                    };

                    const w9StatusText = () => {
                      if (vendor.w9Status === 'view') {
                        return 'View W-9';
                      } else if (vendor.w9Status === 'pending') {
                        return 'Pending';
                      } else {
                        return 'No W-9';
                      }
                    };

                    return (
                      <tr key={vendor.name} className="hover:bg-gray-50">
                        <td className="px-2 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                            checked={selectedVendors.includes(vendor.name)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedVendors(prev => [...prev, vendor.name]);
                              } else {
                                setSelectedVendors(prev => prev.filter(v => v !== vendor.name));
                              }
                            }}
                          />
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{vendor.name}</div>
                          <div className="text-sm text-gray-500">{vendor.type}</div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{vendor.amount}</div>
                          <div className="text-sm text-gray-500">{vendor.formType}</div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{vendor.address}</div>
                          <div className="text-sm text-gray-500">{vendor.city}</div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{vendor.tin}</div>
                          <div className="text-sm text-gray-500">{vendor.tinType}</div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            {w9StatusIcon()}
                            <span className="text-sm text-gray-500">
                              {w9StatusText()}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <Select
                            value={vendorStatuses[vendor.name]}
                            onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, [vendor.name]: value }))}
                          >
                            <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                              <SelectValue>
                                {getStatusBadge(vendorStatuses[vendor.name])}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="ready-to-file">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Ready to file
                                </span>
                              </SelectItem>
                              <SelectItem value="waiting-on-w9">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                  Waiting on W-9
                                </span>
                              </SelectItem>
                              <SelectItem value="1099-sent">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                  1099 sent
                                </span>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                            onClick={() => {
                              setEmailModalData({ 
                                isBulk: false, 
                                vendors: [{ name: vendor.name, email: `${vendor.name.toLowerCase().replace(/\s+/g, '.')}@email.com` }],
                                type: 'vendor'
                              });
                              setShowEmailModal(true);
                            }}
                          >
                            Ask vendor
                          </Button>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-purple-600 border-purple-300 hover:bg-purple-50"
                            onClick={() => {
                              setEmailModalData({ 
                                isBulk: false, 
                                vendors: [{ name: vendor.name, email: `${vendor.name.toLowerCase().replace(/\s+/g, '.')}@email.com` }],
                                type: 'client'
                              });
                              setShowEmailModal(true);
                            }}
                          >
                            Ask client
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "final-review" && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Final review</h3>
          <p className="text-gray-600">Final review content will be displayed here.</p>
        </div>
      )}

      {activeTab === "wrap-up" && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Wrap-up</h3>
          <p className="text-gray-600">Wrap-up content will be displayed here.</p>
        </div>
      )}

      {/* Email Modal */}
      {showEmailModal && emailModalData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">
                {emailModalData.isBulk ? 
                  (emailModalData.type === 'client' ? 'Ask Multiple Clients' : 'Ask Multiple Vendors') : 
                  (emailModalData.type === 'client' ? 'Ask Client' : 'Ask Vendor')
                }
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

            <div className="p-6 space-y-6">
              {emailModalData.vendors.map((vendor, index) => (
                <div key={index} className={index > 0 ? 'border-t pt-6' : ''}>
                  <div className="space-y-4">
                    {/* Only show vendor name for vendor emails, not for client emails */}
                    {emailModalData.type === 'vendor' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Vendor name
                        </label>
                        <div className="text-lg text-gray-900">{vendor.name}</div>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {emailModalData.type === 'vendor' ? 'Vendor email' : 'Client email'}
                      </label>
                      <input
                        type="email"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-qb-blue focus:border-qb-blue"
                        value={vendor.email}
                        onChange={(e) => {
                          const newVendors = [...emailModalData.vendors];
                          newVendors[index] = { ...newVendors[index], email: e.target.value };
                          setEmailModalData(prev => ({ ...prev, vendors: newVendors }));
                        }}
                        placeholder="Enter email address"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Subject
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-qb-blue focus:border-qb-blue"
                        value={emailModalData.subject || (emailModalData.type === 'vendor' ? 'W-9 Form Required for Tax Compliance' : 'Client Approval Required for 1099 Filing')}
                        onChange={(e) => setEmailModalData(prev => ({ ...prev, subject: e.target.value }))}
                        placeholder={`Request ${emailModalData.type === 'vendor' ? 'vendor information' : 'client approval'}`}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Message
                      </label>
                      <textarea
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-qb-blue focus:border-qb-blue"
                        rows={6}
                        value={emailModalData.message || (emailModalData.type === 'vendor' ? 
                          `Hi ${vendor.name},\n\nWe need your W-9 form to complete our tax filing requirements. Please upload or create your W-9 at this secure link below.\n\n[Secure W-9 Portal Link]\n\nThis is required for 1099 tax reporting and must be completed by January 31st.\n\nFor reference, here are your details:\n- Business Name: ${vendor.name}\n- Payment Amount: ${vendorData.find(v => v.name === vendor.name)?.amount || '[Amount]'}\n- Form Type: ${vendorData.find(v => v.name === vendor.name)?.formType || '1099-NEC'}\n\nPlease let me know if you have any questions.\n\nBest regards,\n[Your Name]` : 
                          `Hi,\n\nWe need your approval to proceed with 1099 filing for ${vendor.name}.\n\nPlease review the vendor information and confirm approval:\n- Vendor: ${vendor.name}\n- Amount: ${vendorData.find(v => v.name === vendor.name)?.amount || '[Amount]'}\n- Form Type: ${vendorData.find(v => v.name === vendor.name)?.formType || '1099-NEC'}\n- Address: ${vendorData.find(v => v.name === vendor.name)?.address || '[Address]'}\n\nPlease respond with your approval or any questions.\n\nBest regards,\n[Your Name]`
                        )}
                        onChange={(e) => setEmailModalData(prev => ({ ...prev, message: e.target.value }))}
                        placeholder={`Write your message to ${emailModalData.type === 'vendor' ? 'vendor' : 'client'}...`}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => setShowEmailModal(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="bg-qb-blue text-white hover:bg-qb-blue/90"
                  onClick={() => {
                    // Handle email sending logic here
                    console.log('Sending email:', emailModalData);
                    setShowEmailModal(false);
                  }}
                >
                  Send Email
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Overlay Chat */}
      {showOverlayChat && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className="bg-white rounded-lg shadow-lg border border-gray-200 w-80 max-h-96 flex flex-col">
            <div className="bg-qb-blue text-white p-3 rounded-t-lg flex justify-between items-center">
              <h3 className="font-medium">Chat Support</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowOverlayChat(false)}
                className="text-white hover:bg-white/20 p-1"
              >
                <X size={16} />
              </Button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="space-y-3">
                <div className="bg-gray-100 p-3 rounded-lg">
                  <p className="text-sm text-gray-700">
                    Hi! I'm here to help with your 1099 management questions. What can I assist you with?
                  </p>
                </div>
              </div>
            </div>
            <div className="p-3 border-t">
              <div className="flex space-x-2">
                <input
                  type="text"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-qb-blue focus:border-qb-blue"
                  placeholder="Type your question..."
                />
                <Button
                  size="sm"
                  className="bg-qb-blue text-white hover:bg-qb-blue/90"
                >
                  Send
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
