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
  const [userName, setUserName] = useState<string>("Admin");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const { data } = await supabase
        .from("user_profiles")
        .select("first_name, last_name, full_name, avatar_url")
        .eq("id", session.user.id)
        .single();
        
      if (data) {
        let name = "Admin";
        if (data.first_name) {
          name = `${data.first_name} ${data.last_name || ""}`.trim();
        } else if (data.full_name) {
          name = data.full_name;
        }
        setUserName(name);
        setAvatarUrl(data.avatar_url);
      }
    }
  };

  useEffect(() => {
    fetchUser();
    
    // Listen for profile updates from the Settings page
    window.addEventListener('profileUpdated', fetchUser);
    return () => window.removeEventListener('profileUpdated', fetchUser);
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
        <div className="w-8 h-8 rounded-full overflow-hidden bg-[#5a3f31]/10 border border-[#5a3f31]/20 flex items-center justify-center text-[11px] font-black text-[#5a3f31] uppercase shadow-sm">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Avatar" className="w-full h-full object-contain" />
          ) : (
            userName.charAt(0)
          )}
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-black/5 z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-black/5 bg-[#fdfbfb]">
            <p className="text-xs font-bold text-[#3d261d] truncate">{userName}</p>
            <p className="text-[10px] text-[#8c6b5d] mt-0.5 font-medium capitalize">{role || "Admin"}</p>
          </div>
          <div className="py-1.5">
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
