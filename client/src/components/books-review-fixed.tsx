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
  Mail,
  Edit,
  Calendar,
  Filter,
  Download,
  Plus,
  MessageSquare
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function BooksReview() {
  const [activeTab, setActiveTab] = useState("transaction-review");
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
  const [showIncludeMoreRecipients, setShowIncludeMoreRecipients] = useState(false);

  const [vendorStatuses, setVendorStatuses] = useState({
    'ABC Marketing Solutions': 'completed',
    'Johnson Web Design': 'in-progress',
    'Tech Consulting Group': 'completed',
    'Sarah Mitchell': 'pending',
    'Digital Solutions LLC': 'in-progress',
    'Mike Rodriguez': 'pending',
    'Premier Accounting Services': 'completed',
    'Jennifer Chen': 'pending',
    'Phoenix IT Solutions': 'in-progress'
  });

  const statusOptions = [
    { value: 'pending', label: 'Pending', color: 'bg-orange-100 text-orange-800' },
    { value: 'in-progress', label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
    { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-800' },
    { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800' }
  ];

  const getStatusBadge = (status: string) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option ? (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${option.color}`}>
        {option.label}
      </span>
    ) : null;
  };

  const showBanner = true;
  const newVendorsCount = 3;

  const tabs = [
    { id: "transaction-review", label: "Transaction review", count: 12 },
    { id: "account-reconciliation", label: "Account reconciliation", count: 3 },
    { id: "1099-management", label: "1099 management", count: 5 },
    { id: "final-review", label: "Final review", count: 0 },
    { id: "wrap-up", label: "Wrap-up", count: 0 }
  ];

  return (
    <div className="h-full bg-white">
      {/* Tab Navigation */}
      <div className="border-b border-qb-border bg-qb-table-header">
        <div className="flex space-x-1 px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "bg-white text-qb-primary border-b-2 border-qb-blue"
                  : "text-qb-secondary hover:text-qb-primary"
              )}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-qb-blue text-white">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "transaction-review" && (
          <div className="px-6 py-6">
            <h3 className="text-lg font-medium text-qb-primary mb-4">Transaction review</h3>
            <p className="text-qb-secondary">Transaction review content will be displayed here.</p>
          </div>
        )}

        {activeTab === "account-reconciliation" && (
          <div className="px-6 py-6">
            <h3 className="text-lg font-medium text-qb-primary mb-4">Account reconciliation</h3>
            <p className="text-qb-secondary">Account reconciliation content will be displayed here.</p>
          </div>
        )}

        {activeTab === "1099-management" && (
          <div className="bg-white">
            {/* Header Section */}
            <div className="border-b border-qb-border px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div>
                    <h2 className="text-xl font-semibold text-qb-primary">1099 contractors</h2>
                    <p className="text-sm text-qb-secondary mt-1">Review and manage your 1099 contractors and compliance</p>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <span className="text-qb-secondary">Tax year:</span>
                    <Select defaultValue="2024">
                      <SelectTrigger className="w-20 h-8 text-sm border-qb-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2024">2024</SelectItem>
                        <SelectItem value="2023">2023</SelectItem>
                        <SelectItem value="2022">2022</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-qb-secondary border-qb-border hover:bg-qb-table-header"
                  >
                    <RefreshCw size={14} className="mr-1" />
                    Refresh
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="text-qb-secondary border-qb-border hover:bg-qb-table-header"
                  >
                    <Mail size={14} className="mr-1" />
                    View requests
                  </Button>
                  <Button 
                    size="sm"
                    className="bg-qb-blue hover:bg-qb-blue/90 text-white"
                  >
                    <Plus size={14} className="mr-1" />
                    Add contractor
                  </Button>
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="px-6 py-6">
              {/* Alert Banner */}
              {showBanner && (
                <div className="mb-6 p-4 bg-qb-alert-bg border border-qb-alert-border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className="w-6 h-6 bg-qb-blue rounded-full flex items-center justify-center">
                          <CheckCircle size={14} className="text-white" />
                        </div>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-qb-primary">
                          {newVendorsCount} new 1099-eligible contractors detected
                        </h3>
                        <p className="text-xs text-qb-secondary mt-1">
                          Review contractor information and W-9 status in the table below
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-qb-muted hover:text-qb-secondary"
                    >
                      <X size={16} />
                    </Button>
                  </div>
                </div>
              )}

              {/* Bulk Actions Bar */}
              {selectedVendors.length > 0 && (
                <div className="mb-4 p-3 bg-qb-table-header border border-qb-border rounded-md">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-qb-primary">
                      {selectedVendors.length} contractor{selectedVendors.length !== 1 ? 's' : ''} selected
                    </span>
                    <div className="flex items-center space-x-3">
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
                        <Mail size={14} className="mr-1" />
                        Send W-9 requests
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-qb-secondary border-qb-border hover:bg-qb-table-header"
                        onClick={() => setSelectedVendors([])}
                      >
                        Clear selection
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Contractors Table */}
              <div className="bg-white border border-qb-border rounded-lg overflow-hidden">
                <table className="min-w-full">
                  <thead className="bg-qb-table-header">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-qb-primary uppercase tracking-wider w-10">
                        <input
                          type="checkbox"
                          className="rounded border-qb-border text-qb-blue focus:ring-qb-blue"
                          checked={selectedVendors.length > 0 && selectedVendors.length === 3}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedVendors(['ABC Marketing Solutions', 'Johnson Web Design', 'Tech Consulting Group']);
                            } else {
                              setSelectedVendors([]);
                            }
                          }}
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-qb-primary uppercase tracking-wider">
                        Contractor
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-qb-primary uppercase tracking-wider">
                        Business address
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-qb-primary uppercase tracking-wider">
                        TIN
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-qb-primary uppercase tracking-wider">
                        Total paid
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-qb-primary uppercase tracking-wider">
                        W-9 status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-qb-primary uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-qb-primary uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-qb-table-border">
                    {/* ABC Marketing Solutions */}
                    <tr className="hover:bg-qb-table-header transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <input
                          type="checkbox"
                          className="rounded border-qb-border text-qb-blue focus:ring-qb-blue"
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
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-qb-primary">ABC Marketing Solutions</div>
                        <div className="text-xs text-qb-secondary">Marketing Services</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-qb-primary">123 Business Ave</div>
                        <div className="text-xs text-qb-secondary">New York, NY 10001</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-qb-primary">***-***3456</div>
                        <div className="text-xs text-qb-secondary">EIN</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-qb-primary">$12,500.00</div>
                        <div className="text-xs text-qb-secondary">1099-NEC</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <CheckCircle size={16} className="text-green-500" />
                          <span className="text-xs text-qb-secondary">Received</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {getStatusBadge(vendorStatuses['ABC Marketing Solutions'])}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                          >
                            <Mail size={12} className="mr-1" />
                            Ask
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-qb-secondary border-qb-border hover:bg-qb-table-header"
                          >
                            <MessageSquare size={12} className="mr-1" />
                            Chat
                          </Button>
                        </div>
                      </td>
                    </tr>

                    {/* Johnson Web Design */}
                    <tr className="hover:bg-qb-table-header transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <input
                          type="checkbox"
                          className="rounded border-qb-border text-qb-blue focus:ring-qb-blue"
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
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-qb-primary">Johnson Web Design</div>
                        <div className="text-xs text-qb-secondary">Web Development</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-qb-primary">456 Design St</div>
                        <div className="text-xs text-qb-secondary">Los Angeles, CA 90210</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-qb-primary">***-**-6789</div>
                        <div className="text-xs text-qb-secondary">SSN</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-qb-primary">$8,750.00</div>
                        <div className="text-xs text-qb-secondary">1099-NEC</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <AlertCircle size={16} className="text-orange-500" />
                          <span className="text-xs text-qb-secondary">Requested</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {getStatusBadge(vendorStatuses['Johnson Web Design'])}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                          >
                            <Mail size={12} className="mr-1" />
                            Ask
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-qb-secondary border-qb-border hover:bg-qb-table-header"
                          >
                            <MessageSquare size={12} className="mr-1" />
                            Chat
                          </Button>
                        </div>
                      </td>
                    </tr>

                    {/* Tech Consulting Group */}
                    <tr className="hover:bg-qb-table-header transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <input
                          type="checkbox"
                          className="rounded border-qb-border text-qb-blue focus:ring-qb-blue"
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
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-qb-primary">Tech Consulting Group</div>
                        <div className="text-xs text-qb-secondary">IT Consulting</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-qb-primary">555 Tech Park Dr</div>
                        <div className="text-xs text-qb-secondary">San Francisco, CA 94105</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-qb-primary">***-***3445</div>
                        <div className="text-xs text-qb-secondary">EIN</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-qb-primary">$15,200.00</div>
                        <div className="text-xs text-qb-secondary">1099-NEC</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <CheckCircle size={16} className="text-green-500" />
                          <span className="text-xs text-qb-secondary">Received</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {getStatusBadge(vendorStatuses['Tech Consulting Group'])}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                          >
                            <Mail size={12} className="mr-1" />
                            Ask
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-qb-secondary border-qb-border hover:bg-qb-table-header"
                          >
                            <MessageSquare size={12} className="mr-1" />
                            Chat
                          </Button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Bottom Summary Section */}
              <div className="mt-6 border-t border-qb-border pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-6">
                    <div className="text-sm">
                      <span className="font-medium text-qb-primary">Total contractors: </span>
                      <span className="text-qb-secondary">3</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-medium text-qb-primary">Total paid: </span>
                      <span className="text-qb-secondary">$36,450.00</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-medium text-qb-primary">W-9 forms received: </span>
                      <span className="text-qb-secondary">2 of 3</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="text-qb-secondary border-qb-border hover:bg-qb-table-header"
                    >
                      <Download size={14} className="mr-1" />
                      Export data
                    </Button>
                    <Button 
                      size="sm"
                      className="bg-qb-blue hover:bg-qb-blue/90 text-white"
                    >
                      <CheckCircle size={14} className="mr-1" />
                      Prepare 1099s
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "final-review" && (
          <div className="px-6 py-6">
            <h3 className="text-lg font-medium text-qb-primary mb-4">Final review</h3>
            <p className="text-qb-secondary">Final review content will be displayed here.</p>
          </div>
        )}

        {activeTab === "wrap-up" && (
          <div className="px-6 py-6">
            <h3 className="text-lg font-medium text-qb-primary mb-4">Wrap-up</h3>
            <p className="text-qb-secondary">Wrap-up content will be displayed here.</p>
          </div>
        )}
      </div>
    </div>
  );
}