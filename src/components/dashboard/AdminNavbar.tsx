"use client";

import { Dropdown } from "./Dropdown";
import { FaBars } from "react-icons/fa";

interface AdminNavbarProps {
  role: string;
  onToggleSidebar: () => void;
}

export function AdminNavbar({ role, onToggleSidebar }: AdminNavbarProps) {
  return (
    <div className="bg-white border-b border-gray-100 h-16 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSidebar}
          className="p-2 -ml-2 text-gray-500 hover:text-gray-900 rounded-md hover:bg-gray-100 transition-colors"
        >
          <FaBars size={20} />
        </button>
      </div>
      
      <div className="flex items-center gap-4">
        <Dropdown role={role} />
      </div>
    </div>
  );
}
