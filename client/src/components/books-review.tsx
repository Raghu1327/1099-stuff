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
  
  // Status tracking for each vendor
  const [vendorStatuses, setVendorStatuses] = useState<Record<string, string>>({
    'ABC Marketing Solutions': 'ready-to-file',
    'Johnson Web Design': 'waiting-on-w9',
    'Tech Consulting Group': '1099-sent',
    'Sarah Mitchell': 'waiting-on-w9',
    'Digital Solutions LLC': 'waiting-on-w9',
    'Mike Rodriguez': 'ready-to-file',
    'Premier Accounting Services': 'ready-to-file',
    'Jennifer Chen': '1099-sent',
    'Phoenix IT Solutions': 'waiting-on-w9'
  });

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
  const newVendors = [
    'ABC Marketing Solutions',
    'Johnson Web Design', 
    'Tech Consulting Group',
    'Sarah Mitchell',
    'Digital Solutions LLC',
    'Mike Rodriguez',
    'Premier Accounting Services',
    'Jennifer Chen',
    'Phoenix IT Solutions'
  ];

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

            {/* 1099 Recipients Table */}
            <div className="border border-gray-200 rounded-lg overflow-x-auto" data-testid="vendor-table">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-8">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.length > 0 && selectedVendors.length === 9}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(['ABC Marketing Solutions', 'Johnson Web Design', 'Tech Consulting Group', 'Sarah Mitchell', 'Digital Solutions LLC', 'Mike Rodriguez', 'Premier Accounting Services', 'Jennifer Chen', 'Phoenix IT Solutions']);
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
                  {/* Vendor rows */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.includes('ABC Marketing Solutions')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(prev => [...prev, 'ABC Marketing Solutions']);
                          } else {
                            setSelectedVendors(prev => prev.filter(v => v !== 'ABC Marketing Solutions'));
                          }
                        }}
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
                      <div className="text-sm text-gray-900">***-***3456</div>
                      <div className="text-sm text-gray-500">EIN</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <CheckCircle size={16} className="text-green-500" />
                        <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                          View W-9
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <Select
                        value={vendorStatuses['ABC Marketing Solutions']}
                        onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, 'ABC Marketing Solutions': value }))}
                      >
                        <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                          <SelectValue>
                            {getStatusBadge(vendorStatuses['ABC Marketing Solutions'])}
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
                            vendors: [{ name: 'ABC Marketing Solutions', email: 'abc.marketing.solutions@email.com' }],
                            type: 'vendor'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Email vendor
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
                            vendors: [{ name: 'ABC Marketing Solutions', email: 'abc.marketing.solutions@email.com' }],
                            type: 'client'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Ask client
                      </Button>
                    </td>
                  </tr>
                  
                  {/* Johnson Web Design */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.includes('Johnson Web Design')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(prev => [...prev, 'Johnson Web Design']);
                          } else {
                            setSelectedVendors(prev => prev.filter(v => v !== 'Johnson Web Design'));
                          }
                        }}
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
                      <div className="text-sm text-gray-900">456 Design St</div>
                      <div className="text-sm text-gray-500">Los Angeles, CA 90210</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">***-**-6789</div>
                      <div className="text-sm text-gray-500">SSN</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <AlertCircle size={16} className="text-red-500" />
                        <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                          Request W-9
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <Select
                        value={vendorStatuses['Johnson Web Design']}
                        onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, 'Johnson Web Design': value }))}
                      >
                        <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                          <SelectValue>
                            {getStatusBadge(vendorStatuses['Johnson Web Design'])}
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
                            vendors: [{ name: 'Johnson Web Design', email: 'johnson.web.design@email.com' }],
                            type: 'vendor'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Email vendor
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
                            vendors: [{ name: 'Johnson Web Design', email: 'johnson.web.design@email.com' }],
                            type: 'client'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Ask client
                      </Button>
                    </td>
                  </tr>

                  {/* Tech Consulting Group */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.includes('Tech Consulting Group')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(prev => [...prev, 'Tech Consulting Group']);
                          } else {
                            setSelectedVendors(prev => prev.filter(v => v !== 'Tech Consulting Group'));
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">Tech Consulting Group</div>
                      <div className="text-sm text-gray-500">Corporation</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">$15,200.00</div>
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
                        <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                          View W-9
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <Select
                        value={vendorStatuses['Tech Consulting Group']}
                        onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, 'Tech Consulting Group': value }))}
                      >
                        <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                          <SelectValue>
                            {getStatusBadge(vendorStatuses['Tech Consulting Group'])}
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
                            vendors: [{ name: 'Tech Consulting Group', email: 'tech.consulting.group@email.com' }],
                            type: 'vendor'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Email vendor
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
                            vendors: [{ name: 'Tech Consulting Group', email: 'tech.consulting.group@email.com' }],
                            type: 'client'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Ask client
                      </Button>
                    </td>
                  </tr>

                  {/* Sarah Mitchell */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.includes('Sarah Mitchell')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(prev => [...prev, 'Sarah Mitchell']);
                          } else {
                            setSelectedVendors(prev => prev.filter(v => v !== 'Sarah Mitchell'));
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">Sarah Mitchell</div>
                      <div className="text-sm text-gray-500">Individual</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">$5,850.00</div>
                      <div className="text-sm text-gray-500">1099-NEC</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">789 Maple Ave</div>
                      <div className="text-sm text-gray-500">Chicago, IL 60601</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">***-**-5432</div>
                      <div className="text-sm text-gray-500">SSN</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <AlertCircle size={16} className="text-orange-500" />
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="text-orange-600 border-orange-300 hover:bg-orange-50 flex items-center space-x-1"
                        >
                          <Upload size={14} />
                          <span>Upload W-9</span>
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <Select
                        value={vendorStatuses['Sarah Mitchell']}
                        onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, 'Sarah Mitchell': value }))}
                      >
                        <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                          <SelectValue>
                            {getStatusBadge(vendorStatuses['Sarah Mitchell'])}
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
                            vendors: [{ name: 'Sarah Mitchell', email: 'sarah.mitchell@email.com' }],
                            type: 'vendor'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Email vendor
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
                            vendors: [{ name: 'Sarah Mitchell', email: 'sarah.mitchell@email.com' }],
                            type: 'client'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Ask client
                      </Button>
                    </td>
                  </tr>

                  {/* Digital Solutions LLC */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.includes('Digital Solutions LLC')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(prev => [...prev, 'Digital Solutions LLC']);
                          } else {
                            setSelectedVendors(prev => prev.filter(v => v !== 'Digital Solutions LLC'));
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">Digital Solutions LLC</div>
                      <div className="text-sm text-gray-500">LLC</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">$22,800.00</div>
                      <div className="text-sm text-gray-500">1099-NEC</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">321 Innovation Way</div>
                      <div className="text-sm text-gray-500">Austin, TX 78701</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">***-***7890</div>
                      <div className="text-sm text-gray-500">EIN</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <AlertCircle size={16} className="text-red-500" />
                        <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                          Request W-9
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <Select
                        value={vendorStatuses['Digital Solutions LLC']}
                        onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, 'Digital Solutions LLC': value }))}
                      >
                        <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                          <SelectValue>
                            {getStatusBadge(vendorStatuses['Digital Solutions LLC'])}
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
                            vendors: [{ name: 'Digital Solutions LLC', email: 'digital.solutions.llc@email.com' }],
                            type: 'vendor'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Email vendor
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
                            vendors: [{ name: 'Digital Solutions LLC', email: 'digital.solutions.llc@email.com' }],
                            type: 'client'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Ask client
                      </Button>
                    </td>
                  </tr>

                  {/* Mike Rodriguez */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.includes('Mike Rodriguez')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(prev => [...prev, 'Mike Rodriguez']);
                          } else {
                            setSelectedVendors(prev => prev.filter(v => v !== 'Mike Rodriguez'));
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">Mike Rodriguez</div>
                      <div className="text-sm text-gray-500">Individual</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">$4,200.00</div>
                      <div className="text-sm text-gray-500">1099-NEC</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">654 Oak Street</div>
                      <div className="text-sm text-gray-500">Miami, FL 33101</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">***-**-9876</div>
                      <div className="text-sm text-gray-500">SSN</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <CheckCircle size={16} className="text-green-500" />
                        <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                          View W-9
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <Select
                        value={vendorStatuses['Mike Rodriguez']}
                        onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, 'Mike Rodriguez': value }))}
                      >
                        <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                          <SelectValue>
                            {getStatusBadge(vendorStatuses['Mike Rodriguez'])}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="completed">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Completed
                            </span>
                          </SelectItem>
                          <SelectItem value="pending-review">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              Pending Review
                            </span>
                          </SelectItem>
                          <SelectItem value="needs-attention">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Needs Attention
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
                            vendors: [{ name: 'Mike Rodriguez', email: 'mike.rodriguez@email.com' }],
                            type: 'vendor'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Email vendor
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
                            vendors: [{ name: 'Mike Rodriguez', email: 'mike.rodriguez@email.com' }],
                            type: 'client'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Ask client
                      </Button>
                    </td>
                  </tr>

                  {/* Premier Accounting Services */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.includes('Premier Accounting Services')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(prev => [...prev, 'Premier Accounting Services']);
                          } else {
                            setSelectedVendors(prev => prev.filter(v => v !== 'Premier Accounting Services'));
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">Premier Accounting Services</div>
                      <div className="text-sm text-gray-500">Corporation</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">$18,500.00</div>
                      <div className="text-sm text-gray-500">1099-NEC</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">987 Financial Blvd</div>
                      <div className="text-sm text-gray-500">Boston, MA 02101</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">***-***1234</div>
                      <div className="text-sm text-gray-500">EIN</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <AlertCircle size={16} className="text-yellow-500" />
                        <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                          Pending
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <Select
                        value={vendorStatuses['Premier Accounting Services']}
                        onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, 'Premier Accounting Services': value }))}
                      >
                        <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                          <SelectValue>
                            {getStatusBadge(vendorStatuses['Premier Accounting Services'])}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="completed">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Completed
                            </span>
                          </SelectItem>
                          <SelectItem value="waiting-on-vendor">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              Waiting on Vendor
                            </span>
                          </SelectItem>
                          <SelectItem value="needs-attention">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Needs Attention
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
                            vendors: [{ name: 'Premier Accounting Services', email: 'premier.accounting.services@email.com' }],
                            type: 'vendor'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Email vendor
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
                            vendors: [{ name: 'Premier Accounting Services', email: 'premier.accounting.services@email.com' }],
                            type: 'client'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Ask client
                      </Button>
                    </td>
                  </tr>

                  {/* Jennifer Chen */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.includes('Jennifer Chen')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(prev => [...prev, 'Jennifer Chen']);
                          } else {
                            setSelectedVendors(prev => prev.filter(v => v !== 'Jennifer Chen'));
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">Jennifer Chen</div>
                      <div className="text-sm text-gray-500">Individual</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">$7,300.00</div>
                      <div className="text-sm text-gray-500">1099-NEC</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">147 Pine Street</div>
                      <div className="text-sm text-gray-500">Seattle, WA 98101</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">***-**-4567</div>
                      <div className="text-sm text-gray-500">SSN</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <CheckCircle size={16} className="text-green-500" />
                        <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                          View W-9
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <Select
                        value={vendorStatuses['Jennifer Chen']}
                        onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, 'Jennifer Chen': value }))}
                      >
                        <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                          <SelectValue>
                            {getStatusBadge(vendorStatuses['Jennifer Chen'])}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="completed">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Completed
                            </span>
                          </SelectItem>
                          <SelectItem value="reached-out">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Reached Out
                            </span>
                          </SelectItem>
                          <SelectItem value="needs-attention">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Needs Attention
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
                            vendors: [{ name: 'Jennifer Chen', email: 'jennifer.chen@email.com' }],
                            type: 'vendor'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Email vendor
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
                            vendors: [{ name: 'Jennifer Chen', email: 'jennifer.chen@email.com' }],
                            type: 'client'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Ask client
                      </Button>
                    </td>
                  </tr>

                  {/* Phoenix IT Solutions */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.includes('Phoenix IT Solutions')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(prev => [...prev, 'Phoenix IT Solutions']);
                          } else {
                            setSelectedVendors(prev => prev.filter(v => v !== 'Phoenix IT Solutions'));
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">Phoenix IT Solutions</div>
                      <div className="text-sm text-gray-500">Corporation</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">$11,200.00</div>
                      <div className="text-sm text-gray-500">1099-NEC</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">852 Desert View</div>
                      <div className="text-sm text-gray-500">Phoenix, AZ 85001</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">***-***5678</div>
                      <div className="text-sm text-gray-500">EIN</div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <CheckCircle size={16} className="text-green-500" />
                        <Button variant="link" className="text-qb-blue p-0 h-auto font-normal text-sm">
                          View W-9
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <Select
                        value={vendorStatuses['Phoenix IT Solutions']}
                        onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, 'Phoenix IT Solutions': value }))}
                      >
                        <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                          <SelectValue>
                            {getStatusBadge(vendorStatuses['Phoenix IT Solutions'])}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="completed">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Completed
                            </span>
                          </SelectItem>
                          <SelectItem value="reached-out">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Reached Out
                            </span>
                          </SelectItem>
                          <SelectItem value="needs-attention">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Needs Attention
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
                            vendors: [{ name: 'Phoenix IT Solutions', email: 'phoenix.it.solutions@email.com' }],
                            type: 'vendor'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Email vendor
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
                            vendors: [{ name: 'Phoenix IT Solutions', email: 'phoenix.it.solutions@email.com' }],
                            type: 'client'
                          });
                          setShowEmailModal(true);
                        }}
                      >
                        Ask client
                      </Button>
                    </td>
                  </tr>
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
                  (emailModalData.type === 'client' ? 'Ask Multiple Clients' : 'Email Multiple Vendors') : 
                  (emailModalData.type === 'client' ? 'Ask Client' : 'Email Vendor')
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
                        {emailModalData.type === 'client' ? 'Client email' : 'Vendor email'}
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
                        defaultValue={emailModalData.type === 'client' ? 'Can you please provide W9 for this vendor?' : 'Apex Corporation needs your W-9'}
                        placeholder="Enter email subject..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {emailModalData.type === 'client' ? 'Client request' : 'Vendor request'}
                      </label>
                      <textarea
                        className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={6}
                        defaultValue="Hi there,

