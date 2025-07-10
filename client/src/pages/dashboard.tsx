import { useState } from "react";
import Sidebar from "@/components/sidebar";
import QBHeader from "@/components/qb-header";
import BooksReview from "@/components/books-review";

export default function Dashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-white">
      <Sidebar collapsed={sidebarCollapsed} onToggle={setSidebarCollapsed} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <QBHeader onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} />
        <main className="flex-1 overflow-y-auto bg-qb-sidebar">
          <BooksReview />
        </main>
      </div>
    </div>
  );
}
