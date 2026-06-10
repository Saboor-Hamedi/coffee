"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiCoffeescript } from "react-icons/si";
import { FaInbox, FaCog, FaChartBar, FaUsers } from "react-icons/fa";

export function Sidebar() {
  const pathname = usePathname();

  const links = [
    { name: "Orders", href: "/admin/dashboard", icon: FaInbox },
    { name: "Analytics", href: "/admin/analytics", icon: FaChartBar },
    { name: "Customers", href: "/admin/customers", icon: FaUsers },
    { name: "Settings", href: "/admin/settings", icon: FaCog },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-100 h-screen fixed top-0 left-0 flex flex-col z-40 hidden md:flex">
      {/* Logo Area */}
      <div className="h-16 flex items-center gap-2.5 px-6 border-b border-gray-100">
        <SiCoffeescript size={20} className="text-[#5a3f31]" />
        <span className="text-[12px] font-bold tracking-widest text-gray-900 uppercase">BrewHaven</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
        <p className="px-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Menu</p>
        
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-semibold transition-colors ${
                isActive 
                  ? "bg-[#5a3f31]/5 text-[#5a3f31]" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Icon size={14} className={isActive ? "text-[#5a3f31]" : "text-gray-400"} />
              {link.name}
            </Link>
          );
        })}
      </nav>
      
      {/* Footer Area */}
      <div className="p-4 border-t border-gray-100">
        <div className="bg-gray-50 rounded-md p-3 text-center">
          <p className="text-[10px] font-semibold text-gray-500">v1.0.0-beta</p>
        </div>
      </div>
    </div>
  );
}
