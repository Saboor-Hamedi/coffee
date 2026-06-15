"use client";

import { useEffect, useState } from "react";
import { useDashboardContext } from "@/components/dashboard/DashboardProvider";
import { supabase } from "@/lib/supabase";
import { FaInbox } from "react-icons/fa";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export function ContactsContent() {
  const { role, loading: dashLoading } = useDashboardContext();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMessages() {
      const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
      if (data) setMessages(data);
      setLoading(false);
    }
    fetchMessages();
  }, []);

  if (loading && role === "Loading...") {
    return <div className="min-h-screen bg-[#fdfbfb] flex items-center justify-center font-bold text-[#8c6b5d]">Loading Contacts...</div>;
  }

  return (
    <>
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
    </>
  );
}
