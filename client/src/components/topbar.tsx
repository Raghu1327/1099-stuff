import { useState } from "react";
import { Search, X, Printer, HelpCircle, Settings, Bell, Sun, User } from "lucide-react";

export default function TopBar() {
  const [searchQuery, setSearchQuery] = useState("1099");

  const clearSearch = () => {
    setSearchQuery("");
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64 text-sm"
            />
            {searchQuery && (
              <button 
                onClick={clearSearch}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">My experts</span>
          <button className="p-2 text-gray-400 hover:text-gray-600">
            <Printer size={16} />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600">
            <HelpCircle size={16} />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600">
            <Settings size={16} />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600">
            <Bell size={16} />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600">
            <Sun size={16} />
          </button>
          <div className="w-8 h-8 bg-qb-blue rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">K</span>
          </div>
        </div>
      </div>
    </header>
  );
}
