"use client";

import { ReactNode } from "react";
import { DashboardProvider, useDashboardContext } from "@/components/dashboard/DashboardProvider";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AdminNavbar } from "@/components/dashboard/AdminNavbar";

// Inner component that actually uses the context
function DashboardLayoutInner({ children }: { children: ReactNode }) {
  const { role, loading, isSidebarOpen, setIsSidebarOpen } = useDashboardContext();

  if (loading) {
    return <div className="min-h-screen bg-[#fdfbfb] flex items-center justify-center font-bold text-[#8c6b5d]">Loading Dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-[#fdfbfb] flex selection:bg-[#5a3f31] selection:text-white">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300 ease-in-out ${isSidebarOpen ? "lg:ml-64" : "ml-0"}`}>
        <AdminNavbar role={role} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

// Exported layout wrapper
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardProvider>
      <DashboardLayoutInner>
        {children}
      </DashboardLayoutInner>
    </DashboardProvider>
  );
}
