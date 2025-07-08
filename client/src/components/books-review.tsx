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
  User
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

  const tabs = [
    { id: "transaction-review", label: "Transaction review" },
    { id: "account-reconciliation", label: "Account reconciliation" },
    { id: "1099-management", label: "1099 management" },
    { id: "final-review", label: "Final review" },
    { id: "wrap-up", label: "Wrap up" },
  ];

  const sectionsData = [
    {
      id: "data-integrity",
      title: "Data integrity",
      description: "Review data quality and consistency",
    },
    {
      id: "reconciliation",
      title: "Reconciliation",
      description: "Review reconciliation accuracy",
    },
    {
      id: "journal-entries",
      title: "Journal entries",
      description: "Review journal entries and adjustments",
    },
    {
      id: "classification",
      title: "Classification",
      description: "Review transaction classification",
    },
    {
      id: "parent-account-codes",
      title: "Parent account codes",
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
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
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
                <div className="flex items-start space-x-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-blue-900 mb-1">
                      Make sure your books are up to date
                    </h4>
                    <p className="text-sm text-blue-800">
                      We detected transactions that need attention. Please review and resolve these before proceeding.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sections */}
          {sectionsData.map((section) => (
            <Card key={section.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-gray-900">
                    {section.title}
                  </CardTitle>
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {isExpanded(section.id) ? (
                      <ChevronDown className="w-5 h-5" />
                    ) : (
                      <ChevronRight className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </CardHeader>
              {isExpanded(section.id) && (
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    {section.description}
                  </p>
                  <div className="space-y-3">
                    {section.id === "data-integrity" && (
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-900">
                            Transactions needing attention
                          </span>
                          <Badge variant="outline" className="bg-orange-50 text-orange-800 border-orange-200">
                            {transactionsNeedingAttention?.length || 0} items
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          Review and resolve transactions that may need attention.
                        </p>
                      </div>
                    )}
                    
                    {section.id === "reconciliation" && (
                      <div className="space-y-3">
                        {bankAccounts?.map((account) => (
                          <div key={account.id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-gray-900">
                                {account.name}
                              </span>
                              <Badge variant="outline" className="bg-green-50 text-green-800 border-green-200">
                                Reconciled
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                              Balance: ${account.balance.toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {section.id !== "data-integrity" && section.id !== "reconciliation" && (
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-900">
                            Review required
                          </span>
                          <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                            Pending
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          Please review this section for completeness.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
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
          {/* New Vendors Banner */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">We detected 9 new 1099 eligible vendors</h3>
                  <p className="text-sm text-gray-600">Review them now to ensure compliance</p>
                </div>
              </div>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                Review now
              </Button>
            </div>
          </div>

          {/* Rest of 1099 management content */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">1099 Management</h3>
            <p className="text-gray-600">1099 management content will be displayed here.</p>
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
          <h3 className="text-lg font-medium text-gray-900 mb-4">Wrap up</h3>
          <p className="text-gray-600">Wrap up content will be displayed here.</p>
        </div>
      )}
    </div>
  );
}