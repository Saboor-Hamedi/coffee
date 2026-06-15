"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiCoffeescript } from "react-icons/si";
import { FaInbox, FaCog, FaChartBar, FaUsers, FaTimes, FaMugHot, FaEnvelope } from "react-icons/fa";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const fetchRole = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("user_profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        if (data) setUserRole(data.role);
      }
    };
    fetchRole();
  }, []);

  const allLinks = [
    { name: "Orders", href: "/dashboard", icon: FaInbox, roles: ['admin', 'manager', 'customer'] },
    { name: "Products", href: "/dashboard/products", icon: SiCoffeescript, roles: ['admin', 'manager'] },
    { name: "Blog Posts", href: "/dashboard/blog", icon: FaMugHot, roles: ['admin', 'manager'] },
    { name: "Analytics", href: "/dashboard/analytics", icon: FaChartBar, roles: ['admin', 'manager'] },
    { name: "Customers", href: "/dashboard/customers", icon: FaUsers, roles: ['admin', 'manager'] },
    { name: "Contacts", href: "/dashboard/contacts", icon: FaEnvelope, roles: ['admin', 'manager'] },
    { name: "Settings", href: "/dashboard/settings", icon: FaCog, roles: ['admin', 'manager', 'customer'] },
  ];

  const links = allLinks.filter(link => !userRole || link.roles.includes(userRole));

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Content */}
      <div className={`fixed top-0 left-0 h-screen w-64 bg-white border-r border-gray-100 flex flex-col z-50 transition-transform duration-300 ease-in-out ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        {/* Logo Area */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <SiCoffeescript size={20} className="text-[#5a3f31]" />
            <span className="text-[12px] font-bold tracking-widest text-gray-900 uppercase">BrewHaven</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-900">
            <FaTimes size={18} />
          </button>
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
                onClick={() => {
                  if (window.innerWidth < 1024) onClose();
                }}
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
    </>
  );
}
