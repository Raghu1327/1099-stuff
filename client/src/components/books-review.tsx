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

  // Sample request data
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
  
  const pendingRequestsCount = requestsData.filter(req => req.status === 'pending').length;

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
          <Button variant="outline" size="sm" className="flex items-center space-x-2">
            <RefreshCw size={16} />
            <span>Refresh</span>
          </Button>
          <Button variant="outline" size="sm" className="flex items-center space-x-2">
            <Upload size={16} />
            <span>Upload</span>
          </Button>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Period:</span>
            <Button variant="outline" size="sm" className="flex items-center space-x-2">
              <span>All of 2024</span>
              <ChevronDown size={16} />
            </Button>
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

            <div className="text-center py-12">
              <h4 className="text-lg font-medium text-gray-900 mb-2">1099 Management</h4>
              <p className="text-gray-600">
                Complete 1099 management interface with full vendor table and functionality would be displayed here.
              </p>
              <p className="text-sm text-gray-500 mt-2">
                This section now has the full screen real estate as a dedicated tab.
              </p>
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
    </div>
  );
}