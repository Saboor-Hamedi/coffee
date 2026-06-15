"use client";

import { useEffect, useState, Suspense } from "react";
import { supabase } from "@/lib/supabase";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AdminNavbar } from "@/components/dashboard/AdminNavbar";
import { BlogsContent } from "@/components/dashboard/BlogsContent";
import { useRouter } from "next/navigation";

export default function AdminBlogPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [role, setRole] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (profile) {
        if (profile.role === 'customer') {
          router.push("/");
        } else {
          setRole(profile.role.charAt(0).toUpperCase() + profile.role.slice(1));
        }
      } else {
        router.push("/");
      }
      setLoading(false);
    }

    checkUser();
  }, [router]);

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

  if (loading) {
    return <div className="min-h-screen bg-[#fdfbfb] flex items-center justify-center font-bold text-[#8c6b5d]">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-[#fdfbfb] flex selection:bg-[#5a3f31] selection:text-white">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300 ease-in-out ${isSidebarOpen ? "lg:ml-64" : "ml-0"}`}>
        <AdminNavbar role={role} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-[#5a3f31] border-t-transparent rounded-full animate-spin"></div></div>}>
            <BlogsContent role={role} />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
