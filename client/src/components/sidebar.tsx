import { useState } from "react";
import { cn } from "@/lib/utils";
import { 
  Calculator, 
  Receipt, 
  ShoppingCart, 
  Headphones, 
  Users, 
  ChevronDown, 
  ChevronRight,
  Book,
  Building,
  TrendingUp
} from "lucide-react";

interface SidebarProps {
  collapsed: boolean;
  onToggle: (collapsed: boolean) => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const [expandedSections, setExpandedSections] = useState<string[]>(["accounting"]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const isExpanded = (section: string) => expandedSections.includes(section);

  return (
    <div className={cn("bg-white border-r border-gray-200 flex flex-col", collapsed ? "w-16" : "w-60")}>
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-qb-green rounded-full flex items-center justify-center">
            <Book className="text-white" size={16} />
          </div>
          {!collapsed && (
            <div>
              <h2 className="text-sm font-semibold text-gray-900">INTUIT</h2>
              <p className="text-xs text-gray-500">quickbooks</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto">
        <div className="p-2">
          {!collapsed && (
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-3 py-2">
              MY APPS
            </div>
          )}
          
          {/* Accounting Section */}
          <div className="mb-1">
            <button 
              onClick={() => toggleSection("accounting")}
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md group"
            >
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-qb-blue rounded-full flex items-center justify-center">
                  <Calculator className="text-white" size={12} />
                </div>
                {!collapsed && <span className="font-medium">Accounting</span>}
              </div>
              {!collapsed && (
                <ChevronDown 
                  className={cn(
                    "text-gray-400 transition-transform",
                    isExpanded("accounting") ? "rotate-180" : ""
                  )} 
                  size={12} 
                />
              )}
            </button>
            
            {/* Submenu */}
            {!collapsed && isExpanded("accounting") && (
              <div className="ml-8 mt-1 space-y-1">
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Client overview
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-blue bg-blue-50 rounded-md font-medium">
                  Books review
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Bank transactions
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Integration transactions
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Receipts
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Reconcile
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Rules
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Chart of accounts
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Recurring transactions
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Revenue recognition
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Fixed assets
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  My accountant
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                  Live Experts
                </a>
              </div>
            )}
          </div>

          {/* Other Sections */}
          <div className="space-y-1">
            <button 
              onClick={() => toggleSection("expenses")}
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
            >
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
                  <Receipt className="text-white" size={12} />
                </div>
                {!collapsed && <span className="font-medium">Expenses & Bills</span>}
              </div>
              {!collapsed && <ChevronRight className="text-gray-400" size={12} />}
            </button>

            <button 
              onClick={() => toggleSection("sales")}
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
            >
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
                  <ShoppingCart className="text-white" size={12} />
                </div>
                {!collapsed && <span className="font-medium">Sales & Get Paid</span>}
              </div>
              {!collapsed && <ChevronRight className="text-gray-400" size={12} />}
            </button>

            <button 
              onClick={() => toggleSection("customer")}
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
            >
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
                  <Headphones className="text-white" size={12} />
                </div>
                {!collapsed && <span className="font-medium">Customer Hub</span>}
              </div>
              {!collapsed && <ChevronRight className="text-gray-400" size={12} />}
            </button>

            <button 
              onClick={() => toggleSection("team")}
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
            >
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
                  <Users className="text-white" size={12} />
                </div>
                {!collapsed && <span className="font-medium">Team</span>}
              </div>
              {!collapsed && (
                <ChevronDown 
                  className={cn(
                    "text-gray-400 transition-transform",
                    isExpanded("team") ? "rotate-180" : ""
                  )} 
                  size={12} 
                />
              )}
            </button>
          </div>

          {/* Pinned Section */}
          {!collapsed && (
            <div className="mt-6">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-3 py-2">
                PINNED
              </div>
              <div className="space-y-1">
                <a href="#" className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md">
                  <div className="w-6 h-6 bg-qb-blue rounded-full flex items-center justify-center">
                    <Calculator className="text-white" size={12} />
                  </div>
                  <span>Accounting</span>
                </a>
                <a href="#" className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md">
                  <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
                    <TrendingUp className="text-white" size={12} />
                  </div>
                  <span>Sales</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Bottom Section */}
      {!collapsed && (
        <div className="p-4 border-t border-gray-200">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            CUSTOMIZE
          </div>
          <div className="space-y-2">
            <a href="#" className="flex items-center space-x-2 px-2 py-1 text-sm text-gray-700 hover:bg-gray-50 rounded-md">
              <Users className="text-gray-400" size={16} />
              <span>Employees</span>
            </a>
            <a href="#" className="flex items-center space-x-2 px-2 py-1 text-sm text-gray-700 hover:bg-gray-50 rounded-md">
              <Building className="text-gray-400" size={16} />
              <span>Contractors</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
