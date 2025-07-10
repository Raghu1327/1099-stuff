import { useState } from "react";
import { Search, X, HelpCircle, Settings, Bell, ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QBHeaderProps {
  onToggleSidebar: () => void;
}

export default function QBHeader({ onToggleSidebar }: QBHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const clearSearch = () => {
    setSearchQuery("");
  };

  return (
    <>
      {/* Green promotional banner */}
      <div className="bg-qb-header-green text-white px-4 py-2 text-sm text-center">
        <span className="font-medium">Buy now and save 50%</span>
        <Button 
          variant="ghost" 
          size="sm" 
          className="ml-4 bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1 h-auto"
        >
          Subscribe now
        </Button>
      </div>

      {/* Main header */}
      <header className="bg-white border-b border-qb-border px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left side - Logo and navigation */}
          <div className="flex items-center space-x-4">
            <button
              onClick={onToggleSidebar}
              className="p-2 hover:bg-gray-100 rounded-md lg:hidden"
            >
              <Menu size={20} />
            </button>
            
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <div className="w-6 h-6 bg-qb-blue rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">QB</span>
                </div>
                <span className="text-qb-primary font-semibold text-lg">quickbooks</span>
              </div>
              
              <div className="ml-6 flex items-center space-x-1 text-qb-secondary">
                <span className="text-sm">TestEasy_Company_125625...</span>
                <ChevronDown size={16} />
              </div>
            </div>

            {/* Search */}
            <div className="relative ml-8">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-qb-muted" size={16} />
              <input 
                type="text" 
                placeholder="Search for transactions, contacts, reports, help and more" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-qb-border rounded-md focus:ring-2 focus:ring-qb-blue focus:border-transparent w-80 text-sm"
              />
              {searchQuery && (
                <button 
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-qb-muted hover:text-qb-secondary"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Right side - User actions */}
          <div className="flex items-center space-x-3">
            <span className="text-sm text-qb-secondary">My experts</span>
            <button className="p-2 text-qb-muted hover:text-qb-secondary hover:bg-gray-100 rounded-md">
              <HelpCircle size={16} />
            </button>
            <button className="p-2 text-qb-muted hover:text-qb-secondary hover:bg-gray-100 rounded-md">
              <Settings size={16} />
            </button>
            <button className="p-2 text-qb-muted hover:text-qb-secondary hover:bg-gray-100 rounded-md">
              <Bell size={16} />
            </button>
            <div className="w-8 h-8 bg-qb-blue rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">K</span>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}