import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { 
  ChevronDown, 
  ChevronRight, 
  Info, 
  Building,
  AlertCircle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function BooksReview() {
  const [activeTab, setActiveTab] = useState("transaction-review");
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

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
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 1099 Management */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">
              1099 MANAGEMENT
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border border-gray-200 rounded-lg">
              <button
                onClick={() => toggleSection("1099-management")}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
              >
                <div className="flex items-center space-x-3">
                  {isExpanded("1099-management") ? (
                    <ChevronDown className="text-gray-400" size={16} />
                  ) : (
                    <ChevronRight className="text-gray-400" size={16} />
                  )}
                  <span className="font-medium text-gray-900">1099 management</span>
                </div>
                <div className="text-sm text-gray-500">
                  <span>9 new 1099-eligible vendors detected. Review now</span>
                </div>
              </button>
              {isExpanded("1099-management") && (
                <div className="px-4 pb-4 border-t border-gray-100">
                  <p className="text-sm text-gray-600 mt-2">
                    Review vendors who may need 1099 forms and manage your 1099 compliance.
                  </p>
                  <div className="mt-2 text-sm text-gray-500">
                    9 vendors need review for 1099 eligibility
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Request Status - Fixed Position */}
        <div className="fixed bottom-6 right-6">
          <div className="bg-qb-green text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2">
            <span className="font-medium">Requests (6)</span>
            <Button variant="ghost" size="sm" className="text-white hover:text-gray-200 p-0">
              <ChevronDown size={16} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
