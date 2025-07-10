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
  TrendingUp,
  BarChart3,
  FileText,
  CreditCard,
  Settings,
  HelpCircle,
  Star,
  Menu,
  X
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
    <div className={cn("bg-qb-sidebar border-r border-qb-border flex flex-col h-full", collapsed ? "w-16" : "w-60")}>
      {/* Sidebar Header */}
      <div className="p-4 border-b border-qb-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {!collapsed && (
              <div className="text-xs font-semibold text-qb-muted uppercase tracking-wide">
                MY APPS
              </div>
            )}
          </div>
          {!collapsed && (
            <button 
              onClick={() => onToggle(true)}
              className="p-1 hover:bg-qb-sidebar-hover rounded-md"
            >
              <Menu size={16} className="text-qb-muted" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto">
        <div className="p-2">
          {/* Accounting Section */}
          <div className="mb-1">
            <button 
              onClick={() => toggleSection("accounting")}
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-qb-primary hover:bg-qb-sidebar-hover rounded-md group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-qb-blue rounded-full flex items-center justify-center">
                  <Calculator className="text-white" size={12} />
                </div>
                {!collapsed && <span className="font-medium">Accounting</span>}
              </div>
              {!collapsed && (
                <ChevronDown 
                  className={cn(
                    "text-qb-muted transition-transform",
                    isExpanded("accounting") ? "rotate-180" : ""
                  )} 
                  size={12} 
                />
              )}
            </button>
            
            {/* Submenu */}
            {!collapsed && isExpanded("accounting") && (
              <div className="ml-9 mt-1 space-y-1">
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Client overview
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-blue bg-blue-50 rounded-md font-medium">
                  Books review
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Bank transactions
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Integration transactions
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Receipts
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Reconcile
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Rules
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Chart of accounts
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Recurring transactions
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Revenue recognition
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Fixed assets
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  My accountant
                </a>
                <a href="#" className="block px-3 py-2 text-sm text-qb-secondary hover:bg-qb-sidebar-hover rounded-md">
                  Live Experts
                </a>
              </div>
            )}
          </div>

          {/* Other Sections */}
          <div className="space-y-1">
            <button 
              onClick={() => toggleSection("expenses")}
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-qb-primary hover:bg-qb-sidebar-hover rounded-md"
            >
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-qb-green rounded-full flex items-center justify-center">
                  <Receipt className="text-white" size={12} />
                </div>
                {!collapsed && <span className="font-medium">Expenses & Bills</span>}
              </div>
              {!collapsed && <ChevronRight className="text-qb-muted" size={12} />}
            </button>

            <button 
              onClick={() => toggleSection("sales")}
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-qb-primary hover:bg-qb-sidebar-hover rounded-md"
            >
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-qb-green rounded-full flex items-center justify-center">
                  <ShoppingCart className="text-white" size={12} />
                </div>
                {!collapsed && <span className="font-medium">Sales & Get Paid</span>}
              </div>
              {!collapsed && <ChevronRight className="text-qb-muted" size={12} />}
            </button>

            <button 
              onClick={() => toggleSection("customer")}
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-qb-primary hover:bg-qb-sidebar-hover rounded-md"
            >
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-qb-green rounded-full flex items-center justify-center">
                  <Headphones className="text-white" size={12} />
                </div>
                {!collapsed && <span className="font-medium">Customer Hub</span>}
              </div>
              {!collapsed && <ChevronRight className="text-qb-muted" size={12} />}
            </button>

            <button 
              onClick={() => toggleSection("team")}
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-qb-primary hover:bg-qb-sidebar-hover rounded-md"
            >
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-qb-green rounded-full flex items-center justify-center">
                  <Users className="text-white" size={12} />
                </div>
                {!collapsed && <span className="font-medium">Team</span>}
              </div>
              {!collapsed && (
                <ChevronDown 
                  className={cn(
                    "text-qb-muted transition-transform",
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
              <div className="text-xs font-semibold text-qb-muted uppercase tracking-wide px-3 py-2">
                PINNED
              </div>
              <div className="space-y-1">
                <a href="#" className="flex items-center space-x-3 px-3 py-2 text-sm text-qb-primary hover:bg-qb-sidebar-hover rounded-md">
                  <div className="w-6 h-6 bg-qb-blue rounded-full flex items-center justify-center">
                    <Calculator className="text-white" size={12} />
                  </div>
                  <span>Accounting</span>
                </a>
                <a href="#" className="flex items-center space-x-3 px-3 py-2 text-sm text-qb-primary hover:bg-qb-sidebar-hover rounded-md">
                  <div className="w-6 h-6 bg-qb-green rounded-full flex items-center justify-center">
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
        <div className="p-4 border-t border-qb-border">
          <div className="text-xs font-semibold text-qb-muted uppercase tracking-wide mb-2">
            CUSTOMIZE
          </div>
          <div className="space-y-2">
            <a href="#" className="flex items-center space-x-3 px-2 py-1 text-sm text-qb-primary hover:bg-qb-sidebar-hover rounded-md">
              <Users className="text-qb-muted" size={16} />
              <span>Employees</span>
            </a>
            <a href="#" className="flex items-center space-x-3 px-2 py-1 text-sm text-qb-primary hover:bg-qb-sidebar-hover rounded-md">
              <Building className="text-qb-muted" size={16} />
              <span>Contractors</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