We need your W-9 form to complete our tax filing requirements. 

Please upload or create your W-9 at this secure link below.

This will help us manage your tax forms and get your 1099s ready as soon as possible.

Thanks for your prompt attention to this matter!"
                        placeholder="Enter your message..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end space-x-3 p-6 border-t bg-gray-50">
              <Button 
                variant="outline" 
                onClick={() => setShowEmailModal(false)}
              >
                Cancel
              </Button>
              <Button 
                className="bg-qb-blue hover:bg-qb-blue/90"
                onClick={() => {
                  if (emailModalData) {
                    // Add each vendor to the emailed vendors list
                    emailModalData.vendors.forEach(vendor => {
                      // Check if vendor is already in the list to avoid duplicates
                      const isAlreadyAdded = emailedVendors.some(v => v.name === vendor.name && v.email === vendor.email);
                      if (!isAlreadyAdded) {
                        setEmailedVendors(prev => [...prev, {
                          id: Date.now() + Math.random(), // Simple unique ID
                          name: vendor.name,
                          email: vendor.email,
                          type: emailModalData.type,
                          emailedAt: new Date(),
                          status: 'pending'
                        }]);
                      }
                    });
                  }
                  setShowEmailModal(false);
                }}
              >
                Send Email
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

            {/* Content Area */}
            <div className="flex-1 overflow-hidden">
              {/* Type Toggle */}
              <div className="border-b border-gray-200 bg-white px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium text-gray-700">Show requests for:</span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setRequestType('vendor')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          requestType === 'vendor'
                            ? 'bg-qb-blue text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Vendors
                      </button>
                      <button
                        onClick={() => setRequestType('client')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          requestType === 'client'
                            ? 'bg-qb-blue text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Clients
                      </button>
                    </div>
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
                    Pending ({emailedVendors.filter(vendor => vendor.status === 'pending' && vendor.type === requestType).length})
                  </button>
                  <button 
                    onClick={() => setActiveRequestTab('completed')}
                    className={`py-3 text-sm font-medium ${
                      activeRequestTab === 'completed' 
                        ? 'text-qb-blue border-b-2 border-qb-blue' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Completed ({emailedVendors.filter(vendor => vendor.status === 'completed' && vendor.type === requestType).length})
                  </button>
                  <button 
                    onClick={() => setActiveRequestTab('all')}
                    className={`py-3 text-sm font-medium ${
                      activeRequestTab === 'all' 
                        ? 'text-qb-blue border-b-2 border-qb-blue' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    All ({emailedVendors.filter(vendor => vendor.type === requestType).length})
                  </button>
                </nav>
              </div>

              {/* Requests Table */}
              <div className="flex-1 overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <input type="checkbox" className="rounded border-gray-300" />
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vendor/Client
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sent
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Request
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Conversation
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {emailedVendors.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-3 py-8 text-center text-gray-500">
                          No vendors or clients have been emailed yet. Click "Email vendor" or "Ask client" buttons to start tracking communications.
                        </td>
                      </tr>
                    ) : (
                      emailedVendors
                        .filter(vendor => {
                          // First filter by type (vendor or client)
                          if (vendor.type !== requestType) return false;
                          
                          // Then filter by tab
                          if (activeRequestTab === 'all') return true;
                          return vendor.status === activeRequestTab;
                        })
                        .map((vendor) => (
                          <tr 
                            key={vendor.id} 
                            className="hover:bg-gray-50"
                          >
                            <td className="px-3 py-4 whitespace-nowrap">
                              <input type="checkbox" className="rounded border-gray-300" />
                            </td>
                            <td className="px-3 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{vendor.name}</div>
                            </td>
                            <td className="px-3 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">{vendor.type === 'vendor' ? '1099 Vendor' : 'Client'}</div>
                            </td>
                            <td className="px-3 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">{vendor.emailedAt.toLocaleDateString()}</div>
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
                              <button 
                                className="text-qb-blue hover:text-qb-blue/80 hover:bg-blue-50 p-2 rounded-full transition-colors"
                                onClick={() => setSelectedVendor(vendor.name)}
                                title="View conversation"
                              >
                                <MessageCircle size={16} />
                              </button>
                            </td>
                            <td className="px-3 py-4">
                              {vendor.status === 'pending' ? (
                                <button 
                                  className="text-green-600 hover:text-green-800 hover:bg-green-50 p-2 rounded-full transition-colors"
                                  onClick={() => {
                                    setEmailedVendors(prev => 
                                      prev.map(v => 
                                        v.id === vendor.id 
                                          ? { ...v, status: 'completed' }
                                          : v
                                      )
                                    );
                                  }}
                                  title="Mark complete"
                                >
                                  <Check size={16} />
                                </button>
                              ) : (
                                <div className="text-green-600 p-2" title="Completed">
                                  <CheckCircle size={16} />
                                </div>
                              )}
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Include More Recipients Modal */}
      {showIncludeMoreRecipients && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">Include More Recipients</h2>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowIncludeMoreRecipients(false)}
                className="p-1"
              >
                <X size={20} />
              </Button>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Search for additional recipients</h3>
                <p className="text-sm text-gray-600 mb-4">Find and add more vendors who may need 1099 forms</p>
                
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search by vendor name, email, or EIN..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-qb-blue focus:border-transparent"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                      />
                      <div>
                        <h4 className="font-medium text-gray-900">Advanced Software Solutions</h4>
                        <p className="text-sm text-gray-500">***-***9876 • $3,200.00 total</p>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">Not currently included</span>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                      />
                      <div>
                        <h4 className="font-medium text-gray-900">Creative Marketing Agency</h4>
                        <p className="text-sm text-gray-500">***-***5432 • $6,800.00 total</p>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">Not currently included</span>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                      />
                      <div>
                        <h4 className="font-medium text-gray-900">Data Analytics Partners</h4>
                        <p className="text-sm text-gray-500">***-***1098 • $9,500.00 total</p>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">Not currently included</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Info size={20} className="text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900">Additional Recipients</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      These vendors have received payments but may not meet the $600 threshold for 1099 reporting. 
                      You can still include them for compliance purposes.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 p-6 border-t bg-gray-50">
              <Button 
                variant="outline" 
                onClick={() => setShowIncludeMoreRecipients(false)}
              >
                Cancel
              </Button>
              <Button 
                className="bg-qb-blue hover:bg-qb-blue/90"
                onClick={() => {
                  setShowIncludeMoreRecipients(false);
                  // Handle including additional recipients
                }}
              >
                Include Selected
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Overlay */}
      {selectedVendor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl h-[80vh] flex flex-col">
            {/* Chat Header */}
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{selectedVendor}</h3>
                <p className="text-sm text-gray-500">1099 Vendor • Sent 2 days ago</p>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  Reply
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSelectedVendor(null)}
                  className="p-1"
                >
                  <X size={20} />
                </Button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Display conversation messages */}
              {requestsData.find(r => r.vendor === selectedVendor)?.conversation.map((message, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    message.sender === 'You' ? 'bg-qb-blue' : 'bg-green-500'
                  }`}>
                    <span className="text-white text-sm font-medium">
                      {message.sender === 'You' ? 'Y' : 'V'}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-gray-900">{message.sender}</span>
                      <span className="text-xs text-gray-500">{message.timestamp}</span>
                    </div>
                    <div className={`rounded-lg p-3 ${
                      message.sender === 'You' ? 'bg-gray-100' : 'bg-blue-50'
                    }`}>
                      <p className="text-sm text-gray-900">
                        {message.message}
                      </p>
                      {/* Show attachment for completed requests */}
                      {message.sender !== 'You' && requestsData.find(r => r.vendor === selectedVendor)?.status === 'completed' && index === requestsData.find(r => r.vendor === selectedVendor)?.conversation.length - 1 && (
                        <div className="mt-2 flex items-center space-x-2">
                          <div className="flex items-center space-x-1 text-xs text-gray-500">
                            <span>📎</span>
                            <span>W-9_Form_2024.pdf</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )) || (
                <div className="text-center text-gray-500 py-8">
                  No conversation history found for this vendor.
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t">
              <div className="flex items-center space-x-3">
                <input
                  type="text"
                  placeholder="Type a message..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-qb-blue focus:border-transparent"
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
  );
}