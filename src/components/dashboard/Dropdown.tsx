"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { FaSignOutAlt, FaExternalLinkAlt } from "react-icons/fa";

interface DropdownProps {
  role: string;
}

export function Dropdown({ role }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 hover:bg-gray-50 rounded-md p-1.5 transition-colors focus:outline-none"
      >
        <div className="w-7 h-7 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600 uppercase">
          {role ? role.charAt(0) : "A"}
        </div>
        <span className="font-semibold text-xs text-gray-700 capitalize pr-1 hidden sm:block">{role || "Admin"}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-100 z-50 overflow-hidden">
          <div className="py-1">
            <Link 
              href="/" 
              className="flex items-center gap-2 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 hover:text-[#5a3f31] transition-colors"
            >
              <FaExternalLinkAlt size={10} className="text-gray-400" />
              View Live Site
            </Link>
            <div className="border-t border-gray-100 my-1"></div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors text-left"
            >
              <FaSignOutAlt size={12} className="text-red-400" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
