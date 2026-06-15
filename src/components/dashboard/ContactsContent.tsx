"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AdminNavbar } from "@/components/dashboard/AdminNavbar";
import { FaInbox } from "react-icons/fa";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export function ContactsContent() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [role, setRole] = useState("Loading...");

  useEffect(() => {
    async function fetchRole() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;
      const { data: profile } = await supabase.from('user_profiles').select('role').eq('id', session.user.id).single();
      if (profile) setRole(profile.role.charAt(0).toUpperCase() + profile.role.slice(1));
    }
    fetchRole();
  }, []);

  useEffect(() => {
    async function fetchMessages() {
      const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
      if (data) setMessages(data);
      setLoading(false);
    }
    fetchMessages();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };

    handleResize(); // Initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (loading && role === "Loading...") {
    return <div className="min-h-screen bg-[#fdfbfb] flex items-center justify-center font-bold text-[#8c6b5d]">Loading Contacts...</div>;
  }

  return (
    <div className="min-h-screen bg-[#fdfbfb] flex selection:bg-[#5a3f31] selection:text-white">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300 ease-in-out ${isSidebarOpen ? "lg:ml-64" : "ml-0"}`}>
        <AdminNavbar role={role} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-[#3d261d]">Contact Messages</h2>
              <p className="text-[#8c6b5d] text-sm mt-1">Read messages from your customers.</p>
            </div>

            <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden flex flex-col">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#fdfbfb] border-b border-black/5">
                      <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Date</th>
                      <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Sender</th>
                      <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Email</th>
                      <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {loading ? (
                      <tr>
                        <td colSpan={4} className="p-12 text-center text-sm font-semibold text-[#8c6b5d]">Loading...</td>
                      </tr>
                    ) : messages.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-12 text-center text-sm font-medium text-[#8c6b5d]">
                          No messages found.
                        </td>
                      </tr>
                    ) : (
                      messages.map((msg) => (
                        <tr key={msg.id} className="hover:bg-[#fdfbfb] transition-colors group">
                          <td className="px-5 py-4 lg:px-6 whitespace-nowrap text-xs text-gray-500">
                            {new Date(msg.created_at).toLocaleString()}
                          </td>
                          <td className="px-5 py-4 lg:px-6">
                            <div className="text-[13px] font-bold text-[#3d261d]">{msg.name}</div>
                          </td>
                          <td className="px-5 py-4 lg:px-6">
                            <a href={`mailto:${msg.email}`} className="text-[12px] font-medium text-blue-600 hover:underline">
                              {msg.email}
                            </a>
                          </td>
                          <td className="px-5 py-4 lg:px-6">
                            <div className="text-[12px] text-gray-700 max-w-sm whitespace-pre-wrap">
                              {msg.message}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
