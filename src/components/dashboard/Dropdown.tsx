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
        className="flex items-center hover:bg-gray-50 rounded-full p-1 transition-colors focus:outline-none"
      >
        <div className="w-8 h-8 rounded-full bg-[#5a3f31]/10 border border-[#5a3f31]/20 flex items-center justify-center text-[11px] font-black text-[#5a3f31] uppercase shadow-sm">
          {role ? role.charAt(0) : "A"}
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-black/5 z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-black/5 bg-[#fdfbfb]">
            <p className="text-xs font-bold text-[#3d261d] capitalize">{role || "Admin"}</p>
            <p className="text-[10px] text-[#8c6b5d] mt-0.5 font-medium">Logged in</p>
          </div>
          <div className="py-1.5">
            <Link 
              href="/" 
              className="flex items-center gap-3 px-4 py-2 text-[12px] font-semibold text-[#5a3f31] hover:bg-[#5a3f31]/5 transition-colors"
            >
              <FaExternalLinkAlt size={11} className="text-[#8c6b5d]" />
              View Live Site
            </Link>
            <div className="border-t border-black/5 my-1.5"></div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2 text-[12px] font-semibold text-red-600 hover:bg-red-50 transition-colors text-left"
            >
              <FaSignOutAlt size={12} className="text-red-500" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
