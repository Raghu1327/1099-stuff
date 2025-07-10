import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { 
  ChevronDown, 
  ChevronRight, 
  Info, 
  AlertCircle,
  Edit,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Plus
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function BooksReview() {
  const [activeTab, setActiveTab] = useState("transaction-review");
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState("monthly");
  
  // Define available status options
  const statusOptions = [
    { value: 'ready-to-file', label: 'Ready to file', color: 'bg-green-100 text-green-800' },
    { value: 'waiting-on-w9', label: 'Waiting on W-9', color: 'bg-yellow-100 text-yellow-800' },
    { value: '1099-sent', label: '1099 sent', color: 'bg-blue-100 text-blue-800' },
    { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-800' },
    { value: 'reached-out-to-vendor', label: 'Reached out to vendor', color: 'bg-orange-100 text-orange-800' },
    { value: 'follow-up-needed', label: 'Follow-up needed', color: 'bg-purple-100 text-purple-800' },
    { value: 'vendor-responded', label: 'Vendor responded', color: 'bg-teal-100 text-teal-800' },
    { value: 'in-progress', label: 'In progress', color: 'bg-indigo-100 text-indigo-800' },
    { value: 'pending-review', label: 'Pending review', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'needs-attention', label: 'Needs attention', color: 'bg-red-100 text-red-800' },
    { value: 'waiting-on-vendor', label: 'Waiting on vendor', color: 'bg-gray-100 text-gray-800' },
    { value: 'received', label: 'Received', color: 'bg-blue-100 text-blue-800' }
  ];
  
  // Status tracking for each vendor
  const [vendorStatuses, setVendorStatuses] = useState<Record<string, string>>({
    'ABC Marketing Solutions': 'ready-to-file',
    'Johnson Web Design': 'waiting-on-w9',
    'Tech Consulting Group': '1099-sent',
    'Sarah Mitchell': 'reached-out-to-vendor',
    'Digital Solutions LLC': 'waiting-on-w9',
    'Mike Rodriguez': 'ready-to-file',
    'Premier Accounting Services': 'ready-to-file',
    'Jennifer Chen': '1099-sent',
    'Phoenix IT Solutions': 'follow-up-needed'
  });

  const { data: transactions, isLoading } = useQuery({
    queryKey: ['/api/transactions/needs-attention'],
  });

  const { data: bankAccounts } = useQuery({
    queryKey: ['/api/bank-accounts'],
  });

  const updateVendorStatus = (vendorName: string, newStatus: string) => {
    setVendorStatuses(prev => ({
      ...prev,
      [vendorName]: newStatus
    }));
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const isExpanded = (section: string) => expandedSections.includes(section);

  const getStatusBadge = (status: string) => {
    const statusOption = statusOptions.find(s => s.value === status);
    if (!statusOption) return null;
    
    return (
      <Badge className={cn("text-xs font-medium", statusOption.color)}>
        {statusOption.label}
      </Badge>
    );
  };

  const tabs = [
    { id: "transaction-review", label: "Transaction review" },
    { id: "account-reconciliation", label: "Account reconciliation" },
    { id: "final-review", label: "Final review" },
    { id: "wrap-up", label: "Wrap-up" }
  ];

  return (
    <div className="h-full bg-white">
      {/* Page Header */}
      <div className="border-b border-qb-border bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-semibold text-qb-primary">Books review</h1>
              <Select value={viewMode} onValueChange={setViewMode}>
                <SelectTrigger className="w-28 h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-1 text-sm text-qb-secondary">
              <span>January 2025 - June 2025</span>
              <button className="p-1 hover:bg-qb-sidebar-hover rounded">
                <Edit size={14} />
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-qb-secondary">Accountant-only view</span>
            <span className="text-sm text-qb-secondary">Feedback</span>
            <Select>
              <SelectTrigger className="w-40 h-8 text-sm">
                <SelectValue placeholder="Client requests" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All requests</SelectItem>
                <SelectItem value="pending">Pending requests</SelectItem>
                <SelectItem value="completed">Completed requests</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-qb-border bg-white px-6">
        <div className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "py-3 px-2 text-sm font-medium border-b-2 transition-colors",
                activeTab === tab.id
                  ? "border-qb-blue text-qb-blue"
                  : "border-transparent text-qb-secondary hover:text-qb-primary"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "transaction-review" && (
          <div className="px-6 py-6">
            {/* Before You Start Section */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-qb-primary mb-2">BEFORE YOU START</h2>
              <p className="text-sm text-qb-secondary mb-4">Make sure the books are up to date.</p>
              
              <div className="bg-qb-table-header rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-qb-blue rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">0</span>
                    </div>
                    <span className="text-sm font-medium text-qb-primary">Bank transactions (0)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-qb-secondary">To do</span>
                    <Info size={16} className="text-qb-muted" />
                  </div>
                </div>
                <div className="mt-2 ml-9">
                  <button className="text-sm text-qb-blue hover:underline">
                    Review now
                  </button>
                </div>
              </div>
            </div>

            {/* Needs Attention Section */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-qb-primary mb-2">NEEDS ATTENTION</h2>
              <p className="text-sm text-qb-secondary mb-4">We found a few things that need to be resolved.</p>
              
              <div className="bg-white border border-qb-border rounded-lg">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-qb-table-border bg-qb-table-header">
                        <th className="text-left px-4 py-3 text-sm font-medium text-qb-primary">ISSUE</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-qb-primary">UNRESOLVED TRANSACTIONS</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-qb-primary">STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-qb-table-border hover:bg-qb-table-header">
                        <td className="px-4 py-3">
                          <button className="text-sm text-qb-blue hover:underline">
                            Uncategorized transactions
                          </button>
                        </td>
                        <td className="px-4 py-3 text-sm text-qb-primary">0</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-qb-secondary">To do</span>
                            <Info size={16} className="text-qb-muted" />
                          </div>
                        </td>
                      </tr>
                      <tr className="border-b border-qb-table-border hover:bg-qb-table-header">
                        <td className="px-4 py-3">
                          <button className="text-sm text-qb-blue hover:underline">
                            Transactions without payees
                          </button>
                        </td>
                        <td className="px-4 py-3 text-sm text-qb-primary">1</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-qb-secondary">To do</span>
                            <Info size={16} className="text-qb-muted" />
                          </div>
                        </td>
                      </tr>
                      <tr className="border-b border-qb-table-border hover:bg-qb-table-header">
                        <td className="px-4 py-3">
                          <button className="text-sm text-qb-blue hover:underline">
                            Undeposited funds
                          </button>
                        </td>
                        <td className="px-4 py-3 text-sm text-qb-primary">0</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-qb-secondary">To do</span>
                            <Info size={16} className="text-qb-muted" />
                          </div>
                        </td>
                      </tr>
                      <tr className="hover:bg-qb-table-header">
                        <td className="px-4 py-3">
                          <button className="text-sm text-qb-blue hover:underline">
                            Unallocated payments
                          </button>
                        </td>
                        <td className="px-4 py-3 text-sm text-qb-primary">0</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-qb-secondary">To do</span>
                            <Info size={16} className="text-qb-muted" />
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "final-review" && (
          <div className="px-6 py-6">
            <h2 className="text-lg font-semibold text-qb-primary mb-2">Final review</h2>
            
            <div className="mb-6">
              <h3 className="text-base font-semibold text-qb-primary mb-2">UNUSUAL OR UNEXPECTED BALANCES</h3>
              <p className="text-sm text-qb-secondary mb-4">Take a look at items you may need to adjust.</p>
              
              {/* Accounts payable section */}
              <div className="bg-white border border-qb-border rounded-lg mb-4">
                <div 
                  className="px-4 py-3 border-b border-qb-table-border bg-qb-table-header cursor-pointer flex items-center justify-between"
                  onClick={() => toggleSection("accounts-payable")}
                >
                  <div className="flex items-center space-x-2">
                    <ChevronRight 
                      size={16} 
                      className={cn("text-qb-muted transition-transform", isExpanded("accounts-payable") ? "rotate-90" : "")}
                    />
                    <span className="text-sm font-medium text-qb-primary">Accounts payable (90+ days) (0)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-qb-secondary">To do</span>
                    <Info size={16} className="text-qb-muted" />
                  </div>
                </div>
                
                {isExpanded("accounts-payable") && (
                  <div className="p-4">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-qb-table-border">
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">DATE</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">TYPE</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">NO.</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">VENDOR/PAYEE</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">ACCOUNT</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">MEMO</th>
                            <th className="text-right px-2 py-2 text-xs font-medium text-qb-secondary">AMOUNT</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="px-2 py-4 text-sm text-qb-muted text-center" colSpan={8}>
                              Nothing to review
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Accounts receivable section */}
              <div className="bg-white border border-qb-border rounded-lg">
                <div 
                  className="px-4 py-3 border-b border-qb-table-border bg-qb-table-header cursor-pointer flex items-center justify-between"
                  onClick={() => toggleSection("accounts-receivable")}
                >
                  <div className="flex items-center space-x-2">
                    <ChevronRight 
                      size={16} 
                      className={cn("text-qb-muted transition-transform", isExpanded("accounts-receivable") ? "rotate-90" : "")}
                    />
                    <span className="text-sm font-medium text-qb-primary">Accounts receivable (90+ days) (0)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-qb-secondary">To do</span>
                    <Info size={16} className="text-qb-muted" />
                  </div>
                </div>
                
                {isExpanded("accounts-receivable") && (
                  <div className="p-4">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-qb-table-border">
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">DATE</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">TYPE</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">NO.</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">VENDOR/PAYEE</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">ACCOUNT</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">MEMO</th>
                            <th className="text-right px-2 py-2 text-xs font-medium text-qb-secondary">AMOUNT</th>
                            <th className="text-left px-2 py-2 text-xs font-medium text-qb-secondary">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="px-2 py-4 text-sm text-qb-muted text-center" colSpan={8}>
                              Nothing to review
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Reports Section */}
            <div className="mb-6">
              <h3 className="text-base font-semibold text-qb-primary mb-2">REPORTS</h3>
              <p className="text-sm text-qb-secondary mb-4">Keep a running list of the reports you want to check every month.</p>
              
              <div className="bg-white border border-qb-border rounded-lg">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-qb-table-border bg-qb-table-header">
                        <th className="text-left px-4 py-3 text-sm font-medium text-qb-primary">LINK</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-qb-primary">STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="px-4 py-4 text-sm text-qb-muted text-center" colSpan={2}>
                          No reports added yet
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}