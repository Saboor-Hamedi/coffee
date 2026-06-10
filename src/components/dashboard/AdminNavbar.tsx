"use client";

import { Dropdown } from "./Dropdown";

interface AdminNavbarProps {
  role: string;
}

export function AdminNavbar({ role }: AdminNavbarProps) {
  return (
    <div className="bg-white border-b border-gray-100 h-16 flex items-center justify-between px-6 sm:px-8 sticky top-0 z-30">
      <div className="flex-1">
        <h1 className="text-sm font-bold text-gray-900 tracking-wide">
          Welcome back, <span className="capitalize">{role}</span>
        </h1>
        <p className="text-[10px] text-gray-500 mt-0.5">Manage your store and monitor operations.</p>
      </div>
      
      <div className="flex items-center gap-4">
        <Dropdown role={role} />
      </div>
    </div>
  );
}
